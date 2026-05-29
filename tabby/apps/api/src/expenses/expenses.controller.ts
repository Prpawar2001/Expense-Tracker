import { Body, Controller, Get, Param, ParseUUIDPipe, Post, UseGuards } from "@nestjs/common";
import { AuthGuard, AuthedUser } from "../auth/auth.guard";
import { CurrentUser } from "../auth/current-user.decorator";
import { ExpensesService, CreateExpenseDto } from "./expenses.service";

@Controller("groups/:groupId/expenses")
@UseGuards(AuthGuard)
export class ExpensesController {
  constructor(private readonly expenses: ExpensesService) {}

  @Get()
  list(@CurrentUser() user: AuthedUser, @Param("groupId", ParseUUIDPipe) groupId: string) {
    return this.expenses.listByGroup(user.id, groupId);
  }

  @Post()
  create(
    @CurrentUser() user: AuthedUser,
    @Param("groupId", ParseUUIDPipe) groupId: string,
    @Body() dto: CreateExpenseDto,
  ) {
    return this.expenses.create(user.id, groupId, dto);
  }
}
