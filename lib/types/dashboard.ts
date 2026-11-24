import type { Trade } from './trade';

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

