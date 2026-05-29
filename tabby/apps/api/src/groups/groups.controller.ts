import { Body, Controller, Get, Param, ParseUUIDPipe, Post, UseGuards } from "@nestjs/common";
import { AuthGuard, AuthedUser } from "../auth/auth.guard";
import { CurrentUser } from "../auth/current-user.decorator";
import { GroupsService, CreateGroupDto } from "./groups.service";

@Controller("groups")
@UseGuards(AuthGuard)
export class GroupsController {
  constructor(private readonly groups: GroupsService) {}

  @Get()
  list(@CurrentUser() user: AuthedUser) {
    return this.groups.listForUser(user.id);
  }

  @Post()
  create(@CurrentUser() user: AuthedUser, @Body() dto: CreateGroupDto) {
    return this.groups.create(user.id, dto);
  }

  @Get(":id")
  get(@CurrentUser() user: AuthedUser, @Param("id", ParseUUIDPipe) id: string) {
    return this.groups.getForUser(id, user.id);
  }

  @Post(":id/members")
  addMember(
    @CurrentUser() user: AuthedUser,
    @Param("id", ParseUUIDPipe) id: string,
    @Body() body: { userId: string },
  ) {
    return this.groups.addMember(id, user.id, body.userId);
  }
}
