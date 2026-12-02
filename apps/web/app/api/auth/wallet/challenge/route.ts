import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { requireUser } from "../../../../../lib/auth";
import { db } from "../../../../../lib/db";
import { apiError } from "../../../../../lib/api";

export async function POST() {
  try {
    const user = await requireUser();
    const nonce = randomBytes(24).toString("hex");
    const sql = db();
    await sql`
      INSERT INTO wallet_nonces (user_id, nonce, expires_at) VALUES (${user.id}, ${nonce}, now()+interval '10 minutes')
      ON CONFLICT (user_id) DO UPDATE SET nonce=EXCLUDED.nonce, expires_at=EXCLUDED.expires_at, created_at=now()
    `;
    return NextResponse.json({ message: `Link this wallet to AgriMarket account ${user.id}. Nonce: ${nonce}` });
  } catch (error) { return apiError(error); }
}
