import { join } from "node:path";

import { convertV4MiniflareOptions, Miniflare } from "miniflare";

import { studentPolicyBindings, worker } from "../workers";
import { location } from "./config";
import { localKey } from "./key";

export async function startLocal(site = location()) {
  const options = await localOptions(site);
  const server = new Miniflare(convertV4MiniflareOptions(options));
  try {
    await server.ready;
    return server;
  } catch (error) {
    await server.dispose();
    throw error;
  }
}

export async function localOptions({ state, port } = location()) {
  const [front, back] = await Promise.all([worker("frontend"), worker("backend")]);
  const files = front.value.assets;
  const database = back.value.d1_databases?.[0];
  const bucket = back.value.r2_buckets?.[0];

  if (!files || !database || !bucket) {
    throw new Error("Confira os bindings dos Workers em wrangler.jsonc.");
  }

  front.options.serviceBindings = { API: back.value.name };
  front.options.assets = {
    directory: join(front.folder, files.directory),
    binding: files.binding,
    run_worker_first: true,
    routerConfig: { has_user_worker: true, invoke_user_worker_ahead_of_assets: true },
    assetConfig: { html_handling: files.html_handling ?? "auto-trailing-slash" },
  };
  back.options.bindings = {
    ...back.options.bindings,
    ATLAS_STUDENT_MFA_KEY: await localKey(state),
    ATLAS_NOTEBOOK_KEY: await localKey(state, "notebook.key"),
    ATLAS_STUDENT_LOCAL: "1",
    ...studentPolicyBindings(),
  };
  back.options.d1Databases = { DB: database.database_id || database.database_name };
  back.options.r2Buckets = { MEDIA: Bun.env.ATLAS_LOCAL_BUCKET || bucket.bucket_name };

  return {
    host: "127.0.0.1",
    port,
    resourcePersistencePath: join(state, "v3"),
    workers: [front.options, back.options],
  };
}
