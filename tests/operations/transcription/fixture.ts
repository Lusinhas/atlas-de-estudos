import { readFileSync } from "node:fs";
import { join } from "node:path";
import { isDeepStrictEqual } from "node:util";
import type { ContentBlock, QuestionSolution } from "@atlas/core";
import type { Deployment } from "../fixtures";

interface Version {
  statement: ContentBlock[];
  context: ContentBlock[] | null;
  answer: string | null;
  choices: { position: number; letter: string; asset: null; content: ContentBlock[] }[];
}

interface Fixture {
  kind: string;
  before: Version;
  original: Version;
  solution?: { before: QuestionSolution | null };
  evidence: Record<string, unknown>;
  parent: string;
  key: string;
  url: string;
  number: number;
}

export function correctedQuestion(job: Deployment) {
  const path = join(
    import.meta.dir,
    "../../../services/api/data/transcripts/unesp.json",
  );
  const rows: Fixture[] = JSON.parse(readFileSync(path, "utf8"));
  const exam = job.archive.exams[0];
  const question = job.archive.questions[0];

  if (!exam || !question) {
    throw new Error("Faltam prova e questão no pacote de teste.");
  }

  for (const review of rows) {
    if (review.kind !== "question" || !review.original?.choices) {
      continue;
    }

    const choice = review.before.choices.find(
      (entry, i) =>
        !isDeepStrictEqual(entry.content, review.original.choices[i]?.content),
    );

    if (choice) {
      const solution = review.solution?.before ?? null;
      exam.sourceKey = review.parent;
      Object.assign(question, review.before, {
        sourceKey: review.key,
        sourceUrl: review.url,
        examSourceKey: review.parent,
        number: review.number,
        hasSolution: solution !== null,
        solution,
      });

      return { review, choice };
    }
  }

  throw new Error("Falta uma revisão que altere o conteúdo de uma alternativa.");
}
