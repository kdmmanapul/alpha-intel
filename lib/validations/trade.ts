import { z } from 'zod';
import { LEVERAGE_MIN, LEVERAGE_MAX } from '@/lib/types/trade';

export const tradeSchema = z.object({
  reasonForEntry: z
    .string()
    .max(500, 'Notes must be less than 500 characters'),
  token: z
    .string()
    .min(1, 'Token is required')
    .max(20, 'Token must be less than 20 characters')
    .transform((val) => val.toUpperCase()),
  timeOfTrade: z.string().min(1, 'Time of trade is required'),
  amountCostMargin: z
    .number({ message: 'Amount is required' })
    .positive('Amount must be positive'),
  typeOfTrade: z.enum(['Long', 'Short'], {
    error: 'Trade type must be Long or Short',
  }),
  entryPrice: z
    .number({ message: 'Entry price is required' })
    .positive('Entry price must be positive'),
  // Optional: a trade without an exit price is logged as an open position.
  // Empty inputs are normalized to null by the form's setValueAs.
  exitPrice: z
    .number({ message: 'Exit price must be a number' })
    .positive('Exit price must be positive')
    .nullable()
    .optional(),
  leverage: z
    .number({ message: 'Leverage is required' })
    .int('Leverage must be a whole number')
    .min(LEVERAGE_MIN, `Leverage must be at least ${LEVERAGE_MIN}`)
    .max(LEVERAGE_MAX, `Leverage must not exceed ${LEVERAGE_MAX}`),
  caller: z
    .string()
    .max(100, 'Caller must be less than 100 characters'),
});

export type TradeFormInput = z.infer<typeof tradeSchema>;
export const tradeUpdateSchema = tradeSchema.partial();

export const tradeFilterSchema = z.object({
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
  token: z.string().optional(),
  typeOfTrade: z.enum(['Long', 'Short', 'All']).optional(),
  reasonForEntry: z.string().optional(),
  minLeverage: z.number().optional(),
  maxLeverage: z.number().optional(),
});

export type TradeFilterInput = z.infer<typeof tradeFilterSchema>;
