import { z } from 'zod';
import { LEVERAGE_MIN } from '@/lib/types/trade';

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
  exitPrice: z
    .number({ message: 'Exit price is required' })
    .positive('Exit price must be positive'),
  leverage: z
    .number({ message: 'Leverage is required' })
    .int('Leverage must be a whole number')
    .min(LEVERAGE_MIN, `Leverage must be at least ${LEVERAGE_MIN}`)
    .max(200, 'Leverage must not exceed 200'),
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
