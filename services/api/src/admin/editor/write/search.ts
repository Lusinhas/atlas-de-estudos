import { type ContentBlock, contentSchema } from "@atlas/core";
import { questionText } from "@atlas/db";
import { first, missing } from "../../../runtime";
import type { Changes } from "./schemas";

const choicesText = `(SELECT json_group_array(c.content ORDER BY c.position,c.letter)
  FROM question_choices c WHERE c.question_id=questions.id)`;

interface SavedContent {
  statement: string;
  context: string | null;
  choices: string;
}

export interface SearchUpdate {
  sql: string;
  values: (string | null)[];
}

export function fullSearch(data: Changes) {
  return questionText({
    statement: data.statement ?? [],
    context: data.context ?? null,
    choices: data.choices ?? [],
  });
}

export async function questionSearch(db: D1Database, id: string, data: Changes) {
  const { statement, context, choices } = data;

  if (statement === undefined && context === undefined && choices === undefined) {
    return undefined;
  }

  if (statement !== undefined && context !== undefined && choices !== undefined) {
    return undefined;
  }

  const saved = await first<SavedContent>(
    db,
    `SELECT statement,context,${choicesText} AS choices FROM questions WHERE id=?`,
    id,
  );

  if (!saved) {
    missing();
  }

  return retainedSearch(data, saved);
}

function retainedSearch(data: Changes, saved: SavedContent): SearchUpdate {
  const retained = [];

  if (data.statement === undefined) {
    retained.push({ condition: "statement IS ?", value: saved.statement });
  }

  if (data.context === undefined) {
    retained.push({ condition: "context IS ?", value: saved.context });
  }

  if (data.choices === undefined) {
    retained.push({ condition: `${choicesText} IS ?`, value: saved.choices });
  }

  const text = questionText({
    statement: data.statement ?? decode(saved.statement),
    context: data.context === undefined ? decode(saved.context) : data.context,
    choices:
      data.choices ??
      (JSON.parse(saved.choices) as string[]).map((value) => ({
        content: decode(value),
      })),
  });

  const checks = retained.map(({ condition }) => condition).join(" AND ");

  return {
    sql: `statement_text=CASE WHEN ${checks} THEN ? END`,
    values: [...retained.map(({ value }) => value), text],
  };
}

function decode(value: string | null): ContentBlock[] {
  try {
    const result = contentSchema.safeParse(JSON.parse(value ?? "[]"));

    return result.success ? result.data : [];
  } catch {
    return [];
  }
}
