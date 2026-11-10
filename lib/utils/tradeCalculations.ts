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

export function generateTradeId(): string {
  return `trade_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

export function createTradeFromFormData(formData: TradeFormData): Trade {
  const positionNotional = calculatePositionNotional(
    formData.amountCostMargin,
    formData.leverage
  );

  const hasExit = formData.exitPrice !== null && formData.exitPrice !== undefined;

  const percentage = hasExit
    ? calculatePercentage(formData.entryPrice, formData.exitPrice as number, formData.typeOfTrade)
    : null;

  const totalPNL = hasExit
    ? calculatePNL(
        formData.entryPrice,
        formData.exitPrice as number,
        positionNotional,
        formData.typeOfTrade
      )
    : 0;

  const now = new Date().toISOString();

  return {
    id: generateTradeId(),
    reasonForEntry: formData.reasonForEntry,
    token: formData.token.toUpperCase(),
    timeOfTrade: formData.timeOfTrade,
    amountCostMargin: formData.amountCostMargin,
    typeOfTrade: formData.typeOfTrade,
    entryPrice: formData.entryPrice,
    exitPrice: hasExit ? (formData.exitPrice as number) : null,
    isOpen: !hasExit,
    leverage: formData.leverage,
    caller: formData.caller ?? '',
    percentage,
    positionNotional,
    totalPNL,
    actualPnl: null,
    tradingFee: 0,
    fundingFee: 0,
    slippageCost: 0,
    otherFees: 0,
    partialClosePnl: 0,
    positionSize: null,
    closeQuantity: null,
    createdAt: now,
    updatedAt: now,
  };
}

export function updateTradeCalculations(trade: Trade, updates: Partial<TradeFormData>): Trade {
  const merged = {
    reasonForEntry: updates.reasonForEntry ?? trade.reasonForEntry,
    token: updates.token ?? trade.token,
    timeOfTrade: updates.timeOfTrade ?? trade.timeOfTrade,
    amountCostMargin: updates.amountCostMargin ?? trade.amountCostMargin ?? 0,
    typeOfTrade: updates.typeOfTrade ?? trade.typeOfTrade,
    entryPrice: updates.entryPrice ?? trade.entryPrice ?? 0,
    exitPrice: updates.exitPrice ?? trade.exitPrice ?? 0,
    leverage: updates.leverage ?? trade.leverage,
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

  return {
    ...trade,
    ...merged,
    token: merged.token.toUpperCase(),
    positionNotional,
    percentage,
    totalPNL,
    updatedAt: new Date().toISOString(),
  };
}

export function formatCurrency(value: number | null, decimals: number = 2): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value ?? 0);
}

export function formatPercentage(value: number | null, decimals: number = 2): string {
  const v = value ?? 0;
  const sign = v >= 0 ? '+' : '';
  return `${sign}${v.toFixed(decimals)}%`;
}

export function formatNumber(value: number | null, decimals: number = 2): string {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value ?? 0);
}
