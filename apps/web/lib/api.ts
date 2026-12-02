import { NextResponse } from "next/server";
import { ZodError, type ZodType } from "zod";

export class ApiError extends Error {
  constructor(public status: number, public code: string, message?: string) { super(message ?? code); }
}

export async function parseJson<T>(request: Request, schema: ZodType<T>): Promise<T> {
  try { return schema.parse(await request.json()); }
  catch (error) {
    if (error instanceof ZodError) throw new ApiError(400, "invalid_request", error.issues[0]?.message);
    throw new ApiError(400, "invalid_json");
  }
}

export function apiError(error: unknown) {
  if (error instanceof ApiError) return NextResponse.json({ error: error.code, message: error.message }, { status: error.status });
  console.error(error);
  return NextResponse.json({ error: "internal_error" }, { status: 500 });
}
