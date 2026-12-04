import { input } from "../../database/sql/value";
import { priorBodies, type Reading } from "../catalog";
import { solutionReady, solutionStatements } from "../solutions/sql";
import { changeBody } from "./body";
import { essayBody, matches, mediaPresent, metadata, questionBody } from "./compare";

export function* readingStatements(reviews: Reading[]) {
  for (const review of reviews) {
    yield* statements(review);
  }
}

function statements({ previous, ...review }: Reading) {
  const isEssay = review.kind === "essay";
  const table = isEssay ? "essay_prompts" : "questions";
  const body = isEssay ? essayBody : questionBody;
  const identity = {
    key: review.key,
    number: review.number,
    parent: review.parent,
    url: review.url,
  };
  const targetBody = review.original
    ? { original: review.original }
    : { before: review.before };
  const patch = { ...identity, ...targetBody, solution: review.solution };
  const checked = { ...patch, formatted: review.formatted };
  const prefix = input({
    ...checked,
    evidence: review.evidence,
    sourceWording: review.sourceWording,
  });
  const root = "i.v->'$.before'";
  const target = review.original ? "i.v->'$.original'" : root;
  const parent = isEssay
    ? "q.institution_id=(SELECT id FROM institutions WHERE slug=i.v->>'$.parent')"
    : "q.exam_id=(SELECT id FROM exams WHERE source_key=i.v->>'$.parent')";
  const number = isEssay ? "year" : "number";
  const guard = `q.source_key=i.v->>'$.key' AND q.source_url IS i.v->>'$.url'
    AND q.${number}=i.v->>'$.number' AND ${parent} AND ${mediaPresent(review)}`;
  const notice =
    review.sourceWording === undefined
      ? "0"
      : `${metadata}->>'$.wording'=i.v->>'$.sourceWording'`;
  const clean = `CASE WHEN ${notice} THEN json_remove(${metadata},'$.wording')
    ELSE ${metadata} END`;
  const verified = "i.v->'$.evidence'";
  const accepted = `${guard} AND ${matches(body, target)}`;
  const ready = solutionReady(review);
  const updates = solutionStatements(
    review,
    input(patch),
    accepted,
    previous?.solution,
  );
  const mark = review.solution ? "has_solution=1," : "";
  const lacking = review.solution ? " OR q.has_solution<>1" : "";

  const seal = `${prefix} UPDATE ${table} AS q SET
    ${mark}metadata=json_set(${clean},'$.transcription',${verified})
    FROM input i WHERE ${accepted} AND ${ready}
    AND (${metadata}->'$.transcription' IS NOT ${verified}${lacking} OR ${notice});`;

  const revoke = `${input(checked)} UPDATE ${table} AS q SET
    metadata=json_remove(${metadata},'$.transcription')
    FROM input i WHERE q.source_key=i.v->>'$.key'
    AND ${metadata}->>'$.transcription.status'='verified'
    AND NOT (coalesce((${accepted} AND ${ready}),0));`;

  const bodies = [];

  for (const snapshot of priorBodies(previous)) {
    const variant = {
      ...review,
      before: snapshot,
      original: review.original ?? review.before,
    };
    bodies.push(...changeBody(variant, guard, identity, true));
  }

  if (review.original) {
    bodies.push(...changeBody(review, guard, identity));
  }

  return [revoke, ...bodies, ...updates, seal];
}
