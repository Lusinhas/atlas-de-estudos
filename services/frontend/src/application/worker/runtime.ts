import { unavailable } from "./response";

interface Binding {
  fetch(request: Request): Promise<Response>;
}

export interface Environment {
  API: Binding;
  ASSETS: Binding;
  ATLAS_MONITORING?: string;
}

type Failure = "api_binding" | "asset_binding" | "ssr_data" | "ssr_render";

export class WorkerRuntime {
  constructor(private readonly env: Environment) {}

  async forward(binding: "API" | "ASSETS", request: Request) {
    try {
      const response = await this.env[binding].fetch(request);

      if (binding === "ASSETS" && response.status >= 500) {
        this.failure("asset_binding", response.status);
      }

      return response;
    } catch {
      this.failure(binding === "API" ? "api_binding" : "asset_binding", 503);

      return unavailable(request.method, binding === "API" ? "json" : "text");
    }
  }

  failure(category: Failure, status: number) {
    if (this.env.ATLAS_MONITORING === "1") {
      console.error({ category, status });
    }
  }
}
