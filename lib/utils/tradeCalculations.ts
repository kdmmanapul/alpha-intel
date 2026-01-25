import type { Trade, TradeFormData, TradeType } from '@/lib/types/trade';

export function calculatePositionNotional(margin: number, leverage: number): number {
  return margin * leverage;
}

export function calculatePercentage(
  entryPrice: number,
  exitPrice: number,
  typeOfTrade: TradeType
): number {
  if (typeOfTrade === 'Long') {
    return ((exitPrice - entryPrice) / entryPrice) * 100;
  }
  return ((entryPrice - exitPrice) / entryPrice) * 100;
}

export function calculatePNL(
  entryPrice: number,
  exitPrice: number,
  positionNotional: number,
  typeOfTrade: TradeType
): number {
  const priceChange = typeOfTrade === 'Long'
    ? exitPrice - entryPrice
    : entryPrice - exitPrice;

  const percentageChange = priceChange / entryPrice;
  return positionNotional * percentageChange;
}

export function calculateEndMoney(startMoney: number, pnl: number): number {
  return startMoney + pnl;
}

export function generateTradeId(): string {
  return `trade_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

export function createTradeFromFormData(formData: TradeFormData): Trade {
  const positionNotional = calculatePositionNotional(
    formData.amountCostMargin,
    formData.leverage
  );

  const percentage = calculatePercentage(
    formData.entryPrice,
    formData.exitPrice,
    formData.typeOfTrade
  );

  const totalPNL = calculatePNL(
    formData.entryPrice,
    formData.exitPrice,
    positionNotional,
    formData.typeOfTrade
  );

  const endMoney = calculateEndMoney(formData.startMoney, totalPNL);

  const now = new Date().toISOString();

  return {
    id: generateTradeId(),
    reasonForEntry: formData.reasonForEntry,
    token: formData.token.toUpperCase(),
    timeOfTrade: formData.timeOfTrade,
    amountCostMargin: formData.amountCostMargin,
    typeOfTrade: formData.typeOfTrade,
    entryPrice: formData.entryPrice,
    exitPrice: formData.exitPrice,
    leverage: formData.leverage,
    startMoney: formData.startMoney,
    caller: formData.caller ?? '',
    percentage,
    positionNotional,
    totalPNL,
    endMoney,
    createdAt: now,
    updatedAt: now,
  };
}

export function updateTradeCalculations(trade: Trade, updates: Partial<TradeFormData>): Trade {
  const merged = {
    reasonForEntry: updates.reasonForEntry ?? trade.reasonForEntry,
    token: updates.token ?? trade.token,
    timeOfTrade: updates.timeOfTrade ?? trade.timeOfTrade,
    amountCostMargin: updates.amountCostMargin ?? trade.amountCostMargin,
    typeOfTrade: updates.typeOfTrade ?? trade.typeOfTrade,
    entryPrice: updates.entryPrice ?? trade.entryPrice,
    exitPrice: updates.exitPrice ?? trade.exitPrice,
    leverage: updates.leverage ?? trade.leverage,
    startMoney: updates.startMoney ?? trade.startMoney,
    caller: updates.caller ?? trade.caller ?? '',
  };

  const positionNotional = calculatePositionNotional(merged.amountCostMargin, merged.leverage);

  const percentage = calculatePercentage(
    merged.entryPrice,
    merged.exitPrice,
    merged.typeOfTrade
  );

  const totalPNL = calculatePNL(
    merged.entryPrice,
    merged.exitPrice,
    positionNotional,
    merged.typeOfTrade
  );

  const endMoney = calculateEndMoney(merged.startMoney, totalPNL);

  return {
    ...trade,
    ...merged,
    token: merged.token.toUpperCase(),
    positionNotional,
    percentage,
    totalPNL,
    endMoney,
    updatedAt: new Date().toISOString(),
  };
}

export function formatCurrency(value: number, decimals: number = 2): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatPercentage(value: number, decimals: number = 2): string {
  const sign = value >= 0 ? '+' : '';
  return `${sign}${value.toFixed(decimals)}%`;
}

export function formatNumber(value: number, decimals: number = 2): string {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}
