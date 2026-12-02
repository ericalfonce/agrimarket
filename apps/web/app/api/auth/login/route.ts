import { NextResponse } from "next/server";
import { z } from "zod";
import { apiError, ApiError, parseJson } from "../../../../lib/api";
import { createSession, verifyPassword } from "../../../../lib/auth";
import { db } from "../../../../lib/db";

const schema = z.object({ phone: z.string().trim().min(8).max(16), password: z.string().min(1).max(128) });

export async function POST(request: Request) {
  try {
    const input = await parseJson(request, schema);
    const sql = db();
    const [user] = await sql`SELECT id, name, role, status, password_hash, country_code, verification_level FROM users WHERE phone = ${input.phone}`;
    if (!user || user.status !== "active" || !(await verifyPassword(input.password, user.password_hash))) throw new ApiError(401, "invalid_credentials");
    await sql`UPDATE users SET last_login_at = now() WHERE id = ${user.id}`;
    await createSession({ id: user.id, name: user.name, role: user.role });
    return NextResponse.json({ user: { id: user.id, name: user.name, role: user.role, countryCode: user.country_code, verificationLevel: user.verification_level } });
  } catch (error) { return apiError(error); }
}
