import { z } from "zod";

export const MembershipRole = z.enum(["owner", "member", "viewer"]);
export type MembershipRole = z.infer<typeof MembershipRole>;

export const MembershipSchema = z.object({
  groupId: z.string().uuid(),
  userId: z.string().uuid(),
  role: MembershipRole.default("member"),
  joinedAt: z.string().datetime(),
});

export type Membership = z.infer<typeof MembershipSchema>;
