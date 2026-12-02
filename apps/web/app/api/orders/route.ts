import { NextResponse } from "next/server";
import { apiError, ApiError, parseJson } from "../../../lib/api";
import { requireUser } from "../../../lib/auth";
import { db } from "../../../lib/db";
import { orderInput } from "../../../lib/market";

export async function GET() {
  try {
    const user = await requireUser();
    const sql = db();
    const orders = user.role === "buyer"
      ? await sql`SELECT o.*, p.name AS product_name, p.lot_number, u.name AS farmer_name FROM orders o JOIN products p ON p.id=o.product_id JOIN users u ON u.id=p.farmer_id WHERE o.buyer_id=${user.id} ORDER BY o.created_at DESC`
      : user.role === "farmer"
        ? await sql`SELECT o.*, p.name AS product_name, p.lot_number, u.name AS buyer_name FROM orders o JOIN products p ON p.id=o.product_id JOIN users u ON u.id=o.buyer_id WHERE p.farmer_id=${user.id} ORDER BY o.created_at DESC`
        : await sql`SELECT o.*, p.name AS product_name, p.lot_number FROM orders o JOIN products p ON p.id=o.product_id ORDER BY o.created_at DESC LIMIT 500`;
    return NextResponse.json({ orders });
  } catch (error) { return apiError(error); }
}

export async function POST(request: Request) {
  try {
    const buyer = await requireUser(["buyer"]);
    const input = await parseJson(request, orderInput);
    const sql = db();
    const order = await sql.begin(async (tx) => {
      const [product] = await tx`SELECT * FROM products WHERE id=${input.productId} FOR UPDATE`;
      if (!product || product.status !== "available") throw new ApiError(409, "product_unavailable");
      if (product.farmer_id === buyer.id) throw new ApiError(400, "cannot_buy_own_product");
      if (Number(product.quantity) < input.quantity) throw new ApiError(409, "insufficient_quantity");
      const [created] = await tx`
        INSERT INTO orders (buyer_id, product_id, quantity, unit_price, total_price, currency_code, incoterm, delivery_location)
        VALUES (${buyer.id}, ${product.id}, ${input.quantity}, ${product.price}, round(${product.price}::numeric * ${input.quantity}::numeric, 4), ${product.currency_code}, ${input.incoterm ?? null}, ${input.deliveryLocation})
        RETURNING *
      `;
      await tx`UPDATE products SET quantity=quantity-${input.quantity}, status=CASE WHEN quantity-${input.quantity}=0 THEN 'sold' ELSE status END, updated_at=now() WHERE id=${product.id}`;
      await tx`INSERT INTO audit_events (actor_id, action, entity_type, entity_id, metadata) VALUES (${buyer.id}, 'order.created', 'order', ${created.id}, ${tx.json({ productId: product.id, quantity: input.quantity })})`;
      return created;
    });
    return NextResponse.json({ order }, { status: 201 });
  } catch (error) { return apiError(error); }
}
