export type TradeType = 'Long' | 'Short';

export interface Trade {
  id: string;
  reasonForEntry: string;
  token: string;
  timeOfTrade: string;
  amountCostMargin: number;
  typeOfTrade: TradeType;
  entryPrice: number;
  exitPrice: number;
  leverage: number;
  startMoney: number;
  caller: string;
  percentage: number;
  positionNotional: number;
  totalPNL: number;
  endMoney: number;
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
  exitPrice: number;
  leverage: number;
  startMoney: number;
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

export const LEVERAGE_OPTIONS = [1, 2, 3, 5, 10, 20, 25, 50, 75, 100, 125] as const;
