import { instrument } from "./instrument";

export const study = {
  sourceKey: "lesson-key",
  document: JSON.stringify({
    examples: [],
    guided: null,
    unit: null,
    concept: null,
    bankExamples: [{ sourceKey: "prism", focus: "Compare os ângulos de refração." }],
    bankExamplesRevised: true,
    assessment: instrument,
    assessmentRevised: true,
    layout: {
      start: 1,
      order: [0, 1],
      before: "a".repeat(64),
      after: "a".repeat(64),
      revised: true,
    },
  }),
};

const questions = [
  ["first", "prism", "objetiva", "A"],
  ["second", "mirror", "objetiva", "C"],
  ["third", "letter", "redacao", "A"],
  ["fourth", "lamp", "objetiva", null],
  ["fifth", "lens", "objetiva", "A"],
  ["sixth", "ray", "objetiva", "A"],
] as const;
const options = [
  ["first", "A"],
  ["first", "B", "diagram"],
  ["second", "A"],
  ["second", "B"],
  ["third", "A"],
  ["third", "B"],
  ["fourth", "A"],
  ["fourth", "B"],
  ["fifth", "A"],
  ["sixth", "A"],
  ["sixth", "B", "absent-diagram"],
] as const;

export async function seedQuestions(db: D1Database) {
  const question = db.prepare(`INSERT INTO questions
    (id,source_key,exam_id,number,statement,metadata,has_solution,
    kind,answer,created_at)
    VALUES (?,?,'exam',1,'[]','{}',1,?,?,'now')`);
  const choice = db.prepare(`INSERT INTO question_choices
    (id,question_id,letter,content,asset_id) VALUES (?,?,?,?,?)`);
  const solution = db.prepare(`INSERT INTO question_solutions
    (id,question_id,steps,parts,created_at) VALUES (?,?,'[]','[]','now')`);
  const image = db.prepare(`INSERT INTO assets(id,key,bucket,mime,created_at)
    VALUES ('diagram','prism.png','media','image/png','now')`);
  const content = JSON.stringify([{ type: "paragraph", text: "Alternativa." }]);

  await db.batch([
    image,
    ...questions.map((row) => question.bind(...row)),
    ...options.map(([key, letter, asset]) =>
      choice.bind(key + letter, key, letter, asset ? "[]" : content, asset ?? null),
    ),
    solution.bind("answer-one", "first"),
    solution.bind("answer-three", "third"),
  ]);
}
