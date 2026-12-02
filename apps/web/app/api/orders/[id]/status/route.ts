import { NextResponse } from "next/server";
import { z } from "zod";
import { apiError, ApiError, parseJson } from "../../../../../lib/api";
import { requireUser } from "../../../../../lib/auth";
import { db } from "../../../../../lib/db";
import { canTransition } from "../../../../../lib/market";

const schema = z.object({ status: z.enum(["accepted", "funded", "shipped", "delivered", "disputed", "completed", "cancelled"]) });
type Context = { params: Promise<{ id: string }> };

function allowed(role: string, current: string, next: string) {
  if (role === "admin") return true;
  if (next === "disputed") return role === "buyer" || role === "farmer";
  if (next === "cancelled") return role === "buyer" && ["pending", "accepted"].includes(current);
  if (next === "accepted" || next === "shipped") return role === "farmer";
  if (next === "delivered") return role === "logistics" || role === "buyer";
  if (next === "completed") return role === "buyer";
  return false;
}

export async function PATCH(request: Request, context: Context) {
  try {
    const user = await requireUser();
    const input = await parseJson(request, schema);
    const { id } = await context.params;
    const sql = db();
    const order = await sql.begin(async (tx) => {
      const [existing] = await tx`SELECT o.*, p.farmer_id FROM orders o JOIN products p ON p.id=o.product_id WHERE o.id=${id} FOR UPDATE`;
      if (!existing) throw new ApiError(404, "order_not_found");
      const isParty = user.id === existing.buyer_id || user.id === existing.farmer_id;
      if (user.role !== "admin" && user.role !== "logistics" && !isParty) throw new ApiError(403, "forbidden");
      if (!canTransition(existing.status, input.status) || !allowed(user.role, existing.status, input.status)) throw new ApiError(409, "invalid_order_transition");
      if (input.status === "funded") throw new ApiError(409, "funding_requires_verified_chain_event");
      if (input.status === "cancelled") {
        await tx`UPDATE products SET quantity=quantity+${existing.quantity}, status='available', updated_at=now() WHERE id=${existing.product_id}`;
      }
      const [updated] = await tx`UPDATE orders SET status=${input.status}, updated_at=now() WHERE id=${id} RETURNING *`;
      await tx`INSERT INTO audit_events (actor_id, action, entity_type, entity_id, metadata) VALUES (${user.id}, 'order.status_changed', 'order', ${id}, ${tx.json({ from: existing.status, to: input.status })})`;
      return updated;
    });
    return NextResponse.json({ order });
  } catch (error) { return apiError(error); }
}
