import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
  Logger,
} from "@nestjs/common";
import type { Request } from "express";
import { SupabaseService } from "./supabase.service";
import { PrismaService } from "../prisma/prisma.service";

export interface AuthedUser {
  id: string;            // Tabby internal users.id
  supabaseUserId: string;
  email: string | null;
  name: string;
}

declare module "express-serve-static-core" {
  interface Request {
    user?: AuthedUser;
  }
}

/**
 * Verifies the Authorization: Bearer <jwt> header against Supabase, then
 * upserts a row in the Tabby `users` table if first sign-in.
 */
@Injectable()
export class AuthGuard implements CanActivate {
  private readonly logger = new Logger(AuthGuard.name);

  constructor(
    private readonly supabase: SupabaseService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const req = ctx.switchToHttp().getRequest<Request>();
    const auth = req.headers.authorization;
    if (!auth?.startsWith("Bearer ")) {
      throw new UnauthorizedException("Missing bearer token");
    }
    const jwt = auth.slice("Bearer ".length);
    const supaUser = await this.supabase.getUserFromJwt(jwt);
    if (!supaUser) {
      throw new UnauthorizedException("Invalid token");
    }

    // Upsert into our users table (first-sign-in flow).
    const fallbackName =
      (supaUser.user_metadata?.name as string | undefined) ??
      supaUser.email?.split("@")[0] ??
      "Friend";

    const user = await this.prisma.user.upsert({
      where: { supabaseUserId: supaUser.id },
      create: {
        supabaseUserId: supaUser.id,
        email: supaUser.email ?? null,
        phone: supaUser.phone ?? null,
        name: fallbackName,
      },
      update: { email: supaUser.email ?? null, phone: supaUser.phone ?? null },
    });

    req.user = {
      id: user.id,
      supabaseUserId: user.supabaseUserId,
      email: user.email,
      name: user.name,
    };
    return true;
  }
}
