import { Controller, Get } from "@nestjs/common";

@Controller("health")
export class HealthController {
  @Get()
  check() {
    return { status: "ok", service: "tabby-api", version: "0.1.0", time: new Date().toISOString() };
  }
}
