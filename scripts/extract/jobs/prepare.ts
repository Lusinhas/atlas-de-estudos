import { join } from "node:path";
import { answers } from "../answers";
import { type Identity, pages } from "../archive";
import type { Job } from "../command";
import { storeResults } from "../delivery";
import { illustrations } from "../graphics";
import { reading } from "../layout";
import { type Art, candidate } from "../output";
import { pictures } from "../pdf";
import { CropCache, cropPictures } from "../pdf/cache";
import { questions } from "../questions";
import { applyRegions } from "../regions";
import { audit, select } from "./select";

export async function prepare(
  job: Job,
  base: string,
  output: string,
  hashes: string[],
  version: string,
  records: Identity[],
) {
  const [paperHash, keyHash] = hashes;

  if (!paperHash) {
    throw new Error("Prova sem impressão digital.");
  }

  const paper = await pages(base, job.pdf, paperHash, version, job.ocr);
  const key =
    job.key && keyHash
      ? keyHash === paperHash && !job.ocr
        ? paper
        : await pages(base, job.key, keyHash, version, job.ocr, true)
      : [];
  const selectedPages = paper.filter((p) => !job.pages || job.pages.includes(p.number));
  const all = questions(reading(selectedPages, job.columns), {
    kind: job.kind,
    expected: job.section ? undefined : job.expected,
  });
  const chosen = select(all, job);
  const rowIds = new Set(chosen.map((q) => q.label));
  const printed =
    key.length && job.kind !== "written"
      ? answers(
          key.filter((p) => !job.keyPages || job.keyPages.includes(p.number)),
          job,
        )
      : { items: new Map<number, string>(), issues: [] as string[] };
  const automatic = illustrations(selectedPages, all);
  const regions = applyRegions(automatic, job.figures, paperHash, selectedPages, all);
  const images: Art[] = regions.map((r) => ({
    ...r,
    owners: r.owners.filter((id) => rowIds.has(id.slice(0, id.lastIndexOf("/")))),
  }));
  const allocated = images.filter((r) => r.owners.length);
  const { pictures: resources, reused } = await cropPictures(
    new CropCache(base, paperHash, version),
    allocated,
    join(output, "media"),
    (selected, directory) => pictures(job.pdf, selected, directory),
  );

  for (const [i, entry] of allocated.entries()) {
    entry.image = resources[i];
  }

  const extracted = chosen.map((q) => ({
    ...candidate(q, images, records, printed.items.get(q.number), job.kind),
    suggestedSourceKey: `${job.id}--${q.label}`,
  }));

  if (job.key && job.kind !== "written") {
    for (const item of extracted) {
      if ((item.choices.length || job.kind === "sum") && !item.officialAnswer) {
        item.issues.push("Gabarito não identificado para este número.");
      }
    }
  }

  const files = await storeResults(output, extracted, chosen, images, paper);
  const { issues, missing } = audit(job, chosen, selectedPages, [...printed.issues]);

  return {
    files,
    extracted,
    issues,
    missing,
    allocated: resources.length,
    reused,
    unassigned: images.filter((r) => !r.owners.length).length,
    keyIssues: printed.issues,
    pages: paper.length,
  };
}
