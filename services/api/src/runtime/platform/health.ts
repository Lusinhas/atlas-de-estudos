import { json } from "../http/output";

import type { Environment } from "./bindings";
import { now } from "./clock";

export async function health(env: Environment) {
  let database = "up";

  try {
    await env.DB.prepare("SELECT 1").first();
  } catch {
    database = "down";
  }

  const ok = database === "up" && !!env.R2;

  return json(
    {
      status: ok ? "ok" : "degraded",
      time: now(),
      version: "1",
      services: { database, storage: env.R2 ? "configured" : "unconfigured" },
    },
    ok ? 200 : 503,
  );
}
