import { mkdir, mkdtemp, rm } from "node:fs/promises";
import { basename, join } from "node:path";
import { atomic, type Identity, online, source } from "../archive";
import type { Job } from "../command";
import { previous, revision, type Summary } from "../delivery";

export interface Work {
  job: Job;
  base: string;
  version: { reader: string; parser: string };
  records: Identity[];
}

export async function book({ job, base, version, records }: Work) {
  const start = performance.now();
  const paper = await source(job.pdf, base);
  const key = job.key && (job.key === job.pdf ? paper : await source(job.key, base));
  const hashes = [paper.sha256, key ? key.sha256 : ""];
  const local = { ...job, pdf: paper.path, key: key ? key.path : undefined };
  const origin = {
    pdf: basename(job.pdf),
    key: job.key && basename(job.key),
    sourceUrl: job.sourceUrl ?? (online(job.pdf) ? job.pdf : undefined),
    answerUrl: job.answerUrl ?? (job.key && online(job.key) ? job.key : undefined),
  };
  const id = revision({ ...job, ...origin }, [...hashes, version.parser], records);
  const path = join(base, job.id);
  const current = await previous(path, id);

  if (current) {
    await atomic(join(path, "latest.json"), JSON.stringify(current, null, 2));

    return result(current, true, start);
  }

  await mkdir(path, { recursive: true });
  const output = await mkdtemp(join(path, `run-${id}-`));

  try {
    const { prepare } = await import("./prepare");
    const parsed = await prepare(local, base, output, hashes, version.reader, records);
    const summary: Summary = {
      id: job.id,
      extracted: parsed.extracted.length,
      expected: job.expected,
      withAnswers: parsed.extracted.filter((q) => q.officialAnswer).length,
      annulled: parsed.extracted.filter((q) => q.officialAnswer === "ANULADA").length,
      figures: parsed.allocated,
      warnings:
        parsed.issues.length + parsed.extracted.filter((q) => q.issues.length).length,
      directory: basename(output),
      revision: id,
    };
    const manifest = {
      ...summary,
      status: "pending",
      ...origin,
      pdfSha256: hashes[0],
      keySha256: hashes[1] || undefined,
      version: job.version,
      pageCount: parsed.pages,
      missing: parsed.missing,
      excluded: job.skip,
      unassignedFigures: parsed.unassigned,
      issues: parsed.issues,
      files: parsed.files,
    };
    await atomic(join(output, "manifest.json"), JSON.stringify(manifest, null, 2));
    await atomic(join(path, ".runs", `${id}.json`), JSON.stringify(summary, null, 2));
    await atomic(join(path, "latest.json"), JSON.stringify(summary, null, 2));

    return result(summary, false, start, parsed.reused);
  } catch (cause) {
    await rm(output, { recursive: true, force: true });
    throw cause;
  }
}

function result(
  summary: Summary,
  reused: boolean,
  start: number,
  reusedFigures = summary.figures,
) {
  return {
    ...summary,
    reused,
    reusedFigures,
    elapsedMs: Math.round(performance.now() - start),
  };
}
