import { dirname, resolve } from "node:path";
import { type MediaBinding, NativeBucket } from "@atlas/storage/catalog";
import { apiRequire } from "../runtime";
import { remoteConfig, target, type WorkerConfig } from "./config";

interface Proxy {
  env: { R2: MediaBinding };
  dispose(): Promise<void>;
}

export async function openBucket(path: string, local: boolean, persist?: string) {
  const wrangler = apiRequire()("wrangler");
  const config: WorkerConfig = wrangler.unstable_readConfig({ config: path });
  const bucket = target(config, local);
  const temporary = local ? undefined : remoteConfig(config, bucket);

  try {
    const proxy: Proxy = await wrangler.getPlatformProxy({
      configPath: temporary?.path ?? path,
      envFiles: [],
      remoteBindings: !local,
      persist: local && {
        path: resolve(persist ?? resolve(dirname(path), ".wrangler/state"), "v3"),
      },
    });

    const native = new NativeBucket(bucket.name, proxy.env.R2, "buffer");

    return Object.assign(native, {
      async close() {
        try {
          await proxy.dispose();
        } finally {
          temporary?.cleanup();
        }
      },
    });
  } catch (error) {
    temporary?.cleanup();
    throw error;
  }
}
