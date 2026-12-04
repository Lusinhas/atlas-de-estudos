import type { Assessment } from "@atlas/db";
import { Failure, type Row } from "../../runtime";
import { questionMedia } from "../credits";
import { printedQuestion } from "../paragraphs";
import type { QuestionRow } from "./data";

type Editorial = Extract<Assessment[number], { prompt: string }>;

export function editorialItem(item: Editorial, id: string) {
  return {
    public: { id, prompt: item.prompt, choices: item.choices },
    letters: item.choices.map((_, index) => String.fromCharCode(65 + index)),
    answer: item.answer,
    explanation: item.explanation,
  };
}

export async function bankItem(db: D1Database, q: QuestionRow | undefined, id: string) {
  if (!q) {
    unavailable();
  }

  const raw = {
    context: JSON.parse(q.context ?? "null"),
    statement: JSON.parse(q.statement),
  };
  const options: Row[] = JSON.parse(q.choices);
  const printed = await printedQuestion(q.key, raw, options);
  const exam = { year: q.year, institution: JSON.parse(q.institution) };
  const { material, assets, choices } = await questionMedia(db, exam, printed);
  const clean = choices.map(({ letter, content, asset }) => ({
    letter,
    content,
    asset,
  }));
  const letters = clean.map((choice) => choice.letter);

  if (!letters.includes(q.answer) || letters.length < 2) {
    unavailable();
  }

  return {
    public: {
      id,
      questionId: q.id,
      context: material.context,
      statement: material.statement,
      assets,
      choices: clean,
    },
    letters,
    answer: q.answer,
    explanation: undefined,
  };
}

function unavailable(): never {
  throw new Failure(409, "ASSESSMENT_CHANGED", "Uma questão da aferição foi alterada.");
}
