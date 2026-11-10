export type TradeType = 'Long' | 'Short';

export interface TradeDatabaseRow {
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

export interface Trade {
  id: string;
  reasonForEntry: string;
  token: string;
  timeOfTrade: string;
  amountCostMargin: number | null;
  typeOfTrade: TradeType;
  entryPrice: number | null;
  exitPrice: number | null;
  /** True when the trade has been saved without an exit price yet. */
  isOpen: boolean;
  leverage: number;
  caller: string;
  percentage: number | null;
  positionNotional: number | null;
  totalPNL: number;
  actualPnl: number | null;
  tradingFee: number;
  fundingFee: number;
  slippageCost: number;
  otherFees: number;
  partialClosePnl: number;
  positionSize: number | null;
  closeQuantity: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface TradeFormData {
  reasonForEntry: string;
  token: string;
  timeOfTrade: string;
  amountCostMargin: number;
  typeOfTrade: TradeType;
  entryPrice: number;
  exitPrice?: number | null;
  leverage: number;
  caller: string;
}

export interface TradeFilters {
  dateFrom?: string;
  dateTo?: string;
  token?: string;
  caller?: string;
  typeOfTrade?: TradeType | 'All';
  reasonForEntry?: string;
  minLeverage?: number;
  maxLeverage?: number;
}

export interface TradeMetadata {
  uniqueTokens: string[];
  uniqueCallers: string[];
}

export interface TradeStats {
  totalPNL: number;
  totalTrades: number;
  openTrades?: number;
  winningTrades: number;
  losingTrades: number;
  winRate: number;
  avgPercentageChange: number;
  avgLeverage: number;
  bestTrade: Trade | null;
  worstTrade: Trade | null;
}

export const TRADE_TYPES: TradeType[] = ['Long', 'Short'];

export const COMMON_TOKENS = [
  'BTC',
  'ETH',
  'SOL',
  'BNB',
  'XRP',
  'ADA',
  'DOGE',
  'AVAX',
  'DOT',
  'MATIC',
  'LINK',
  'UNI',
  'ATOM',
  'LTC',
  'FTM',
] as const;

export const LEVERAGE_MIN = 1;
// Free-form leverage input. The DB only requires leverage >= 1; this generous
// ceiling just guards against typos and position-notional overflow (DECIMAL(20,8)).
export const LEVERAGE_MAX = 10000;
