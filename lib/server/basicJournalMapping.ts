export interface BasicTradeRow {
  id: string;
  user_id: string;
  label: string;
  status: "WIN" | "LOSS" | "WAITING" | "BREAKEVEN";
  rr: number | null;
  notes: string;
  direction: "" | "LONG" | "SHORT";
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export function mapBasicTradeRow(row: BasicTradeRow) {
  return {
    id: row.id,
    label: row.label,
    status: row.status,
    rr: row.rr === null ? null : Number(row.rr),
    notes: row.notes,
    direction: row.direction,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
