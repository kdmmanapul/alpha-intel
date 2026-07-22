import { z } from 'zod';

export const BASIC_TRADE_STATUSES = ['WIN', 'LOSS', 'WAITING', 'BREAKEVEN'] as const;
export const BASIC_TRADE_DIRECTIONS = ['', 'LONG', 'SHORT'] as const;

export type BasicTradeStatus = (typeof BASIC_TRADE_STATUSES)[number];
export type BasicTradeDirection = (typeof BASIC_TRADE_DIRECTIONS)[number];

const rrValue = z.preprocess(
  (value) => {
    if (value === '' || value === undefined || value === null) return null;
    if (typeof value === 'number' && Number.isNaN(value)) return null;
    return value;
  },
  z
    .number({ message: 'RR must be a number' })
    .min(-1000, 'RR is too small')
    .max(1000, 'RR is too large')
    .nullable(),
);

export const basicTradeSchema = z.object({
  label: z.string().max(100, 'Label must be less than 100 characters').default(''),
  status: z.enum(BASIC_TRADE_STATUSES).default('WAITING'),
  rr: rrValue.optional(),
  notes: z.string().max(500, 'Notes must be less than 500 characters').default(''),
  direction: z.enum(BASIC_TRADE_DIRECTIONS).default(''),
  sortOrder: z.number().int().min(0).max(1_000_000).optional(),
});

export const basicTradeUpdateSchema = basicTradeSchema.partial();

export const basicJournalSettingsSchema = z.object({
  capital: z
    .number({ message: 'Capital must be a number' })
    .min(0, 'Capital cannot be negative')
    .max(1_000_000_000_000, 'Capital is too large'),
  lossPerTrade: z.string().max(120, 'Keep this under 120 characters'),
  slHitPerDay: z.string().max(120, 'Keep this under 120 characters'),
});

export type BasicTradeInput = z.infer<typeof basicTradeSchema>;
export type BasicJournalSettingsInput = z.infer<typeof basicJournalSettingsSchema>;

export interface BasicTrade {
  id: string;
  label: string;
  status: BasicTradeStatus;
  rr: number | null;
  notes: string;
  direction: BasicTradeDirection;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface BasicJournalSettings {
  capital: number;
  lossPerTrade: string;
  slHitPerDay: string;
}
