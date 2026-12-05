import { plainTextFromBlocks } from "@atlas/core";
import { invalid, now } from "../../../runtime";
import { type Changes, type Resource, table } from "../write/schemas";
import { fullSearch, type SearchUpdate } from "../write/search";
import { encoded, insert, snake } from "./columns";
import { identity } from "./identity";

import { reviewAfterEdit } from "./transcription";

export { insert } from "./columns";

export function mutation(
  db: D1Database,
  resource: Resource,
  id: string,
  data: Changes,
  patch: boolean,
  search?: SearchUpdate,
) {
  const { choices, solution, ...fields } = data;

  if (fields.content) {
    fields.searchText = plainTextFromBlocks(fields.content);
  }

  if (solution !== undefined) {
    fields.hasSolution = Number(!!solution);
  }

  if (resource === "questions" && fields.statement && !search) {
    fields.statementText = fullSearch(data);
  }

  if (!patch) {
    return insert(
      db,
      table(resource),
      { id, ...fields, createdAt: now() },
      choices ?? [],
    );
  }

  const pairs = Object.entries(fields);

  const key = identity(id, [fields, ...(choices ?? [])]);
  const review = reviewAfterEdit(resource, data);
  const setters = [
    `id=${key.sql}`,
    ...pairs.map(([field]) => `${snake(field)}=?`),
    ...review.sql,
    ...(search ? [search.sql] : []),
  ];
  const updates = pairs.map(([, value]) => encoded(value));

  return db
    .prepare(`UPDATE ${table(resource)} SET ${setters} WHERE id=?`)
    .bind(...key.args, ...updates, ...review.values, ...(search?.values ?? []), id);
}

export function children(db: D1Database, id: string, data: Changes) {
  const changes: D1PreparedStatement[] = [];

  if (data.choices !== undefined) {
    const choices = data.choices;

    if (new Set(choices.map((row) => row.letter)).size !== choices.length) {
      invalid("As letras das alternativas devem ser diferentes.");
    }

    changes.push(
      db.prepare("DELETE FROM question_choices WHERE question_id=?").bind(id),
    );

    for (const [index, choice] of choices.entries()) {
      changes.push(
        insert(db, "question_choices", {
          ...choice,
          id: crypto.randomUUID(),
          questionId: id,
          position: choice.position ?? index,
        }),
      );
    }
  }

  if (data.solution !== undefined) {
    changes.push(
      db.prepare("DELETE FROM question_solutions WHERE question_id=?").bind(id),
    );

    if (data.solution) {
      changes.push(
        insert(db, "question_solutions", {
          ...data.solution,
          id: crypto.randomUUID(),
          questionId: id,
          createdAt: now(),
          kind: data.solution.kind ?? "editorial",
        }),
      );
    }
  }

  return changes;
}
