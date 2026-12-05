import { fileURLToPath } from "node:url";

import { start } from "../http/workers/runtime.ts";

async function serve() {
  const catalogPath = fileURLToPath(new URL("./data/catalog.sql", import.meta.url));
  const worker = await start({ port: 8790, seed: true, catalogPath });
  const stop = () =>
    void worker.stop().catch((error) => {
      console.error(error);
      process.exitCode = 1;
    });

  process.once("SIGINT", stop);
  process.once("SIGTERM", stop);
}

await serve();
