import { calculationStatements, calculations } from "../calculations";
import { divisionStatements, divisions } from "../divisions";
import { countStatement, moveStatements } from "../editions/moves";
import { editionTables } from "../editions/source";
import { Seed } from "../editions/statements";
import { nameStatements } from "../institutions";
import { editionMedia } from "../media";
import { publishedMedia } from "../media/journal";
import { planMedia } from "../media/plan";
import { installMedia } from "../media/publish";
import { modelRevisions, modelStatements } from "../models";
import { ratingStatements } from "../ratings";
import { completeRevisions, verifyRevisions } from "../revisions";
import { type Options, Wrangler } from "../runtime";
import { sampleStatements } from "../samples";
import { extents, totalStatements } from "../totals";
import { readingStatements, reviews } from "../transcripts";
import { prepare } from "./archive";
import { publish, volume } from "./progress";

export async function installEditions(options: Options) {
  const started = performance.now();
  console.error("D1 · preparando as edições do acervo");
  const media = editionMedia();
  const editions = editionTables(media);
  const db = options.dry ? undefined : new Wrangler(options);
  const assets = editions.tables.find((table) => table.name === "assets");
  const planned = db && planMedia(db, media, assets?.rows ?? []);
  const guards = publishedMedia(planned?.version ?? null);
  const { file, batches } = prepare(options, statements(editions, !planned), guards);
  const bytes = batches.sizes.reduce((sum, n) => sum + n, 0);
  const elapsed = ((performance.now() - started) / 1000).toFixed(1);
  console.error(
    `D1 · ${batches.statements} instruções · ${batches.sizes.length} lotes · ${volume(bytes)} · ${elapsed} s`,
  );

  if (db && planned) {
    await installMedia(options, db, planned);
    await publish(batches, (batch) => db.importFile(batch));
  }

  const rows = Object.fromEntries(
    editions.tables.map((table) => [table.name, table.rows.length]),
  );
  console.log(JSON.stringify({ file, rows, bytes, batches: batches.sizes.length }));
}

function* statements(
  { tables, corrections, keys, samples, notices }: ReturnType<typeof editionTables>,
  withAssets: boolean,
) {
  const seed = new Seed();
  const entries = tables.flatMap((table) => {
    const records = seed.insert(table);

    return table.name === "assets" && !withAssets ? [] : records;
  });
  const revisions = seed.revisions();
  const formats = calculations();
  yield* verifyRevisions(revisions);
  yield* entries;
  yield* nameStatements();
  yield* completeRevisions(revisions);
  yield* moveStatements(corrections);
  yield* sampleStatements(samples);
  yield* ratingStatements(tables);
  yield* readingStatements(reviews(formats, notices));
  yield* calculationStatements(formats);
  yield* modelStatements(modelRevisions());
  yield* divisionStatements(divisions());
  yield* countStatement(keys);
  yield* totalStatements([...extents().values()]);
}
