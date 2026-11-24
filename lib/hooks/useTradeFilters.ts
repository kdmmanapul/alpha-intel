// Sorting types for the trade journal. Filtering and sorting run on the server
// (see lib/server/tradeQuery.ts and GET /api/trades); the old client-side
// filter hooks were unused and applied different date boundaries, so they
// were removed.

export type SortField = 'timeOfTrade' | 'token' | 'totalPNL' | 'percentage' | 'leverage' | 'amountCostMargin';
export type SortDirection = 'asc' | 'desc';
