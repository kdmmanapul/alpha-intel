import type { Trade } from '@/lib/types/trade';

export interface TradeRow {
  id: string;
  user_id: string;
  reason_for_entry: string;
  token: string;
  time_of_trade: string;
  amount_cost_margin: number | null;
  type_of_trade: 'Long' | 'Short';
  entry_price: number | null;
  exit_price: number | null;
  leverage: number;
  caller: string;
  percentage: number | null;
  position_notional: number | null;
  total_pnl: number;
  actual_pnl: number | null;
  trading_fee: number;
  funding_fee: number;
  slippage_cost: number | null;
  other_fees: number | null;
  partial_close_pnl: number | null;
  position_size: number | null;
  close_quantity: number | null;
  created_at: string;
  updated_at: string;
}

function toNullableNumber(val: number | string | null): number | null {
  if (val === null || val === undefined) return null;
  const num = Number(val);
  return isNaN(num) ? null : num;
}

export function mapRowToTrade(row: TradeRow): Trade {
  return {
    id: row.id,
    reasonForEntry: row.reason_for_entry,
    token: row.token,
    timeOfTrade: row.time_of_trade,
    amountCostMargin: toNullableNumber(row.amount_cost_margin),
    typeOfTrade: row.type_of_trade,
    entryPrice: toNullableNumber(row.entry_price),
    exitPrice: toNullableNumber(row.exit_price),
    isOpen: toNullableNumber(row.exit_price) === null,
    leverage: row.leverage,
    caller: row.caller,
    percentage: toNullableNumber(row.percentage),
    positionNotional: toNullableNumber(row.position_notional),
    totalPNL: Number(row.total_pnl),
    actualPnl: toNullableNumber(row.actual_pnl),
    tradingFee: Number(row.trading_fee ?? 0),
    fundingFee: Number(row.funding_fee ?? 0),
    slippageCost: Number(row.slippage_cost ?? 0),
    otherFees: Number(row.other_fees ?? 0),
    partialClosePnl: Number(row.partial_close_pnl ?? 0),
    positionSize: toNullableNumber(row.position_size),
    closeQuantity: toNullableNumber(row.close_quantity),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
