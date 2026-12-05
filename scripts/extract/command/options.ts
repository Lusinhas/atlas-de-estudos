import { basename, dirname, extname, resolve } from "node:path";
import { parseArgs } from "node:util";
import { z } from "zod";
import { online } from "../archive/source";
import { numbers } from "./numbers";

import { job } from "./schema";

const mandatory = { type: "string" } as const;
const flags = {
  pdf: mandatory,
  key: mandatory,
  id: mandatory,
  version: mandatory,
  expected: mandatory,
  batch: mandatory,
  kind: mandatory,
  columns: mandatory,
  skip: mandatory,
  only: mandatory,
  pages: mandatory,
  keyPages: mandatory,
  catalog: mandatory,
  section: mandatory,
  sourceUrl: mandatory,
  answerUrl: mandatory,
  ocr: mandatory,
  out: mandatory,
  jobs: mandatory,
  help: { type: "boolean", short: "h" },
} as const;

export async function options(args: string[]) {
  const { values } = parseArgs({ args, options: flags });

  if (values.help) {
    return;
  }

  const { batch, out, jobs: limit, help, catalog, ...single } = values;
  const concurrency = z.coerce
    .number()
    .int()
    .positive()
    .parse(limit ?? 2);
  const base = batch ? dirname(resolve(batch)) : process.cwd();
  const entries = batch
    ? z
        .array(job)
        .min(1)
        .parse(await Bun.file(batch).json())
    : [job.parse({ ...single, ...defaults(single.pdf, single) })];

  if (batch && Object.keys(single).length) {
    throw new Error("Use os campos de cada prova no manifesto do lote.");
  }

  if (new Set(entries.map(({ id }) => id)).size !== entries.length) {
    throw new Error("Cada prova do lote precisa de um id distinto.");
  }

  return {
    directory: resolve(out || "dist/extracao"),
    concurrency,
    entries: entries.map((entry) => ({
      ...entry,
      pdf: online(entry.pdf) ? entry.pdf : resolve(base, entry.pdf),
      key: entry.key && (online(entry.key) ? entry.key : resolve(base, entry.key)),
      catalog: entry.catalog
        ? resolve(base, entry.catalog)
        : catalog && resolve(catalog),
    })),
  };
}

function defaults(pdf: string | undefined, fields: Record<string, unknown>) {
  if (!pdf) {
    throw new Error("Informe --pdf arquivo.pdf ou --batch lote.json.");
  }

  return {
    id: fields.id ?? basename(pdf, extname(pdf)).replace(/[^a-zA-Z0-9_-]/g, "-"),
    expected: fields.expected === undefined ? undefined : Number(fields.expected),
    skip: numbers(typeof fields.skip === "string" ? fields.skip : undefined) ?? [],
    only: numbers(typeof fields.only === "string" ? fields.only : undefined),
    pages: numbers(typeof fields.pages === "string" ? fields.pages : undefined),
    keyPages: numbers(
      typeof fields.keyPages === "string" ? fields.keyPages : undefined,
    ),
  };
}
