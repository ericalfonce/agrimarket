import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { apiError, ApiError, parseJson } from "../../../../lib/api";
import { requireUser } from "../../../../lib/auth";
import { db } from "../../../../lib/db";

const schema=z.object({crop:z.string().trim().min(2).max(100),origin:z.string().trim().min(2).max(160),quantity:z.string().trim().min(1).max(50),currency:z.string().trim().length(3).default("USD"),quality:z.string().trim().max(120).optional()});

export async function POST(request:Request){
  let requestId:string|undefined;
  try{
    const user=await requireUser(); const input=await parseJson(request,schema); const apiKey=process.env.AI_API_KEY;
    if(!apiKey) throw new ApiError(503,"ai_not_configured");
    const sql=db(); const [{count}]=await sql`SELECT count(*)::int AS count FROM ai_requests WHERE user_id=${user.id} AND created_at>now()-interval '1 hour'`;
    if(count>=20) throw new ApiError(429,"ai_rate_limit");
    const inputHash=createHash("sha256").update(JSON.stringify(input)).digest("hex");
    const [usage]=await sql`INSERT INTO ai_requests(user_id,feature,input_hash,status) VALUES(${user.id},'market-insight',${inputHash},'started') RETURNING id`;
    const completedRequestId=String(usage.id); requestId=completedRequestId;
    const prompt=`You are an Africa-focused agricultural trade assistant. Give practical guidance, distinguish known facts from estimates, show uncertainty, and never invent live prices. Analyze crop=${input.crop}, origin=${input.origin}, quantity=${input.quantity}, currency=${input.currency}, quality=${input.quality??"not supplied"}. Cover quality requirements, storage, logistics, likely buyer requirements, food-loss risks, and the next evidence the seller should collect.`;
    const upstream=await fetch(process.env.AI_API_URL??"https://api.openai.com/v1/responses",{method:"POST",headers:{Authorization:`Bearer ${apiKey}`,"Content-Type":"application/json"},body:JSON.stringify({model:process.env.AI_MODEL??"gpt-5-mini",input:prompt}),signal:AbortSignal.timeout(30000)});
    if(!upstream.ok) throw new ApiError(502,"ai_service_unavailable");
    const result=await upstream.json();
    await sql`UPDATE ai_requests SET status='completed',completed_at=now() WHERE id=${completedRequestId}`;
    return NextResponse.json({requestId:completedRequestId,result});
  }catch(error){
    const failedRequestId=requestId;
    if(failedRequestId){try{const sql=db();await sql`UPDATE ai_requests SET status='failed',completed_at=now() WHERE id=${failedRequestId}`;}catch{/* preserve original failure */}}
    return apiError(error);
  }
}
