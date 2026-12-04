import { NextResponse } from "next/server";
import { z } from "zod";
import { apiError, ApiError, parseJson } from "../../../../lib/api";
import { requireUser } from "../../../../lib/auth";
import { db } from "../../../../lib/db";

type Context = { params: Promise<{ productId:string }> };
const schema = z.object({
  eventType:z.enum(["harvested","graded","certified","packed","stored","shipped","received","recalled"]),
  eventTime:z.iso.datetime(), location:z.string().trim().max(200).optional(),
  evidenceUri:z.url().max(500).optional(), evidenceSha256:z.string().regex(/^[a-fA-F0-9]{64}$/).optional(),
  blockchainTxHash:z.string().regex(/^0x[a-fA-F0-9]{64}$/).optional(),
}).refine((value)=>!value.evidenceUri || value.evidenceSha256,"Evidence URI requires its SHA-256 digest");

export async function GET(_:Request, context:Context) {
  try {
    const { productId } = await context.params; const sql=db();
    const [product] = await sql`SELECT id,name,lot_number,country_code,location FROM products WHERE id=${productId}`;
    if (!product) throw new ApiError(404,"product_not_found");
    const events = await sql`SELECT event_type,event_time,location,evidence_sha256,blockchain_tx_hash,created_at FROM trace_events WHERE product_id=${productId} ORDER BY event_time`;
    return NextResponse.json({ product, events });
  } catch(error){ return apiError(error); }
}

export async function POST(request:Request, context:Context) {
  try {
    const user=await requireUser(["farmer","inspector","logistics","admin"]); const input=await parseJson(request,schema); const {productId}=await context.params; const sql=db();
    const event=await sql.begin(async(tx)=>{
      const [product]=await tx`SELECT farmer_id FROM products WHERE id=${productId}`;
      if(!product) throw new ApiError(404,"product_not_found");
      if(user.role==="farmer" && product.farmer_id!==user.id) throw new ApiError(403,"forbidden");
      const [created]=await tx`INSERT INTO trace_events(product_id,event_type,actor_id,event_time,location,evidence_uri,evidence_sha256,blockchain_tx_hash) VALUES(${productId},${input.eventType},${user.id},${input.eventTime},${input.location??null},${input.evidenceUri??null},${input.evidenceSha256?.toLowerCase()??null},${input.blockchainTxHash??null}) RETURNING id,event_type,event_time,location,evidence_sha256,blockchain_tx_hash`;
      await tx`INSERT INTO audit_events(actor_id,action,entity_type,entity_id,metadata) VALUES(${user.id},'trace.created','product',${productId},${tx.json({eventId:created.id,type:created.event_type})})`;
      return created;
    });
    return NextResponse.json({event},{status:201});
  } catch(error){ return apiError(error); }
}
