import { NextResponse } from "next/server";
import { z } from "zod";
import { apiError, ApiError, parseJson } from "../../../../lib/api";
import { createSession, hashPassword } from "../../../../lib/auth";
import { db } from "../../../../lib/db";

const schema = z.object({
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().regex(/^\+?[1-9]\d{7,14}$/),
  password: z.string().min(10).max(128),
  role: z.enum(["farmer", "buyer"]),
  countryCode: z.string().trim().length(2).transform((value) => value.toUpperCase()),
});

export async function POST(request: Request) {
  try {
    const input = await parseJson(request, schema);
    const sql = db();
    const existing = await sql`SELECT 1 FROM users WHERE phone = ${input.phone}`;
    if (existing.length) throw new ApiError(409, "phone_already_registered");
    const passwordHash = await hashPassword(input.password);
    const [user] = await sql`
      INSERT INTO users (name, phone, password_hash, role, country_code, status)
      VALUES (${input.name}, ${input.phone}, ${passwordHash}, ${input.role}, ${input.countryCode}, 'active')
      RETURNING id, name, role, country_code, verification_level
    `;
    await createSession({ id: user.id, name: user.name, role: user.role });
    return NextResponse.json({ user }, { status: 201 });
  } catch (error) { return apiError(error); }
}
