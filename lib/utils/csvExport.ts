import type { Trade } from '@/lib/types/trade';
import { format, parseISO } from 'date-fns';

function escapeCSVValue(value: string | number | null | undefined): string {
  if (value === null || value === undefined) {
    return '';
  }

  const stringValue = String(value);

  if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
    return `"${stringValue.replace(/"/g, '""')}"`;
  }

  return stringValue;
}

function formatDateForCSV(isoDate: string): string {
  try {
    return format(parseISO(isoDate), 'yyyy-MM-dd HH:mm:ss');
  } catch {
    return isoDate;
  }
}

export function tradesToCSV(trades: Trade[]): string {
  const headers = [
    'ID',
    'Reason For Entry',
    'Token',
    'Time of Trade',
    'Amount (Cost/Margin)',
    'Type of Trade',
    'Entry Price',
    'Exit Price',
    'Percentage',
    'Leverage',
    'Position Notional',
    'Start Money',
    'End Money',
    'Total PNL',
    'Caller',
    'Status',
    'Created At',
    'Updated At',
  ];

  const rows = trades.map((trade) => [
    escapeCSVValue(trade.id),
    escapeCSVValue(trade.reasonForEntry),
    escapeCSVValue(trade.token),
    escapeCSVValue(formatDateForCSV(trade.timeOfTrade)),
    escapeCSVValue(trade.amountCostMargin),
    escapeCSVValue(trade.typeOfTrade),
    escapeCSVValue(trade.entryPrice),
    escapeCSVValue(trade.exitPrice),
    escapeCSVValue(trade.percentage?.toFixed(2)),
    escapeCSVValue(trade.leverage),
    escapeCSVValue(trade.positionNotional),
    escapeCSVValue(trade.startMoney),
    escapeCSVValue(trade.endMoney),
    escapeCSVValue(trade.totalPNL?.toFixed(2)),
    escapeCSVValue(trade.caller),
    escapeCSVValue(trade.status),
    escapeCSVValue(formatDateForCSV(trade.createdAt)),
    escapeCSVValue(formatDateForCSV(trade.updatedAt)),
  ]);

  const headerRow = headers.map(escapeCSVValue).join(',');
  const dataRows = rows.map((row) => row.join(','));

  return [headerRow, ...dataRows].join('\n');
}

export function downloadCSV(csvContent: string, filename: string): void {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');

  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}

export function exportTradesToCSV(trades: Trade[], filename?: string): void {
  const csvContent = tradesToCSV(trades);
  const defaultFilename = `trades_export_${format(new Date(), 'yyyy-MM-dd_HH-mm-ss')}.csv`;
  downloadCSV(csvContent, filename ?? defaultFilename);
}
