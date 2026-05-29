import { Controller, Get, Param, ParseUUIDPipe, UseGuards } from "@nestjs/common";
import { AuthGuard, AuthedUser } from "../auth/auth.guard";
import { CurrentUser } from "../auth/current-user.decorator";
import { BalancesService } from "./balances.service";

@Controller("groups/:groupId/balances")
@UseGuards(AuthGuard)
export class BalancesController {
  constructor(private readonly balances: BalancesService) {}

  @Get()
  get(@CurrentUser() user: AuthedUser, @Param("groupId", ParseUUIDPipe) groupId: string) {
    return this.balances.forGroup(user.id, groupId);
  }
}
