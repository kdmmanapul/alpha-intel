import { LEVERAGE_MIN, LEVERAGE_MAX, type TradeType } from "@/lib/types/trade";

export interface TradeRow {
  id: string;
  user_id: string;
  reason_for_entry: string;
  token: string;
  time_of_trade: string;
  amount_cost_margin: number | null;
  type_of_trade: TradeType;
  entry_price: number | null;
  exit_price: number | null;
  leverage: number;
  caller: string;
  percentage: number | null;
  position_notional: number | null;
  total_pnl: number | null;
  created_at: string;
  updated_at: string;
}

const toNumberOrNull = (value: number | null) =>
  value === null || value === undefined ? null : Number(value);

export function mapRowToTrade(row: TradeRow) {
  const exitPrice = toNumberOrNull(row.exit_price);

  return {
    id: row.id,
    reasonForEntry: row.reason_for_entry,
    token: row.token,
    timeOfTrade: row.time_of_trade,
    amountCostMargin: toNumberOrNull(row.amount_cost_margin),
    typeOfTrade: row.type_of_trade,
    entryPrice: toNumberOrNull(row.entry_price),
    exitPrice,
    isOpen: exitPrice === null,
    leverage: row.leverage,
    caller: row.caller,
    percentage: toNumberOrNull(row.percentage),
    positionNotional: toNumberOrNull(row.position_notional),
    totalPNL: toNumberOrNull(row.total_pnl) ?? 0,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

interface PostgresError {
  code?: string;
  message?: string;
}

/**
 * Turn a Postgres write failure into a clean, user-facing message.
 * Raw driver errors leak schema internals and read as a 500 to the client, so
 * constraint violations are surfaced as actionable 400s instead.
 */
export function describeTradeWriteError(
  error: PostgresError,
): { message: string; status: number } {
  const raw = error?.message ?? "";

  // 23514 = check_violation
  if (error?.code === "23514" || raw.includes("violates check constraint")) {
    if (raw.includes("trades_leverage_check")) {
      return {
        message: `Leverage must be a whole number between ${LEVERAGE_MIN} and ${LEVERAGE_MAX}. If this keeps happening the database constraint is out of date — run the latest migrations.`,
        status: 400,
      };
    }
    if (raw.includes("type_of_trade")) {
      return { message: "Trade type must be Long or Short.", status: 400 };
    }
    return { message: "That trade has a value the database rejected. Check the numbers and try again.", status: 400 };
  }

  // 23502 = not_null_violation (e.g. schema missing the open-trade migration)
  if (error?.code === "23502" || raw.includes("violates not-null constraint")) {
    return {
      message: "This trade is missing a required value. If you are logging an open trade, the database may need the latest migrations.",
      status: 400,
    };
  }

  return { message: "Unable to save this trade. Please try again.", status: 500 };
}

interface TradeInputs {
  amountCostMargin: number;
  typeOfTrade: TradeType;
  entryPrice: number;
  exitPrice: number | null | undefined;
  leverage: number;
}

/**
 * Derived columns for a trade. Open trades (no exit price) keep
 * percentage and total_pnl NULL until they are closed.
 */
export function computeTradeDerived(inputs: TradeInputs) {
  const positionNotional = inputs.amountCostMargin * inputs.leverage;

  if (inputs.exitPrice === null || inputs.exitPrice === undefined) {
    return { positionNotional, percentage: null, totalPNL: null, exitPrice: null };
  }

  const direction = inputs.typeOfTrade === "Long" ? 1 : -1;
  const priceDiff = inputs.exitPrice - inputs.entryPrice;
  const rawPnlPercent = (priceDiff / inputs.entryPrice) * direction * inputs.leverage;
  const percentage = Math.round(rawPnlPercent * 10000) / 100;
  const totalPNL = Math.round(inputs.amountCostMargin * rawPnlPercent * 100) / 100;

  return { positionNotional, percentage, totalPNL, exitPrice: inputs.exitPrice };
}
