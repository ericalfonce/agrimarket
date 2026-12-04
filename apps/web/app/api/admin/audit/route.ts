import { NextResponse } from "next/server";
import { apiError } from "../../../../lib/api";
import { requireUser } from "../../../../lib/auth";
import { db } from "../../../../lib/db";

export async function GET(request:Request){
  try{ await requireUser(["admin"]); const url=new URL(request.url); const limit=Math.min(Math.max(Number(url.searchParams.get("limit"))||100,1),500); const sql=db();
    const events=await sql`SELECT a.id,a.action,a.entity_type,a.entity_id,a.metadata,a.created_at,u.name AS actor_name FROM audit_events a LEFT JOIN users u ON u.id=a.actor_id ORDER BY a.created_at DESC LIMIT ${limit}`;
    return NextResponse.json({events});
  }catch(error){return apiError(error);}
}
