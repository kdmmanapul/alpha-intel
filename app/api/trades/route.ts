import { NextRequest, NextResponse } from "next/server";
import type { TradeFormData } from "@/lib/types/trade";
import { LEVERAGE_MAX } from "@/lib/types/trade";
import { getAppRequestContext, parseBoundedInteger, sanitizeFilterTerm } from "@/lib/server/appAccess";
import { tradeSchema } from "@/lib/validations/trade";
import {
  computeTradeDerived,
  describeTradeWriteError,
  mapRowToTrade,
  type TradeRow,
} from "@/lib/server/tradeMapping";

export async function GET(request: NextRequest) {
  const { supabase, user, hasMemberAccess } = await getAppRequestContext();

  if (!supabase) {
    return NextResponse.json({ error: "Database not configured" }, { status: 500 });
  }

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasMemberAccess) {
    return NextResponse.json({ error: "Verified membership is required" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const page = parseBoundedInteger(searchParams.get("page"), 1, 1, 100000);
  const limit = parseBoundedInteger(searchParams.get("limit"), 10, 1, 100);
  const sortField = searchParams.get("sortField") || "time_of_trade";
  const sortDirection = searchParams.get("sortDirection") || "desc";

  const token = sanitizeFilterTerm(searchParams.get("token"), 20);
  const caller = sanitizeFilterTerm(searchParams.get("caller"), 100);
  const typeOfTrade = searchParams.get("typeOfTrade");
  const dateFrom = searchParams.get("dateFrom");
  const dateTo = searchParams.get("dateTo");
  const minLeverage = searchParams.get("minLeverage");
  const maxLeverage = searchParams.get("maxLeverage");
  const reasonForEntry = sanitizeFilterTerm(searchParams.get("reasonForEntry"), 100);
  const validDateFrom = dateFrom && /^\d{4}-\d{2}-\d{2}$/.test(dateFrom) ? dateFrom : null;
  const validDateTo = dateTo && /^\d{4}-\d{2}-\d{2}$/.test(dateTo) ? dateTo : null;
  const minLeverageValue = minLeverage ? Number.parseInt(minLeverage, 10) : null;
  const maxLeverageValue = maxLeverage ? Number.parseInt(maxLeverage, 10) : null;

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
  if (typeOfTrade === "Long" || typeOfTrade === "Short") {
    query = query.eq("type_of_trade", typeOfTrade);
  }
  if (validDateFrom) {
    query = query.gte("time_of_trade", validDateFrom);
  }
  if (validDateTo) {
    query = query.lte("time_of_trade", `${validDateTo}T23:59:59.999Z`);
  }
  if (minLeverageValue !== null && Number.isFinite(minLeverageValue)) {
    query = query.gte("leverage", Math.min(Math.max(minLeverageValue, 1), LEVERAGE_MAX));
  }
  if (maxLeverageValue !== null && Number.isFinite(maxLeverageValue)) {
    query = query.lte("leverage", Math.min(Math.max(maxLeverageValue, 1), LEVERAGE_MAX));
  }
  if (reasonForEntry) {
    query = query.ilike("reason_for_entry", `%${reasonForEntry}%`);
  }

  const sortColumns: Record<string, string> = {
    timeOfTrade: "time_of_trade",
    time_of_trade: "time_of_trade",
    totalPNL: "total_pnl",
    total_pnl: "total_pnl",
    amountCostMargin: "amount_cost_margin",
    amount_cost_margin: "amount_cost_margin",
    token: "token",
    leverage: "leverage",
    percentage: "percentage",
  };
  const sortColumn = sortColumns[sortField] ?? "time_of_trade";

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
  const { supabase, user, hasMemberAccess } = await getAppRequestContext();

  if (!supabase) {
    return NextResponse.json({ error: "Database not configured" }, { status: 500 });
  }

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasMemberAccess) {
    return NextResponse.json({ error: "Verified membership is required" }, { status: 403 });
  }

  const parsed = tradeSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }
  const body: TradeFormData = parsed.data;

  const derived = computeTradeDerived({
    amountCostMargin: body.amountCostMargin,
    typeOfTrade: body.typeOfTrade,
    entryPrice: body.entryPrice,
    exitPrice: body.exitPrice,
    leverage: body.leverage,
  });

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
      exit_price: derived.exitPrice,
      leverage: body.leverage,
      caller: body.caller || "",
      percentage: derived.percentage,
      position_notional: derived.positionNotional,
      total_pnl: derived.totalPNL,
    })
    .select()
    .single();

  if (error) {
    const described = describeTradeWriteError(error);
    return NextResponse.json({ error: described.message }, { status: described.status });
  }

  return NextResponse.json(mapRowToTrade(data as TradeRow), { status: 201 });
}
