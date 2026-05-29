import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { GroupsService } from "../groups/groups.service";

export interface UserBalance {
  userId: string;
  name: string;
  net: number; // positive = owed, negative = owes
  currency: string;
}

export interface SimplifiedDebt {
  fromUserId: string;
  toUserId: string;
  amount: number;
  currency: string;
}

@Injectable()
export class BalancesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly groups: GroupsService,
  ) {}

  async forGroup(userId: string, groupId: string) {
    await this.groups.assertMembership(groupId, userId);

    const group = await this.prisma.group.findUniqueOrThrow({
      where: { id: groupId },
      include: {
        memberships: { include: { user: { select: { id: true, name: true } } } },
        expenses: {
          where: { deletedAt: null },
          include: { payers: true, splits: true },
        },
        settlements: true,
      },
    });

    // Tally net balance per user in the group's default currency.
    // NOTE: v0.1 treats all expenses as being in the group's default currency.
    // Multi-currency conversion lands in v0.3.
    const net = new Map<string, number>();
    for (const m of group.memberships) net.set(m.userId, 0);

    for (const exp of group.expenses) {
      for (const p of exp.payers) {
        net.set(p.userId, (net.get(p.userId) ?? 0) + Number(p.amount));
      }
      for (const s of exp.splits) {
        net.set(s.userId, (net.get(s.userId) ?? 0) - Number(s.share));
      }
    }
    for (const s of group.settlements) {
      net.set(s.fromUserId, (net.get(s.fromUserId) ?? 0) + Number(s.amount));
      net.set(s.toUserId, (net.get(s.toUserId) ?? 0) - Number(s.amount));
    }

    const nameById = new Map(group.memberships.map((m) => [m.userId, m.user.name]));
    const netByUser: UserBalance[] = Array.from(net.entries()).map(([uid, n]) => ({
      userId: uid,
      name: nameById.get(uid) ?? "Unknown",
      net: round2(n),
      currency: group.defaultCurrency,
    }));

    const simplified = simplifyDebts(netByUser, group.defaultCurrency);

    return {
      groupId,
      currency: group.defaultCurrency,
      netByUser,
      simplified,
      computedAt: new Date().toISOString(),
    };
  }
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/**
 * Greedy min-cash-flow algorithm.
 * Pair the biggest creditor with the biggest debtor, settle as much as possible,
 * repeat until all balances are zero (within 1¢).
 */
export function simplifyDebts(net: UserBalance[], currency: string): SimplifiedDebt[] {
  const debts: SimplifiedDebt[] = [];
  const balances = net.map((b) => ({ ...b }));
  const TOL = 0.01;

  while (true) {
    const creditor = balances.reduce(
      (best, b) => (b.net > best.net ? b : best),
      balances[0],
    );
    const debtor = balances.reduce(
      (worst, b) => (b.net < worst.net ? b : worst),
      balances[0],
    );
    if (creditor.net < TOL || debtor.net > -TOL) break;

    const amount = round2(Math.min(creditor.net, -debtor.net));
    if (amount < TOL) break;

    debts.push({
      fromUserId: debtor.userId,
      toUserId: creditor.userId,
      amount,
      currency,
    });

    creditor.net = round2(creditor.net - amount);
    debtor.net = round2(debtor.net + amount);
  }

  return debts;
}
