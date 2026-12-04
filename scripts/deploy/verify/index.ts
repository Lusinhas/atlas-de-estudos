import { join } from "node:path";
import { content } from "../content";
import { editionArchive } from "../editions";
import {
  type MediaPackage,
  type Options,
  type SourcePackage,
  Wrangler,
  writeReport,
} from "../runtime";
import { verifyArchive, verifyDatabase } from "./database";
import { verifyObjects } from "./storage";

export { verifyDatabase } from "./database";

export async function verify(source: SourcePackage, options: Options) {
  const startedAt = new Date().toISOString();
  const catalog = options["skip-d1"] ? null : await verifyCatalog(source, options);

  return verifyMedia(source, options, startedAt, catalog);
}

export async function verifyMedia(
  source: MediaPackage,
  options: Options,
  startedAt = new Date().toISOString(),
  catalog: Awaited<ReturnType<typeof verifyCatalog>> | null = null,
) {
  const media = options["skip-r2"] ? null : await verifyObjects(source, options);
  const issues = [...(catalog?.issues ?? []), ...(media?.issues ?? [])];
  const d1 = catalog?.report ?? null;
  const r2 = media?.report ?? null;

  writeReport(join(options.out, "deploy-report.json"), {
    startedAt,
    finishedAt: new Date().toISOString(),
    dryRun: options.dry,
    local: Boolean(options.local),
    issues,
    d1,
    r2,
  });
  console.log(
    JSON.stringify({ d1, r2, issues: issues.slice(0, 50), totalIssues: issues.length }),
  );

  if (issues.length) {
    throw new Error(`Verificação encontrou ${issues.length} divergências.`);
  }
}

async function verifyCatalog(source: SourcePackage, options: Options) {
  const { tables } = editionArchive(content(source), options.editions);
  const report = {
    tables: tables.length,
    samples: Math.min(options.sample, source.questions.length),
  };

  if (options.dry) {
    return { report, issues: await verifyArchive(tables, options.out, options.sample) };
  }

  const database = new Wrangler(options);
  const issues = verifyDatabase(tables, options.sample, (sql) => database.query(sql));

  return { report, issues };
}
