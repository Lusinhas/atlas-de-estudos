import { Institution, type Row, type Table } from "../../content/schema";
import { mediaLinks, type Reading } from "../catalog";
import { Solutions } from "../solutions/apply";
import { applyQuestion } from "./questions";
import { clearProof, matches, stamp } from "./snapshot";

export function applyReadings(tables: Table[], records: Reading[]) {
  const table = (name: string) =>
    tables.find((entry) => entry.name === name)?.rows ?? [];
  const exams = new Map(table("exams").map((row) => [row.id, row.source_key]));
  const boards = new Map(table("institutions").map((row) => [row.id, row.slug]));
  const prompts = new Map(table("essay_prompts").map((row) => [row.source_key, row]));
  const questions = new Map(table("questions").map((row) => [row.source_key, row]));
  const keys = new Set(table("assets").map((row) => row.key));
  const ids = new Set(table("assets").map((row) => row.id));
  const solutions = new Solutions(table("question_solutions"));
  const options = new Map<unknown, Row[]>();

  for (const row of table("question_choices")) {
    const group = options.get(row.question_id) ?? [];
    group.push(row);
    options.set(row.question_id, group);
  }

  for (const review of records) {
    const row = (review.kind === "essay" ? prompts : questions).get(review.key);

    if (!row) {
      continue;
    }

    clearProof(row);
    const links = mediaLinks(review);

    if (
      ![...links.keys].every((key) => keys.has(key)) ||
      ![...links.ids].every((id) => ids.has(id))
    ) {
      continue;
    }

    if (review.kind === "essay") {
      applyEssay(prompts.get(review.key), review, boards);
      continue;
    }

    const question = questions.get(review.key);

    if (
      question &&
      exams.get(question.exam_id) === review.parent &&
      question.number === review.number &&
      question.source_url === review.url
    ) {
      applyQuestion(question, options.get(question.id) ?? [], review, solutions);
    }
  }
}

function applyEssay(
  row: Row | undefined,
  review: Reading,
  boards: Map<unknown, unknown>,
) {
  const id = row?.institution_id;
  const board = id instanceof Institution ? id.slug : boards.get(id);

  if (
    !row ||
    row.year !== review.number ||
    row.source_url !== review.url ||
    board !== review.parent
  ) {
    return;
  }

  const { title, theme, context } = row;

  if (matches({ title, theme, context }, review)) {
    Object.assign(row, review.original ?? review.before);
    stamp(row, review);
  }
}
