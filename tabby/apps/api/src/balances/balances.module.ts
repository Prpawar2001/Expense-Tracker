import { Module } from "@nestjs/common";
import { BalancesController } from "./balances.controller";
import { BalancesService } from "./balances.service";
import { GroupsService } from "../groups/groups.service";

@Module({
  controllers: [BalancesController],
  providers: [BalancesService, GroupsService],
  exports: [BalancesService],
})
export class BalancesModule {}
