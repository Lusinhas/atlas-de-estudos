import { digest, Failure, rows } from "../../../../runtime";
import { revision } from "../../volumes/planning/revision";
import { changedExamples } from "../examples/match";
import type { LessonEdit } from "../format";
import { blockReferences } from "./blocks";
import { newOpening } from "./opening";
import { textChange } from "./text";

interface Stored {
  key: string;
  content: string;
  search: string;
  layout: string | null;
  bank: string | null;
  study: string | null;
}

export type Change = NonNullable<Awaited<ReturnType<typeof change>>>;

export async function changes(
  db: D1Database,
  edits: LessonEdit[],
  bases?: ReadonlyMap<string, readonly string[]>,
) {
  const cursor = await revision(db);
  const updates: Change[] = [];

  for (let start = 0; start < edits.length; start += 48) {
    const group = edits.slice(start, start + 48);
    const selected = await rows<Stored>(
      db,
      `SELECT l.source_key AS key,l.content,
      l.search_text AS search,s.source_key AS study,
      json_extract(s.document,'$.bankExamples') AS bank,
      json_extract(s.document,'$.layout') AS layout
      FROM lessons l LEFT JOIN lesson_studies s ON s.source_key=l.source_key
      WHERE l.source_key IN(SELECT value FROM json_each(?))`,
      JSON.stringify(group.map((edit) => edit.sourceKey)),
    );
    const current = new Map(selected.map((entry) => [entry.key, entry]));

    for (const edit of group) {
      const key = edit.sourceKey;
      const update = await change(edit, current.get(key), bases?.get(key));

      if (update) {
        updates.push(update);
      }
    }
  }

  return { cursor, updates };
}

async function change(edit: LessonEdit, row?: Stored, bases?: readonly string[]) {
  if (!row) {
    conflict(edit.sourceKey);
  }

  const previous: unknown[] = JSON.parse(row.content);
  const before = JSON.stringify(previous);
  const revised = before !== JSON.stringify(edit.content);

  if (revised) {
    const hash = await digest(before);

    if (hash !== edit.before && hash !== edit.previous && !bases?.includes(hash)) {
      conflict(edit.sourceKey);
    }
  }

  const layout = await newOpening(edit, previous, row.layout);
  const bankExamples = await changedExamples(
    edit.bankExamples,
    row.bank,
    edit.sourceKey,
    row.study,
  );

  if (!revised && !bankExamples) {
    return;
  }

  return {
    key: edit.sourceKey,
    blocks: revised ? blockReferences(previous, edit.content) : undefined,
    text: revised ? textChange(row.search ?? "", edit.search) : undefined,
    layout: revised ? layout : undefined,
    bankExamples,
  };
}

function conflict(key: string): never {
  throw new Failure(
    409,
    "LESSON_CONFLICT",
    `A aula está ausente ou foi alterada desde a revisão: ${key}.`,
  );
}
