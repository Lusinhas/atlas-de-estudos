import { once } from "node:events";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout } from "node:timers/promises";

import { apiConfig, selectPort, startWrangler, webConfig } from "./commands.ts";
import { fixtureCommands } from "./fixtures.ts";

type Wrangler = ReturnType<typeof startWrangler>;

export async function start(options: { port?: number; seed?: boolean } = {}) {
  const state = await mkdtemp(join(tmpdir(), "atlas-http-"));
  let worker: Wrangler | undefined;

  try {
    const fixtures = fixtureCommands(state);
    await fixtures.migrate();

    if (options.seed) {
      await fixtures.populate();
      await fixtures.prepareSimulation();
    }

    const port = options.port ?? (await selectPort());
    const origin = `http://127.0.0.1:${port}`;
    worker = startWrangler(
      [
        "dev",
        "--config",
        webConfig,
        "--config",
        apiConfig,
        "--local",
        ...fixtures.persist,
        "--ip",
        "127.0.0.1",
        "--port",
        String(port),
      ],
      fixtures.logPath,
    );
    const logs = collectLogs(worker);
    await ready(worker, origin, logs);

    return { origin, logs, fixtures, stop: () => cleanup(worker, state) };
  } catch (error) {
    await cleanup(worker, state);
    throw error;
  }
}

function collectLogs(worker: Wrangler) {
  const lines: string[] = [];
  for (const stream of [worker.stdout, worker.stderr]) {
    stream.setEncoding("utf8").on("data", (text) => {
      lines.push(text);
      if (lines.length > 50) {
        lines.shift();
      }
    });
  }
  return () => lines.join("");
}

async function ready(worker: Wrangler, origin: string, logs: () => string) {
  const deadline = Date.now() + 30_000;
  while (Date.now() < deadline && !worker.killed && worker.exitCode === null) {
    const response = await fetch(`${origin}/api/health`, {
      signal: AbortSignal.timeout(1_000),
    }).catch(() => null);
    if (response?.ok) {
      await response.body?.cancel();
      return;
    }
    await response?.body?.cancel();
    await setTimeout(200);
  }
  throw new Error(`Local Worker did not become ready.\n${logs()}`);
}

async function cleanup(worker: Wrangler | undefined, state: string) {
  if (worker && worker.exitCode === null && worker.signalCode === null) {
    const exited = once(worker, "exit");
    worker.kill();
    await exited;
  }
  await rm(state, { recursive: true, force: true });
}
