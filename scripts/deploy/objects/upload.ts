import { join } from "node:path";
import type { Media } from "../media";
import { message, type Options, writeReport } from "../runtime";
import { Transfer } from "../transfer";
import { assetChecksum, type Bucket, validateKeys } from "./assets";

export async function upload(
  source: Media,
  options: Options,
  client: Bucket,
  uncertain: Set<string>,
) {
  const startedAt = new Date().toISOString();
  const rows = source.assets;
  const batch = new Transfer(source.root, options.concurrency, uncertain);

  try {
    validateKeys(rows);
    await batch.run(rows, client);
  } catch (error) {
    batch.errors.push(message(error));
  }

  const report = {
    startedAt,
    finishedAt: new Date().toISOString(),
    source: source.root,
    bucket: client.name,
    local: Boolean(options.local),
    dryRun: options.dry,
    counts: { total: rows.length },
    uploaded: batch.uploaded,
    copied: batch.copied,
    skipped: batch.skipped,
    existingVerified: batch.existingVerified,
    existingCheckedBySize: batch.skipped - batch.existingVerified,
    failed: batch.errors.length,
    errors: batch.errors,
    checksum: assetChecksum(rows),
  };

  writeReport(join(options.out, "r2/report.json"), report);
  console.log(JSON.stringify(report));

  if (batch.errors.length) {
    throw new Error(`Falhas na operação R2: ${batch.errors.length}.`);
  }
}
