import { existsSync, readFileSync } from "node:fs";
import {
  exam,
  institution,
  prompt,
  question,
  repertoire,
  subject,
} from "../../../packages/database/src/source/contracts";
import { answers, assets, directory, exams, questions } from "../content/catalog";
import { type Bank, References } from "../content/schema";
import { prompts, repertoires } from "../content/study";
import type { Media } from "../media";
import { samples } from "../samples";
import { sourceNotices } from "../wording/source";
import { moves } from "./moves";
import { validate } from "./validation";

export function readEditions() {
  const root = new URL("../../../services/api/data/", import.meta.url);
  const data = JSON.parse(readFileSync(new URL("booklets.json", root), "utf8"));
  const bank: Bank = {
    manifest: { createdAt: data.createdAt },
    institutions: institution.array().parse(data.institutions),
    subjects: subject.array().parse(data.subjects),
    exams: [],
    questions: [],
  };
  const ids = new Set<string>();
  const keys = new Set<string>();

  for (const name of data.files) {
    if (typeof name !== "string" || !/^[a-z0-9-]+\.json$/.test(name) || ids.has(name)) {
      throw new Error(`Nome de caderno inválido ou duplicado: ${name}`);
    }

    ids.add(name);
    const file = new URL("booklets/" + name, root);
    const record = JSON.parse(readFileSync(file, "utf8"));
    const edition = exam.parse(record.exam);
    const entries = question.array().min(1).parse(record.questions);

    validate(name, edition, entries, keys);

    bank.exams.push(edition);
    bank.questions.push(...entries);
  }

  const proposals = prompt.array().parse(data.essays ?? []);

  for (const field of ["sourceKey", "slug"] as const) {
    if (new Set(proposals.map((item) => item[field])).size !== proposals.length) {
      throw new Error(`Proposta repetida no lote de vestibulares: ${field}.`);
    }
  }

  const file = new URL("repertoires.json", root);
  const references = existsSync(file)
    ? repertoire.array().parse(JSON.parse(readFileSync(file, "utf8")))
    : [];

  return { bank, proposals, references, corrections: moves(data.moves) };
}

export function editionTables(media: Media) {
  const { bank, proposals, references, corrections } = readEditions();
  const refs = new References(bank);

  const tables = [
    ...directory(bank, refs),
    exams(bank, refs),
    assets({ manifest: bank.manifest, assets: media.assets }),
    questions(bank, refs),
    ...answers(bank),
    repertoires({ manifest: bank.manifest, repertoires: references }),
    ...(proposals.length ? [prompts({ ...bank, prompts: proposals }, refs)] : []),
  ];

  const keys = [
    ...bank.exams.map((item) => item.sourceKey),
    ...corrections.map((item) => item.from),
  ];

  return {
    tables,
    corrections,
    keys,
    samples: samples(bank.exams),
    notices: sourceNotices(bank.questions),
  };
}
