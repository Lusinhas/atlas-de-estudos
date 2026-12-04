import { input, literal } from "../../database/sql/value";
import { digest, questionText } from "../../runtime";
import type { Reading } from "../catalog";
import { essayBody, matches, metadata, questionBody } from "./compare";
import { updateOptions } from "./options";

export function changeBody(
  review: Reading,
  guard: string,
  identity: Pick<Reading, "key" | "number" | "parent" | "url">,
  alternate = false,
) {
  const record = review.original;

  if (!record) {
    return [];
  }

  const prefix = input({
    ...identity,
    original: record,
    before: review.before,
    evidence: review.evidence,
  });
  const target = "i.v->'$.original'";
  const body = review.kind === "essay" ? essayBody : questionBody;
  const stored = matches(body, "i.v->'$.before'");
  const verified = "i.v->'$.evidence'";
  const from = `FROM input i WHERE ${guard} AND ${stored}
    AND ${metadata}->'$.transcription' IS NOT ${verified}`;

  if (review.kind === "essay") {
    return [
      `${prefix} UPDATE essay_prompts AS q SET title=${target}->>'$.title',
      theme=${target}->>'$.theme',context=${target}->'$.context',
      metadata=json_set(${metadata},'$.transcription',${verified}) ${from};`,
    ];
  }

  const origin = [review.key, record, review.evidence];
  const token = digest(alternate ? [...origin, review.before] : origin);
  const marker = literal({ status: "pending", updating: token });
  const search = questionText({
    statement: record.statement ?? [],
    context: record.context,
    choices: record.choices ?? [],
  });

  return [
    `${prefix} UPDATE questions AS q SET statement=${target}->'$.statement',
    context=CASE WHEN json_type(${target},'$.context')<>'null'
    THEN ${target}->'$.context' END,answer=${target}->>'$.answer',
    statement_text=${literal(search)},
    metadata=json_set(${metadata},'$.transcription',json(${marker}))
    ${from};`,
    ...updateOptions(review, token),
  ];
}
