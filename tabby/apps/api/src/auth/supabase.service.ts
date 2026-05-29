import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { createClient, SupabaseClient } from "@supabase/supabase-js";

/**
 * Thin wrapper around the Supabase JS client.
 * We mainly use it to verify JWTs and look up users.
 */
@Injectable()
export class SupabaseService {
  private readonly logger = new Logger(SupabaseService.name);
  private readonly client: SupabaseClient;

  constructor(private readonly config: ConfigService) {
    const url = this.config.get<string>("SUPABASE_URL");
    const serviceRoleKey = this.config.get<string>("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !serviceRoleKey) {
      this.logger.warn(
        "SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY not set — auth will fall back to dev mode",
      );
    }
    this.client = createClient(url ?? "http://localhost", serviceRoleKey ?? "dev-key", {
      auth: { autoRefreshToken: false, persistSession: false },
    });
  }

  /** Verifies a JWT issued by Supabase and returns the underlying user. */
  async getUserFromJwt(jwt: string) {
    if (!jwt) return null;
    try {
      const { data, error } = await this.client.auth.getUser(jwt);
      if (error) {
        this.logger.warn(`JWT verification failed: ${error.message}`);
        return null;
      }
      return data.user;
    } catch (e) {
      this.logger.error("Unexpected error verifying JWT", e as Error);
      return null;
    }
  }
}
