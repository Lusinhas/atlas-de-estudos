import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

import { localWorkers } from "./workers.ts";

const defaultState = fileURLToPath(new URL("../../../.atlas/local", import.meta.url));

async function main() {
  const { values } = parseArgs({
    options: {
      port: { type: "string", default: "8787" },
      "persist-to": { type: "string", default: defaultState },
    },
  });
  const port = Number(values.port);
  const state = values["persist-to"];

  if (!/^\d+$/.test(values.port) || !Number.isInteger(port) || port > 65535) {
    throw new Error("Informe uma porta de 0 a 65535.");
  }
  if (!state.trim()) {
    throw new Error("Informe um diretório para a persistência local.");
  }

  const workers = localWorkers(port, resolve(state));
  const signal = new AbortController();
  const stop = () => signal.abort();
  const stopped = new Promise<void>((done) => {
    signal.signal.addEventListener("abort", () => done(), { once: true });
  });

  process.once("SIGINT", stop);
  process.once("SIGTERM", stop);

  try {
    const url = await workers.ready;
    console.log(`Ready on ${url.origin}`);
    await stopped;
  } finally {
    process.off("SIGINT", stop);
    process.off("SIGTERM", stop);
    await workers.dispose();
  }
}

await main();
