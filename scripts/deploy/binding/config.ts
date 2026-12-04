import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

interface Target {
  binding: string;
  bucket_name?: string;
  preview_bucket_name?: string;
  jurisdiction?: string;
}

export interface WorkerConfig {
  name?: string;
  account_id?: string;
  compatibility_date: string;
  r2_buckets?: Target[];
}

export function target(config: WorkerConfig, local: boolean) {
  const r2 = config.r2_buckets?.find((entry) => entry.binding === "R2");
  const name = local ? (r2?.preview_bucket_name ?? r2?.bucket_name) : r2?.bucket_name;

  if (!name) {
    throw new Error("Configure o binding R2 com o nome do bucket do acervo.");
  }

  return { name, jurisdiction: r2?.jurisdiction };
}

export function remoteConfig(config: WorkerConfig, bucket: ReturnType<typeof target>) {
  const directory = mkdtempSync(join(tmpdir(), "atlas-r2-"));
  const path = join(directory, "wrangler.json");
  const cleanup = () => rmSync(directory, { recursive: true, force: true });
  const binding = {
    binding: "R2",
    bucket_name: bucket.name,
    jurisdiction: bucket.jurisdiction,
    remote: true,
  };

  try {
    const options = {
      name: config.name || "atlas-r2-transfer",
      account_id: config.account_id,
      compatibility_date: config.compatibility_date,
      r2_buckets: [binding],
      secrets: { required: [] },
    };
    writeFileSync(path, JSON.stringify(options), { mode: 0o600 });

    return { path, cleanup };
  } catch (error) {
    cleanup();
    throw error;
  }
}
