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
  private readonly started?: number;
  private incidentId?: string;
  private backendId?: string;

  constructor(private readonly env: Environment) {
    if (env.ATLAS_MONITORING === "1") {
      this.started = performance.now();
    }
  }

  get requestId() {
    return this.incidentId ?? this.backendId;
  }

  async forward(binding: "API" | "ASSETS", request: Request) {
    try {
      if (request.headers.has("x-request-id")) {
        const headers = new Headers(request.headers);
        headers.delete("x-request-id");
        request = new Request(request, { headers });
      }

      const response = await this.env[binding].fetch(request);

      if (response.status >= 500) {
        if (binding === "ASSETS") {
          const outgoing = new Response(response.body, response);
          outgoing.headers.set(
            "x-request-id",
            this.failure("asset_binding", response.status),
          );
          return outgoing;
        }

        this.backendId ??= response.headers.get("x-request-id") ?? undefined;
      }

      return response;
    } catch {
      const id = this.failure(binding === "API" ? "api_binding" : "asset_binding", 503);
      return unavailable(request.method, binding === "API" ? "json" : "text", id);
    }
  }

  failure(category: Failure, status: number) {
    this.incidentId ??= crypto.randomUUID();
    if (this.started !== undefined) {
      const durationMs = Math.round(performance.now() - this.started);
      console.error({ category, status, requestId: this.incidentId, durationMs });
    }

    return this.incidentId;
  }
}
