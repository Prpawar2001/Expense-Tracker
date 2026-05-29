import { Module } from "@nestjs/common";
import { ExpensesController } from "./expenses.controller";
import { ExpensesService } from "./expenses.service";
import { GroupsService } from "../groups/groups.service";

@Module({
  controllers: [ExpensesController],
  providers: [ExpensesService, GroupsService],
  exports: [ExpensesService],
})
export class ExpensesModule {}
