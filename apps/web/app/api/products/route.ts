import { NextResponse } from "next/server";
import { apiError, parseJson } from "../../../lib/api";
import { requireUser } from "../../../lib/auth";
import { db } from "../../../lib/db";
import { productInput } from "../../../lib/market";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const country = url.searchParams.get("country")?.toUpperCase() || null;
    const search = url.searchParams.get("q")?.trim().slice(0, 100) || null;
    const limit = Math.min(Math.max(Number(url.searchParams.get("limit")) || 24, 1), 100);
    const offset = Math.max(Number(url.searchParams.get("offset")) || 0, 0);
    const sql = db();
    const products = await sql`
      SELECT p.id, p.name, p.commodity_code, p.lot_number, p.harvest_date, p.grade,
             p.certification_ids, p.country_code, p.location, p.quantity, p.unit_code,
             p.price, p.currency_code, p.status, p.created_at,
             u.name AS farmer_name, u.verification_level
      FROM products p JOIN users u ON u.id = p.farmer_id
      WHERE p.status = 'available'
        AND (${country}::text IS NULL OR p.country_code = ${country})
        AND (${search}::text IS NULL OR p.name ILIKE '%' || ${search} || '%' OR p.location ILIKE '%' || ${search} || '%')
      ORDER BY p.created_at DESC LIMIT ${limit} OFFSET ${offset}
    `;
    return NextResponse.json({ products, pagination: { limit, offset } });
  } catch (error) { return apiError(error); }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser(["farmer", "admin"]);
    const input = await parseJson(request, productInput);
    const sql = db();
    const product = await sql.begin(async (tx) => {
      const [created] = await tx`
        INSERT INTO products (farmer_id, name, commodity_code, lot_number, harvest_date, grade,
          certification_ids, country_code, location, quantity, unit_code, price, currency_code, status)
        VALUES (${user.id}, ${input.name}, ${input.commodityCode ?? null}, ${input.lotNumber},
          ${input.harvestDate ?? null}, ${input.grade ?? null}, ${input.certificationIds}, ${input.countryCode},
          ${input.location}, ${input.quantity}, ${input.unitCode}, ${input.price}, ${input.currencyCode}, ${input.status})
        RETURNING *
      `;
      await tx`INSERT INTO audit_events (actor_id, action, entity_type, entity_id) VALUES (${user.id}, 'product.created', 'product', ${created.id})`;
      return created;
    });
    return NextResponse.json({ product }, { status: 201 });
  } catch (error) { return apiError(error); }
}
