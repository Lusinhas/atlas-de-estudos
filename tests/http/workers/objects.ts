import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { convertV4MiniflareOptions, Miniflare } from "miniflare";
import { media } from "../fixtures/index.ts";

const apiConfig = new URL("../../../services/backend/wrangler.jsonc", import.meta.url);

type Config = { r2_buckets: { binding: string; bucket_name?: string }[] };

export async function seedObjects(storage: string) {
  const config = JSON.parse(await readFile(apiConfig, "utf8")) as Config;
  const binding = config.r2_buckets.find((bucket) => bucket.binding === "MEDIA");

  if (!binding?.bucket_name) {
    throw new Error("Binding R2 MEDIA não configurado para os testes.");
  }

  const body = await readFile(media);
  const runtime = new Miniflare(
    convertV4MiniflareOptions({
      script: "export default {}",
      modules: true,
      r2Buckets: { MEDIA: binding.bucket_name },
      resourcePersistencePath: join(storage, "v3"),
      telemetry: { enabled: false },
    }),
  );

  try {
    const bucket = await runtime.getR2Bucket("MEDIA");
    for (const key of ["stage/test-http.svg", "media/test-private.svg"]) {
      await bucket.put(key, body, { httpMetadata: { contentType: "image/svg+xml" } });
    }
  } finally {
    await runtime.dispose();
  }
}
