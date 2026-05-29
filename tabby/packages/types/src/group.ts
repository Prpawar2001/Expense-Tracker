import { z } from "zod";
import { CurrencyCode } from "./user";

export const GroupType = z.enum(["trip", "household", "event", "other"]);
export type GroupType = z.infer<typeof GroupType>;

export const GroupSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(80),
  type: GroupType.default("trip"),
  defaultCurrency: CurrencyCode.default("USD"),
  photoUrl: z.string().url().nullable(),
  startDate: z.string().date().nullable(),
  endDate: z.string().date().nullable(),
  budgetTotal: z.number().nonnegative().nullable(),
  createdBy: z.string().uuid(),
  createdAt: z.string().datetime(),
  archivedAt: z.string().datetime().nullable(),
});

export const CreateGroupInput = z.object({
  name: z.string().min(1).max(80),
  type: GroupType.default("trip"),
  defaultCurrency: CurrencyCode.default("USD"),
  startDate: z.string().date().optional(),
  endDate: z.string().date().optional(),
  budgetTotal: z.number().nonnegative().optional(),
});

export type Group = z.infer<typeof GroupSchema>;
export type CreateGroupInput = z.infer<typeof CreateGroupInput>;
