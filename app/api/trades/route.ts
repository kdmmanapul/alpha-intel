import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { TradeFormData } from "@/lib/types/trade";

interface TradeRow {
  id: string;
  user_id: string;
  reason_for_entry: string;
  token: string;
  time_of_trade: string;
  amount_cost_margin: number;
  type_of_trade: "Long" | "Short";
  entry_price: number;
  exit_price: number;
  leverage: number;
  start_money: number;
  caller: string;
  percentage: number;
  position_notional: number;
  total_pnl: number;
  end_money: number;
  created_at: string;
  updated_at: string;
}

function mapRowToTrade(row: TradeRow) {
  return {
    id: row.id,
    reasonForEntry: row.reason_for_entry,
    token: row.token,
    timeOfTrade: row.time_of_trade,
    amountCostMargin: Number(row.amount_cost_margin),
    typeOfTrade: row.type_of_trade,
    entryPrice: Number(row.entry_price),
    exitPrice: Number(row.exit_price),
    leverage: row.leverage,
    startMoney: Number(row.start_money),
    caller: row.caller,
    percentage: Number(row.percentage),
    positionNotional: Number(row.position_notional),
    totalPNL: Number(row.total_pnl),
    endMoney: Number(row.end_money),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function GET(request: NextRequest) {
  const supabase = await createClient();

  if (!supabase) {
    return NextResponse.json({ error: "Database not configured" }, { status: 500 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get("page") || "1", 10);
  const limit = parseInt(searchParams.get("limit") || "10", 10);
  const sortField = searchParams.get("sortField") || "time_of_trade";
  const sortDirection = searchParams.get("sortDirection") || "desc";

  const token = searchParams.get("token");
  const caller = searchParams.get("caller");
  const typeOfTrade = searchParams.get("typeOfTrade");
  const dateFrom = searchParams.get("dateFrom");
  const dateTo = searchParams.get("dateTo");
  const minLeverage = searchParams.get("minLeverage");
  const maxLeverage = searchParams.get("maxLeverage");
  const reasonForEntry = searchParams.get("reasonForEntry");

  const offset = (page - 1) * limit;

  let query = supabase
    .from("trades")
    .select("*", { count: "exact" })
    .eq("user_id", user.id);

  if (token) {
    query = query.eq("token", token);
  }
  if (caller) {
    query = query.eq("caller", caller);
  }
  if (typeOfTrade && typeOfTrade !== "All") {
    query = query.eq("type_of_trade", typeOfTrade);
  }
  if (dateFrom) {
    query = query.gte("time_of_trade", dateFrom);
  }
  if (dateTo) {
    query = query.lte("time_of_trade", `${dateTo}T23:59:59.999Z`);
  }
  if (minLeverage) {
    query = query.gte("leverage", parseInt(minLeverage, 10));
  }
  if (maxLeverage) {
    query = query.lte("leverage", parseInt(maxLeverage, 10));
  }
  if (reasonForEntry) {
    query = query.ilike("reason_for_entry", `%${reasonForEntry}%`);
  }

  const sortColumn = sortField === "timeOfTrade" ? "time_of_trade"
    : sortField === "totalPNL" ? "total_pnl"
    : sortField === "amountCostMargin" ? "amount_cost_margin"
    : sortField;

  query = query
    .order(sortColumn, { ascending: sortDirection === "asc" })
    .range(offset, offset + limit - 1);

  const { data, error, count } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const trades = (data as TradeRow[]).map(mapRowToTrade);

  return NextResponse.json({
    trades,
    pagination: {
      page,
      limit,
      total: count || 0,
      totalPages: Math.ceil((count || 0) / limit),
    },
  });
}

export async function POST(request: NextRequest) {
  const supabase = await createClient();

  if (!supabase) {
    return NextResponse.json({ error: "Database not configured" }, { status: 500 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body: TradeFormData = await request.json();

  const positionNotional = body.amountCostMargin * body.leverage;

  const direction = body.typeOfTrade === "Long" ? 1 : -1;
  const priceDiff = body.exitPrice - body.entryPrice;
  const rawPnlPercent = (priceDiff / body.entryPrice) * direction * body.leverage;
  const percentage = Math.round(rawPnlPercent * 10000) / 100;
  const totalPNL = Math.round(body.amountCostMargin * rawPnlPercent * 100) / 100;
  const endMoney = Math.round((body.startMoney + totalPNL) * 100) / 100;

  const { data, error } = await supabase
    .from("trades")
    .insert({
      user_id: user.id,
      reason_for_entry: body.reasonForEntry,
      token: body.token,
      time_of_trade: body.timeOfTrade,
      amount_cost_margin: body.amountCostMargin,
      type_of_trade: body.typeOfTrade,
      entry_price: body.entryPrice,
      exit_price: body.exitPrice,
      leverage: body.leverage,
      start_money: body.startMoney,
      caller: body.caller || "",
      percentage,
      position_notional: positionNotional,
      total_pnl: totalPNL,
      end_money: endMoney,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(mapRowToTrade(data as TradeRow), { status: 201 });
}
