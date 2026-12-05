import { readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import {
  convertV4MiniflareOptions,
  Miniflare,
  type V4ModuleDefinition,
  type V4WorkerOptions,
} from "miniflare";
import { unstable_getMiniflareWorkerOptions, unstable_readConfig } from "wrangler";

const frontendConfig = new URL("../wrangler.jsonc", import.meta.url);
const backendConfig = new URL("../../backend/wrangler.jsonc", import.meta.url);

export function localWorkers(port: number, state: string): Miniflare {
  return new Miniflare(
    convertV4MiniflareOptions({
      workers: [worker(frontendConfig), worker(backendConfig, "index_bg.wasm")],
      host: "127.0.0.1",
      port,
      resourcePersistencePath: join(state, "v3"),
      telemetry: { enabled: false },
    }),
  );
}

function worker(configUrl: URL, wasm?: string): V4WorkerOptions {
  const configPath = fileURLToPath(configUrl);
  const config = unstable_readConfig({ config: configPath });
  const { main, workerOptions } = unstable_getMiniflareWorkerOptions(config);

  if (!main || !config.name) {
    throw new Error(`Worker sem nome ou entrada em ${configPath}`);
  }

  const entry = resolve(dirname(configPath), main);
  const modulesRoot = dirname(entry);
  const modules: V4ModuleDefinition[] = [{ type: "ESModule", path: entry }];
  if (wasm) {
    modules.push({ type: "CompiledWasm", path: join(modulesRoot, wasm) });
  } else {
    const assets = join(modulesRoot, "assets");
    for (const name of readdirSync(assets, { recursive: true, encoding: "utf8" })) {
      if (name.endsWith(".js")) {
        modules.push({ type: "ESModule", path: join(assets, name) });
      }
    }
  }

  delete workerOptions.modulesRules;

  return { ...workerOptions, name: config.name, modulesRoot, modules };
}
