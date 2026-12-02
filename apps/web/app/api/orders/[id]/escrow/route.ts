import { NextResponse } from "next/server";
import { encodeFunctionData, keccak256, stringToHex } from "viem";
import { apiError, ApiError } from "../../../../../lib/api";
import { requireUser } from "../../../../../lib/auth";
import { db } from "../../../../../lib/db";

type Context = { params: Promise<{ id: string }> };
const abi = [{ type:"function", name:"createTrade", stateMutability:"nonpayable", inputs:[
  {name:"tradeId",type:"bytes32"},{name:"seller",type:"address"},{name:"arbiter",type:"address"},{name:"token",type:"address"},{name:"amount",type:"uint128"},{name:"deliveryDeadline",type:"uint64"},{name:"termsHash",type:"bytes32"}
], outputs:[] }] as const;

export async function POST(_: Request, context: Context) {
  try {
    const buyer = await requireUser(["buyer"]);
    const { id } = await context.params;
    const contract = process.env.NEXT_PUBLIC_ESCROW_CONTRACT_ADDRESS as `0x${string}` | undefined;
    const token = process.env.SETTLEMENT_TOKEN_ADDRESS as `0x${string}` | undefined;
    const arbiter = process.env.ESCROW_ARBITER_ADDRESS as `0x${string}` | undefined;
    if (!contract || !token || !arbiter) throw new ApiError(503, "escrow_not_configured");
    const sql = db();
    const [order] = await sql`SELECT o.*, p.farmer_id, u.wallet_address AS seller_wallet FROM orders o JOIN products p ON p.id=o.product_id JOIN users u ON u.id=p.farmer_id WHERE o.id=${id} AND o.buyer_id=${buyer.id}`;
    if (!order) throw new ApiError(404, "order_not_found");
    if (order.status !== "accepted") throw new ApiError(409, "order_must_be_accepted");
    if (!order.seller_wallet) throw new ApiError(409, "seller_wallet_missing");
    const tradeId = keccak256(stringToHex(order.id));
    const termsHash = keccak256(stringToHex(JSON.stringify({ orderId:order.id, productId:order.product_id, quantity:String(order.quantity), total:String(order.total_price), currency:order.currency_code, incoterm:order.incoterm, delivery:order.delivery_location })));
    const deadline = BigInt(Math.floor(Date.now()/1000) + 14*24*60*60);
    const amount = BigInt(Math.round(Number(order.total_price) * 1_000_000));
    const data = encodeFunctionData({ abi, functionName:"createTrade", args:[tradeId, order.seller_wallet, arbiter, token, amount, deadline, termsHash] });
    await sql`UPDATE orders SET escrow_trade_id=${tradeId}, terms_hash=${termsHash}, blockchain_network=${process.env.NEXT_PUBLIC_CHAIN_ID ?? '11155111'}, updated_at=now() WHERE id=${id}`;
    return NextResponse.json({ transaction: { to: contract, data, value:"0" }, tradeId, termsHash, tokenDecimals:6 });
  } catch (error) { return apiError(error); }
}
