import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { FixtureBucket, type State } from "./bucket";

const directory = process.env.ATLAS_TEST_R2;

if (!directory) {
  throw new Error("Informe o diretório da fixture do R2.");
}

const wrangler = createRequire(resolve("services/api/package.json"));
const api = wrangler("wrangler");
const module = wrangler.cache[wrangler.resolve("wrangler")];

if (!module) {
  throw new Error("O Wrangler da fixture precisa estar carregado.");
}

const file = join(directory, "storage.json");

module.exports = {
  ...api,
  async getPlatformProxy(options: { configPath: string; remoteBindings: boolean }) {
    const state: State = JSON.parse(readFileSync(file, "utf8"));
    const config = api.unstable_readConfig({ config: options.configPath });

    writeFileSync(
      join(directory, "profile.json"),
      JSON.stringify({
        ...options,
        bindings: config.r2_buckets,
        bun: !!process.versions.bun,
      }),
    );

    return {
      env: { R2: new FixtureBucket(state) },
      async dispose() {
        writeFileSync(file, JSON.stringify(state));

        if (state.disposeError) {
          throw new Error(state.disposeError);
        }
      },
    };
  },
};
