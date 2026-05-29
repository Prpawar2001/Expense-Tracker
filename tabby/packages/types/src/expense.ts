import { z } from "zod";
import { CurrencyCode } from "./user";

export const SplitMode = z.enum(["equal", "unequal", "percentage", "shares", "itemised"]);
export type SplitMode = z.infer<typeof SplitMode>;

/** Who paid and how much. Sum must equal expense amount. */
export const PayerEntry = z.object({
  userId: z.string().uuid(),
  amount: z.number().positive(),
});

/**
 * How an expense is split among participants.
 * For equal: share is omitted (server computes 1/N each)
 * For unequal: share is the amount the participant owes
 * For percentage: share is a percent (0..100)
 * For shares: share is a positive integer "share count"
 * For itemised: assignments live on receipt items; share here is the computed total
 */
export const ParticipantSplit = z.object({
  userId: z.string().uuid(),
  share: z.number().nonnegative().optional(),
});

export const ExpenseSchema = z.object({
  id: z.string().uuid(),
  groupId: z.string().uuid(),
  amount: z.number().positive(),
  currency: CurrencyCode,
  payerBreakdown: z.array(PayerEntry).min(1),
  participantSplit: z.array(ParticipantSplit).min(1),
  splitMode: SplitMode.default("equal"),
  category: z.string().max(40).nullable(),
  note: z.string().max(500).nullable(),
  receiptId: z.string().uuid().nullable(),
  createdBy: z.string().uuid(),
  createdAt: z.string().datetime(),
  version: z.number().int().nonnegative(),
  deletedAt: z.string().datetime().nullable(),
});

export const CreateExpenseInput = z.object({
  amount: z.number().positive(),
  currency: CurrencyCode,
  payerBreakdown: z.array(PayerEntry).min(1),
  participantSplit: z.array(ParticipantSplit).min(1),
  splitMode: SplitMode.default("equal"),
  category: z.string().max(40).optional(),
  note: z.string().max(500).optional(),
});

export type Expense = z.infer<typeof ExpenseSchema>;
export type CreateExpenseInput = z.infer<typeof CreateExpenseInput>;
export type PayerEntry = z.infer<typeof PayerEntry>;
export type ParticipantSplit = z.infer<typeof ParticipantSplit>;
