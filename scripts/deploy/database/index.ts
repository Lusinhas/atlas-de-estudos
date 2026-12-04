import { join } from "node:path";
import { calculationStatements } from "../calculations";
import { content } from "../content";
import { divisionStatements } from "../divisions";
import { editionArchive } from "../editions";
import { editionMedia, MediaSources } from "../media";
import { modelStatements } from "../models";
import { deployR2 } from "../objects";
import { assetChecksum } from "../objects/assets";
import { ratingStatements } from "../ratings";
import { type Options, type SourcePackage, Wrangler, writeReport } from "../runtime";
import { totalStatements } from "../totals";
import { ReviewedSeed, readingStatements } from "../transcripts";
import { Archive } from "./archive";

export { checks } from "./guard";
export { Insert, literal, prune } from "./sql";

export async function deployD1(source: SourcePackage, options: Options) {
  const archive = generate(source, options);
  report(source, options, archive);

  if (!options.dry) {
    if (options.editions) {
      await deployR2(editionMedia(), { ...options, limit: undefined }, false);
    }

    apply(options, archive.files);
  }

  console.log(JSON.stringify({ files: archive.files.length, counts: archive.counts }));
}

function generate(source: SourcePackage, options: Options) {
  const archive = new Archive(join(options.out, "d1"), !options.local);
  const { tables, records, included, models, counts, divisions } = editionArchive(
    content(source),
    options.editions,
  );
  const seed =
    options.editions || included.size || models.size || counts.length
      ? new ReviewedSeed(
          records,
          tables,
          included.keys(),
          Boolean(options.editions),
          counts.map((item) => item.key),
          models.keys(),
        )
      : undefined;
  archive.preflight(tables);

  for (const [index, table] of tables.entries()) {
    archive.table(table, index, seed, divisions);
  }

  if (options.replace) {
    archive.reconcile(tables, divisions);
  }

  if (seed) {
    archive.sql("verify_editions", [
      ...seed.finish(),
      ...(options.editions ? ratingStatements(tables) : []),
      ...readingStatements(records),
      ...calculationStatements(included),
      ...modelStatements(models),
      ...totalStatements(counts),
    ]);
  }

  if (divisions.accepted.length) {
    archive.sql("lesson_divisions", divisionStatements(divisions.accepted));
  }

  return archive;
}

function report(source: SourcePackage, options: Options, archive: Archive) {
  const media = new MediaSources(source, ...(options.editions ? [editionMedia()] : []));
  const assetsChecksum = assetChecksum(media.assets);
  archive.finish(assetsChecksum);
  writeReport(join(archive.root, "report.json"), {
    createdAt: new Date().toISOString(),
    source: source.root,
    packageCreatedAt: source.manifest.createdAt,
    database: options.database,
    local: Boolean(options.local),
    replace: Boolean(options.replace),
    counts: archive.counts,
    files: archive.files,
    assetsChecksum,
  });
}

function apply(options: Options, files: string[]) {
  const db = new Wrangler(options);

  for (const [index, file] of files.entries()) {
    console.error(`D1 ${index + 1}/${files.length}: ${file}`);
    db.apply(file);
  }
}
