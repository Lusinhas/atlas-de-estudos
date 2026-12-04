import { join } from "node:path";
import { z } from "zod";
import { eligibility, question } from "./eligibility";
import { records } from "./files";

const text = z.string();
const exam = z.object({ sourceKey: text, year: z.int(), institutionSlug: text });
const board = z.object({ slug: text, shortName: text });

export interface SourceQuestion {
  sourceKey: string;
  eligible: boolean;
  objective?: boolean;
  board: string;
  year: number;
  number: number;
}

export async function sourceQuestions(root: string, needed: Set<string>) {
  const result = new Map<string, SourceQuestion>();
  const boards = new Map<string, string>();
  const exams = new Map<string, { board: string; year: number }>();

  for await (const item of records(join(root, "institutions.ndjson"), board)) {
    boards.set(item.slug, item.shortName);
  }

  for await (const item of records(join(root, "exams.ndjson"), exam)) {
    const board = boards.get(item.institutionSlug);

    if (!board) {
      throw new Error(`Instituição ausente: ${item.institutionSlug}`);
    }

    exams.set(item.sourceKey, { board, year: item.year });
  }

  for await (const item of records(join(root, "questions.ndjson"), question)) {
    const keys = [item.sourceKey, ...item.aliases].filter((key) => needed.has(key));

    if (!keys.length) {
      continue;
    }

    const exam = exams.get(item.examSourceKey);

    if (!exam) {
      throw new Error(`Prova ausente: ${item.examSourceKey}`);
    }

    const status = eligibility(item);

    for (const key of keys) {
      result.set(key, {
        sourceKey: item.sourceKey,
        number: item.number,
        ...status,
        ...exam,
      });
    }
  }

  return result;
}
