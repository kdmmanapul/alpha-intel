import type { Trade } from './trade';

export type TimePeriod = '7d' | '30d' | '60d' | 'all';

export interface DashboardStats {
  totalPNL: number;
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  winRate: number;
  avgPercentageChange: number;
  avgLeverage: number;
  grossProfit: number;
  grossLoss: number;
  profitFactor: number;
  avgWinPNL: number;
  avgLossPNL: number;
  largestWin: number;
  largestLoss: number;
  bestTrade: Trade | null;
  worstTrade: Trade | null;
}

export interface EquityCurvePoint {
  date: string;
  pnl: number;
  cumulative: number;
}

export interface DayOfWeekStats {
  day: string;
  dayIndex: number;
  pnl: number;
  trades: number;
  winRate: number;
}

export interface TokenStats {
  token: string;
  trades: number;
  winRate: number;
  totalPNL: number;
}

export interface TradeTypeStats {
  type: 'Long' | 'Short';
  trades: number;
  winRate: number;
  totalPNL: number;
  avgPNL: number;
}

export interface CallerStats {
  caller: string;
  trades: number;
  winRate: number;
  totalPNL: number;
}

export interface AnalyticsData {
  equityCurve: EquityCurvePoint[];
  dayOfWeekStats: DayOfWeekStats[];
  tokenStats: TokenStats[];
  tradeTypeStats: {
    long: TradeTypeStats;
    short: TradeTypeStats;
  };
  callerStats: CallerStats[];
}

export const TIME_PERIODS: { value: TimePeriod; label: string }[] = [
  { value: '7d', label: '7 Days' },
  { value: '30d', label: '30 Days' },
  { value: '60d', label: '60 Days' },
  { value: 'all', label: 'All Time' },
];
