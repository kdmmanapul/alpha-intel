import { z } from 'zod';

export const tradeSchema = z.object({
  reasonForEntry: z
    .string()
    .min(1, 'Reason for entry is required')
    .max(500, 'Reason must be less than 500 characters'),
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
    .number()
    .positive('Exit price must be positive')
    .nullable()
    .optional(),
  leverage: z
    .number({ message: 'Leverage is required' })
    .int('Leverage must be a whole number')
    .min(1, 'Leverage must be at least 1')
    .max(200, 'Leverage cannot exceed 200'),
  startMoney: z
    .number({ message: 'Starting balance is required' })
    .positive('Starting balance must be positive'),
  caller: z
    .string()
    .max(100, 'Caller must be less than 100 characters'),
});

export type TradeFormInput = z.infer<typeof tradeSchema>;

export const tradeFilterSchema = z.object({
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
  token: z.string().optional(),
  typeOfTrade: z.enum(['Long', 'Short', 'All']).optional(),
  status: z.enum(['Open', 'Closed', 'All']).optional(),
  reasonForEntry: z.string().optional(),
  minLeverage: z.number().optional(),
  maxLeverage: z.number().optional(),
});

export type TradeFilterInput = z.infer<typeof tradeFilterSchema>;
