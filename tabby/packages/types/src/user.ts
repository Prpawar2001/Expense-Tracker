import { z } from "zod";

export const CurrencyCode = z
  .string()
  .length(3)
  .regex(/^[A-Z]{3}$/, "Currency must be 3-letter ISO code, e.g. USD");

export const UserSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(80),
  email: z.string().email().nullable(),
  phone: z.string().nullable(),
  defaultCurrency: CurrencyCode.default("USD"),
  locale: z.string().min(2).max(8).default("en"),
  createdAt: z.string().datetime(),
});

export const PublicUserSchema = UserSchema.pick({
  id: true,
  name: true,
  defaultCurrency: true,
});

export type User = z.infer<typeof UserSchema>;
export type PublicUser = z.infer<typeof PublicUserSchema>;
