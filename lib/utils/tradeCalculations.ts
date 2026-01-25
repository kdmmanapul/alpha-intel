import type { Trade, TradeFormData, TradeStatus, TradeType } from '@/lib/types/trade';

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

export function determineTradeStatus(exitPrice: number | null | undefined): TradeStatus {
  return exitPrice != null && exitPrice > 0 ? 'Closed' : 'Open';
}

export function generateTradeId(): string {
  return `trade_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

export function createTradeFromFormData(formData: TradeFormData): Trade {
  const positionNotional = calculatePositionNotional(
    formData.amountCostMargin,
    formData.leverage
  );

  const hasExitPrice = formData.exitPrice != null && formData.exitPrice > 0;
  const status = determineTradeStatus(formData.exitPrice);

  const percentage = hasExitPrice
    ? calculatePercentage(formData.entryPrice, formData.exitPrice!, formData.typeOfTrade)
    : null;

  const totalPNL = hasExitPrice
    ? calculatePNL(
        formData.entryPrice,
        formData.exitPrice!,
        positionNotional,
        formData.typeOfTrade
      )
    : null;

  const endMoney = totalPNL !== null
    ? calculateEndMoney(formData.startMoney, totalPNL)
    : null;

  const now = new Date().toISOString();

  return {
    id: generateTradeId(),
    reasonForEntry: formData.reasonForEntry,
    token: formData.token.toUpperCase(),
    timeOfTrade: formData.timeOfTrade,
    amountCostMargin: formData.amountCostMargin,
    typeOfTrade: formData.typeOfTrade,
    entryPrice: formData.entryPrice,
    exitPrice: formData.exitPrice ?? null,
    leverage: formData.leverage,
    startMoney: formData.startMoney,
    caller: formData.caller ?? '',
    percentage,
    positionNotional,
    totalPNL,
    endMoney,
    status,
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
    exitPrice: updates.exitPrice !== undefined ? updates.exitPrice : trade.exitPrice,
    leverage: updates.leverage ?? trade.leverage,
    startMoney: updates.startMoney ?? trade.startMoney,
    caller: updates.caller ?? trade.caller ?? '',
  };

  const positionNotional = calculatePositionNotional(merged.amountCostMargin, merged.leverage);
  const hasExitPrice = merged.exitPrice != null && merged.exitPrice > 0;
  const status = determineTradeStatus(merged.exitPrice);

  const percentage = hasExitPrice
    ? calculatePercentage(merged.entryPrice, merged.exitPrice!, merged.typeOfTrade)
    : null;

  const totalPNL = hasExitPrice
    ? calculatePNL(merged.entryPrice, merged.exitPrice!, positionNotional, merged.typeOfTrade)
    : null;

  const endMoney = totalPNL !== null
    ? calculateEndMoney(merged.startMoney, totalPNL)
    : null;

  return {
    ...trade,
    ...merged,
    token: merged.token.toUpperCase(),
    positionNotional,
    percentage,
    totalPNL,
    endMoney,
    status,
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
