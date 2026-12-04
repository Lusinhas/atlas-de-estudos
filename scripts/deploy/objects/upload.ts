import { join } from "node:path";
import { type Media, MediaSources } from "../media";
import { bucketName, message, type Options, writeReport } from "../runtime";
import { Transfer } from "../transfer";
import { assetChecksum, type Bucket, validateKeys } from "./assets";

export async function upload(
  source: Media,
  options: Options,
  client?: Bucket,
  additions?: Media,
) {
  const startedAt = new Date().toISOString();
  const files = new MediaSources(source, ...(additions ? [additions] : []));
  const rows = files.assets.slice(0, options.limit);
  const batch = new Transfer((asset) => files.root(asset), options.concurrency);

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
    bucket: client?.name ?? bucketName(),
    local: Boolean(options.local),
    dryRun: options.dry,
    counts: { total: rows.length },
    uploaded: batch.uploaded,
    copied: batch.copied,
    skipped: batch.skipped,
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
