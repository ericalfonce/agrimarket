import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const apiKey = process.env.AI_API_KEY;
  if (!apiKey) return NextResponse.json({ error: "ai_not_configured" }, { status: 503 });

  const input = await request.json();
  const crop = String(input.crop ?? "").trim().slice(0, 100);
  const origin = String(input.origin ?? "").trim().slice(0, 160);
  const quantity = String(input.quantity ?? "").trim().slice(0, 50);
  if (!crop || !origin || !quantity) {
    return NextResponse.json({ error: "crop, origin and quantity are required" }, { status: 400 });
  }

  const upstream = await fetch(process.env.AI_API_URL ?? "https://api.openai.com/v1/responses", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: process.env.AI_MODEL ?? "gpt-5-mini",
      input: `You are an Africa-focused agricultural trade assistant. Give practical guidance, cite supplied data, show uncertainty, and never invent live prices. Analyze crop=${crop}, origin=${origin}, quantity=${quantity}. Cover quality, storage, logistics, likely buyer requirements and risks.`,
    }),
  });

  if (!upstream.ok) return NextResponse.json({ error: "ai_service_unavailable" }, { status: 502 });
  return NextResponse.json(await upstream.json());
}
