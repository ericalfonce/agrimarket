import { NextResponse } from "next/server";
import { apiError, ApiError, parseJson } from "../../../../lib/api";
import { requireUser } from "../../../../lib/auth";
import { db } from "../../../../lib/db";
import { productUpdate } from "../../../../lib/market";

type Context = { params: Promise<{ id: string }> };

export async function GET(_: Request, context: Context) {
  try {
    const { id } = await context.params;
    const sql = db();
    const [product] = await sql`SELECT p.*, u.name AS farmer_name, u.verification_level FROM products p JOIN users u ON u.id=p.farmer_id WHERE p.id=${id}`;
    if (!product) throw new ApiError(404, "product_not_found");
    return NextResponse.json({ product });
  } catch (error) { return apiError(error); }
}

export async function PATCH(request: Request, context: Context) {
  try {
    const user = await requireUser(["farmer", "admin"]);
    const input = await parseJson(request, productUpdate);
    const { id } = await context.params;
    const sql = db();
    const product = await sql.begin(async (tx) => {
      const [existing] = await tx`SELECT * FROM products WHERE id=${id} FOR UPDATE`;
      if (!existing) throw new ApiError(404, "product_not_found");
      if (user.role !== "admin" && existing.farmer_id !== user.id) throw new ApiError(403, "forbidden");
      const merged = {
        name: input.name ?? existing.name, commodityCode: input.commodityCode ?? existing.commodity_code,
        lotNumber: input.lotNumber ?? existing.lot_number, harvestDate: input.harvestDate ?? existing.harvest_date,
        grade: input.grade ?? existing.grade, certificationIds: input.certificationIds ?? existing.certification_ids,
        countryCode: input.countryCode ?? existing.country_code, location: input.location ?? existing.location,
        quantity: input.quantity ?? existing.quantity, unitCode: input.unitCode ?? existing.unit_code,
        price: input.price ?? existing.price, currencyCode: input.currencyCode ?? existing.currency_code,
        status: input.status ?? existing.status,
      };
      const [updated] = await tx`UPDATE products SET name=${merged.name}, commodity_code=${merged.commodityCode}, lot_number=${merged.lotNumber}, harvest_date=${merged.harvestDate}, grade=${merged.grade}, certification_ids=${merged.certificationIds}, country_code=${merged.countryCode}, location=${merged.location}, quantity=${merged.quantity}, unit_code=${merged.unitCode}, price=${merged.price}, currency_code=${merged.currencyCode}, status=${merged.status}, updated_at=now() WHERE id=${id} RETURNING *`;
      await tx`INSERT INTO audit_events (actor_id, action, entity_type, entity_id) VALUES (${user.id}, 'product.updated', 'product', ${id})`;
      return updated;
    });
    return NextResponse.json({ product });
  } catch (error) { return apiError(error); }
}
