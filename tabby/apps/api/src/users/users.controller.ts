import { Body, Controller, Get, Patch, UseGuards } from "@nestjs/common";
import { AuthGuard, AuthedUser } from "../auth/auth.guard";
import { CurrentUser } from "../auth/current-user.decorator";
import { UsersService } from "./users.service";

class UpdateProfileDto {
  name?: string;
  defaultCurrency?: string;
  locale?: string;
}

@Controller("me")
@UseGuards(AuthGuard)
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get()
  async me(@CurrentUser() user: AuthedUser) {
    return this.users.findById(user.id);
  }

  @Patch()
  async update(@CurrentUser() user: AuthedUser, @Body() dto: UpdateProfileDto) {
    return this.users.updateProfile(user.id, dto);
  }
}
