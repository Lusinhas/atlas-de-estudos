import { join } from "node:path";
import { atomic, catalog, identities } from "./archive";
import { help, options } from "./command";
import { codeVersion } from "./delivery";
import { run } from "./jobs";

async function main() {
  const config = await options(process.argv.slice(2));

  if (!config) {
    console.log(help);

    return;
  }

  const base = config.directory;
  const start = performance.now();
  const [records, version] = await Promise.all([
    catalog(config.entries, base),
    codeVersion(),
  ]);
  const queue = config.entries.entries();
  const completed: Awaited<ReturnType<typeof run>>[] = [];
  const failed: { id: string; error: string }[] = [];
  const count = Math.min(config.concurrency, config.entries.length);

  async function consume() {
    for (const [index, job] of queue) {
      try {
        const work = {
          job,
          base,
          version,
          records: identities(job, records),
        };
        const result = await run(work, count > 1);
        completed[index] = result;
        const action = result.reused ? "cache" : "extração";
        console.log(
          `${job.id} · ${result.extracted} questões · ${result.withAnswers} gabaritos · ${result.figures} figuras · ${action} em ${result.elapsedMs} ms`,
        );
      } catch (cause) {
        const error = cause instanceof Error ? cause.message : String(cause);
        failed.push({ id: job.id, error });
        console.error(`${job.id} · ${error}`);
      }
    }
  }

  await Promise.all(Array.from({ length: count }, consume));
  const report = {
    completed: completed.filter(Boolean),
    failed,
    elapsedMs: Math.round(performance.now() - start),
  };
  const snapshot = JSON.stringify(report, null, 2);
  await atomic(join(base, "batches", `${crypto.randomUUID()}.json`), snapshot);
  await atomic(join(base, "batch.json"), snapshot);

  if (failed.length) {
    process.exitCode = 1;
  }
}

if (import.meta.main) {
  main().catch((cause) => {
    console.error(cause instanceof Error ? cause.message : String(cause));
    process.exitCode = 1;
  });
}
