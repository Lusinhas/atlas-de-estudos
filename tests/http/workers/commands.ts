import { execFile, spawn } from "node:child_process";
import { createServer } from "node:net";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const repository = fileURLToPath(new URL("../../../", import.meta.url));
const wrangler = "services/frontend/node_modules/.bin/wrangler";
const runtime = "services/frontend/runtime/index.ts";
const exec = promisify(execFile);

export const apiConfig = "services/backend/wrangler.jsonc";

export async function run(args: string[], logPath: string) {
  const options = {
    ...environment(logPath),
    timeout: 20_000,
  };

  await exec(process.execPath, [wrangler, ...args], options);
}

export function startWorker(port: number, state: string, logPath: string) {
  return spawn(
    process.execPath,
    [runtime, "--port", String(port), "--persist-to", state],
    environment(logPath),
  );
}

function environment(logPath: string) {
  return {
    cwd: repository,
    env: {
      ...process.env,
      CI: "1",
      WRANGLER_SEND_METRICS: "false",
      WRANGLER_LOG_PATH: logPath,
      XDG_CONFIG_HOME: dirname(logPath),
      XDG_CACHE_HOME: dirname(logPath),
    },
  };
}

export async function selectPort(): Promise<number> {
  const server = createServer();

  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      server.close((error) => {
        if (error || !address || typeof address === "string") {
          reject(error ?? new Error("Could not allocate a loopback port."));
        } else {
          resolve(address.port);
        }
      });
    });
  });
}
