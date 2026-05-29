import { z } from "zod";
import { CurrencyCode } from "./user";

/** Net balance of a single user in the group's default currency. */
export const UserBalance = z.object({
  userId: z.string().uuid(),
  name: z.string(),
  net: z.number(), // positive => owed money, negative => owes money
  currency: CurrencyCode,
});

/** A single "X owes Y $Z" line from the simplified-debts algorithm. */
export const SimplifiedDebt = z.object({
  fromUserId: z.string().uuid(),
  toUserId: z.string().uuid(),
  amount: z.number().positive(),
  currency: CurrencyCode,
});

export const GroupBalances = z.object({
  groupId: z.string().uuid(),
  currency: CurrencyCode,
  netByUser: z.array(UserBalance),
  simplified: z.array(SimplifiedDebt),
  computedAt: z.string().datetime(),
});

export type UserBalance = z.infer<typeof UserBalance>;
export type SimplifiedDebt = z.infer<typeof SimplifiedDebt>;
export type GroupBalances = z.infer<typeof GroupBalances>;
