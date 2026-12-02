import { NextResponse } from "next/server";
import { z } from "zod";
import { apiError, ApiError, parseJson } from "../../../../lib/api";
import { db } from "../../../../lib/db";

const schema = z.object({
  network:z.string().min(1).max(40), transactionHash:z.string().regex(/^0x[a-fA-F0-9]{64}$/), logIndex:z.number().int().nonnegative(),
  blockNumber:z.coerce.number().int().positive(), tradeId:z.string().regex(/^0x[a-fA-F0-9]{64}$/),
  eventName:z.enum(["TradeFunded","TradeReleased","TradeRefunded","TradeDisputed"]), payload:z.record(z.string(),z.unknown()).default({}),
});

export async function POST(request: Request) {
  try {
    const secret = process.env.CHAIN_INDEXER_SECRET;
    if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) throw new ApiError(401, "invalid_indexer_token");
    const event = await parseJson(request, schema); const sql = db();
    const result = await sql.begin(async (tx) => {
      const inserted = await tx`INSERT INTO chain_events (network,transaction_hash,log_index,event_name,trade_id,block_number,payload) VALUES (${event.network},${event.transactionHash},${event.logIndex},${event.eventName},${event.tradeId},${event.blockNumber},${tx.json(event.payload as never)}) ON CONFLICT DO NOTHING RETURNING trade_id`;
      if (!inserted.length) return "duplicate";
      const [order] = await tx`SELECT * FROM orders WHERE escrow_trade_id=${event.tradeId} FOR UPDATE`;
      if (!order) throw new ApiError(404, "order_not_found");
      const next = { TradeFunded:"funded", TradeReleased:"completed", TradeRefunded:"cancelled", TradeDisputed:"disputed" }[event.eventName];
      if (event.eventName === "TradeRefunded" && order.status !== "cancelled") await tx`UPDATE products SET quantity=quantity+${order.quantity}, status='available', updated_at=now() WHERE id=${order.product_id}`;
      await tx`UPDATE orders SET status=${next}, updated_at=now() WHERE id=${order.id}`;
      await tx`INSERT INTO audit_events (action,entity_type,entity_id,metadata) VALUES ('order.chain_event','order',${order.id},${tx.json({ event:event.eventName, tx:event.transactionHash })})`;
      return "processed";
    });
    return NextResponse.json({ status:result });
  } catch (error) { return apiError(error); }
}
