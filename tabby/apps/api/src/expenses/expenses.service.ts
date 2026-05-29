import { BadRequestException, Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { GroupsService } from "../groups/groups.service";

export type SplitMode = "equal" | "unequal" | "percentage" | "shares" | "itemised";

export interface CreateExpenseDto {
  amount: number;
  currency: string;
  payerBreakdown: { userId: string; amount: number }[];
  participantSplit: { userId: string; share?: number }[];
  splitMode?: SplitMode;
  category?: string;
  note?: string;
}

const CENT_TOLERANCE = 0.01; // allow 1¢ float drift

@Injectable()
export class ExpensesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly groups: GroupsService,
  ) {}

  /**
   * Compute the absolute share amount each participant owes.
   * Returns a map { userId -> share in expense currency }.
   * Total of shares must equal amount (within CENT_TOLERANCE).
   */
  static computeShares(
    amount: number,
    splitMode: SplitMode,
    participants: { userId: string; share?: number }[],
  ): { userId: string; share: number }[] {
    if (participants.length === 0) throw new BadRequestException("No participants");
    switch (splitMode) {
      case "equal": {
        const per = round2(amount / participants.length);
        // adjust last participant to absorb rounding drift
        const out = participants.map((p) => ({ userId: p.userId, share: per }));
        const drift = round2(amount - per * participants.length);
        out[out.length - 1].share = round2(out[out.length - 1].share + drift);
        return out;
      }
      case "unequal": {
        const sum = participants.reduce((s, p) => s + (p.share ?? 0), 0);
        if (Math.abs(sum - amount) > CENT_TOLERANCE) {
          throw new BadRequestException(`Unequal shares (${sum}) must sum to amount (${amount})`);
        }
        return participants.map((p) => ({ userId: p.userId, share: round2(p.share ?? 0) }));
      }
      case "percentage": {
        const sum = participants.reduce((s, p) => s + (p.share ?? 0), 0);
        if (Math.abs(sum - 100) > 0.01) {
          throw new BadRequestException(`Percentages (${sum}%) must sum to 100`);
        }
        return participants.map((p) => ({
          userId: p.userId,
          share: round2(((p.share ?? 0) / 100) * amount),
        }));
      }
      case "shares": {
        const totalShares = participants.reduce((s, p) => s + (p.share ?? 0), 0);
        if (totalShares <= 0) throw new BadRequestException("Total shares must be > 0");
        return participants.map((p) => ({
          userId: p.userId,
          share: round2(((p.share ?? 0) / totalShares) * amount),
        }));
      }
      case "itemised": {
        // For v0.1 we treat itemised like unequal — UI must send pre-computed shares
        const sum = participants.reduce((s, p) => s + (p.share ?? 0), 0);
        if (Math.abs(sum - amount) > CENT_TOLERANCE) {
          throw new BadRequestException(`Itemised shares (${sum}) must sum to amount (${amount})`);
        }
        return participants.map((p) => ({ userId: p.userId, share: round2(p.share ?? 0) }));
      }
    }
  }

  async create(userId: string, groupId: string, dto: CreateExpenseDto) {
    await this.groups.assertMembership(groupId, userId);

    if (dto.amount <= 0) throw new BadRequestException("Amount must be positive");
    const paidSum = dto.payerBreakdown.reduce((s, p) => s + p.amount, 0);
    if (Math.abs(paidSum - dto.amount) > CENT_TOLERANCE) {
      throw new BadRequestException(`Payers (${paidSum}) must sum to amount (${dto.amount})`);
    }

    const splits = ExpensesService.computeShares(
      dto.amount,
      dto.splitMode ?? "equal",
      dto.participantSplit,
    );

    return this.prisma.$transaction(async (tx) => {
      const exp = await tx.expense.create({
        data: {
          groupId,
          amount: new Prisma.Decimal(dto.amount),
          currency: dto.currency,
          splitMode: dto.splitMode ?? "equal",
          category: dto.category ?? null,
          note: dto.note ?? null,
          createdById: userId,
          payers: {
            create: dto.payerBreakdown.map((p) => ({
              userId: p.userId,
              amount: new Prisma.Decimal(p.amount),
            })),
          },
          splits: {
            create: splits.map((s) => ({
              userId: s.userId,
              share: new Prisma.Decimal(s.share),
            })),
          },
        },
        include: { payers: true, splits: true },
      });

      // append-only event log (TDD §3.2.1)
      await tx.expenseEvent.create({
        data: {
          expenseId: exp.id,
          groupId,
          type: "created",
          payload: dto as unknown as Prisma.InputJsonValue,
          actor: userId,
          clientEventId: `${exp.id}:1`,
        },
      });

      return exp;
    });
  }

  async listByGroup(userId: string, groupId: string) {
    await this.groups.assertMembership(groupId, userId);
    return this.prisma.expense.findMany({
      where: { groupId, deletedAt: null },
      orderBy: { createdAt: "desc" },
      include: { payers: true, splits: true, createdBy: { select: { id: true, name: true } } },
    });
  }
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
