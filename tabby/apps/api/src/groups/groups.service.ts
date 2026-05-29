import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

export interface CreateGroupDto {
  name: string;
  type?: "trip" | "household" | "event" | "other";
  defaultCurrency?: string;
}

@Injectable()
export class GroupsService {
  constructor(private readonly prisma: PrismaService) {}

  /** List all groups the user is a member of. */
  listForUser(userId: string) {
    return this.prisma.group.findMany({
      where: { memberships: { some: { userId } }, archivedAt: null },
      orderBy: { createdAt: "desc" },
      include: {
        _count: { select: { expenses: true, memberships: true } },
      },
    });
  }

  async create(creatorId: string, dto: CreateGroupDto) {
    return this.prisma.group.create({
      data: {
        name: dto.name,
        type: dto.type ?? "trip",
        defaultCurrency: dto.defaultCurrency ?? "USD",
        createdById: creatorId,
        memberships: {
          create: { userId: creatorId, role: "owner" },
        },
      },
      include: { memberships: { include: { user: true } } },
    });
  }

  /** Fetch a group, asserting the caller is a member. */
  async getForUser(groupId: string, userId: string) {
    const group = await this.prisma.group.findUnique({
      where: { id: groupId },
      include: {
        memberships: { include: { user: true } },
      },
    });
    if (!group) throw new NotFoundException("Group not found");
    const isMember = group.memberships.some((m) => m.userId === userId);
    if (!isMember) throw new ForbiddenException("Not a member of this group");
    return group;
  }

  async assertMembership(groupId: string, userId: string) {
    const m = await this.prisma.membership.findUnique({
      where: { groupId_userId: { groupId, userId } },
    });
    if (!m) throw new ForbiddenException("Not a member of this group");
    return m;
  }

  async addMember(groupId: string, callerId: string, userIdToAdd: string) {
    const caller = await this.assertMembership(groupId, callerId);
    if (caller.role !== "owner") throw new ForbiddenException("Only owners can add members");
    return this.prisma.membership.upsert({
      where: { groupId_userId: { groupId, userId: userIdToAdd } },
      create: { groupId, userId: userIdToAdd, role: "member" },
      update: {},
    });
  }
}
