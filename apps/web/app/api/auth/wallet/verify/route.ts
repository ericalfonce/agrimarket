import { NextResponse } from "next/server";
import { verifyMessage } from "viem";
import { z } from "zod";
import { apiError, ApiError, parseJson } from "../../../../../lib/api";
import { requireUser } from "../../../../../lib/auth";
import { db } from "../../../../../lib/db";

const schema = z.object({ address:z.string().regex(/^0x[a-fA-F0-9]{40}$/), signature:z.string().regex(/^0x[a-fA-F0-9]+$/) });

export async function POST(request: Request) {
  try {
    const user = await requireUser(); const input = await parseJson(request, schema); const sql = db();
    const [challenge] = await sql`SELECT nonce FROM wallet_nonces WHERE user_id=${user.id} AND expires_at>now()`;
    if (!challenge) throw new ApiError(410, "wallet_challenge_expired");
    const message = `Link this wallet to AgriMarket account ${user.id}. Nonce: ${challenge.nonce}`;
    const valid = await verifyMessage({ address:input.address as `0x${string}`, message, signature:input.signature as `0x${string}` });
    if (!valid) throw new ApiError(401, "invalid_wallet_signature");
    await sql.begin(async (tx) => {
      await tx`UPDATE users SET wallet_address=${input.address.toLowerCase()}, updated_at=now() WHERE id=${user.id}`;
      await tx`DELETE FROM wallet_nonces WHERE user_id=${user.id}`;
      await tx`INSERT INTO audit_events (actor_id, action, entity_type, entity_id, metadata) VALUES (${user.id}, 'wallet.linked', 'user', ${user.id}, ${tx.json({ address:input.address.toLowerCase() })})`;
    });
    return NextResponse.json({ address:input.address.toLowerCase() });
  } catch (error) { return apiError(error); }
}
