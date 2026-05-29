import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import type { AuthedUser } from "./auth.guard";

/**
 * Inject the authenticated Tabby user into controller handlers.
 * Usage: `@CurrentUser() user: AuthedUser`
 */
export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthedUser => {
    const req = ctx.switchToHttp().getRequest();
    return req.user;
  },
);
