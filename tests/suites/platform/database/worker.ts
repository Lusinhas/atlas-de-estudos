import { join } from "node:path";
import { convertV4MiniflareOptions, Miniflare, type V4WorkerOptions } from "miniflare";

export async function storageHost(
  state: string,
  back: Pick<
    V4WorkerOptions,
    "name" | "compatibilityDate" | "d1Databases" | "r2Buckets"
  >,
) {
  const host = new Miniflare(
    convertV4MiniflareOptions({
      host: "127.0.0.1",
      port: 0,
      resourcePersistencePath: join(state, "v3"),
      workers: [
        {
          name: back.name,
          compatibilityDate: back.compatibilityDate,
          modules: true,
          script: "export default {};",
          d1Databases: back.d1Databases,
          r2Buckets: back.r2Buckets,
        },
      ],
    }),
  );

  try {
    await host.ready;
    return host;
  } catch (error) {
    await host.dispose();
    throw error;
  }
}
