type State = "ok" | "degraded" | "http" | "invalid" | "timeout" | "network";

export interface Sample {
  state: State;
  durationMs: number;
  http?: number;
  database?: "up" | "down";
  storage?: "configured" | "missing" | "down";
  requestId?: string;
}

export async function sample(
  origin: string,
  transfer: (url: URL, options: RequestInit) => Promise<Response> = fetch,
  signal = AbortSignal.timeout(5000),
): Promise<Sample> {
  const started = performance.now();
  const clock = () => Math.round(performance.now() - started);
  let http: number | undefined;
  try {
    const response = await transfer(new URL("/api/health", origin), {
      method: "GET",
      headers: { accept: "application/json" },
      credentials: "omit",
      cache: "no-store",
      redirect: "manual",
      signal,
    });
    http = response.status;
    const id = response.headers.get("x-request-id") ?? "";
    const requestId = /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(id)
      ? id
      : undefined;
    if (http !== 200 && http !== 503) {
      await response.body?.cancel();
      return { state: "http", http, durationMs: clock(), requestId };
    }

    const body = await response.json().catch(() => null);
    signal.throwIfAborted();
    const database = body?.services?.database;
    const storage = body?.services?.storage;
    if (
      !["up", "down"].includes(database) ||
      !["configured", "missing", "down"].includes(storage)
    ) {
      return { state: "invalid", http, durationMs: clock(), requestId };
    }

    const ready = database === "up" && storage === "configured";
    const consistent = ready
      ? http === 200 && body.status === "ok"
      : http === 503 && body.status === "degraded";
    return {
      state: consistent ? (ready ? "ok" : "degraded") : "invalid",
      http,
      database,
      storage,
      requestId,
      durationMs: clock(),
    };
  } catch {
    return { state: signal.aborted ? "timeout" : "network", http, durationMs: clock() };
  }
}
