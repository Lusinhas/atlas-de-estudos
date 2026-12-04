import { type Context, json, type Row } from "../../../runtime";
import type { Entries } from "../archive";
import { changes } from "./changes";
import { readEdits } from "./format";
import { commit } from "./storage";

export async function editLessons(
  ctx: Context,
  user: string,
  files: Entries,
  header: Row,
) {
  const count = files.size;
  const { edits, bases, media } = readEdits(files, header);
  const matched = await changes(ctx.env.DB, edits, bases);

  await commit(ctx, user, matched, media);

  return json({
    report: {
      source: "lesson-edits",
      files: count,
      created: { lessons: 0 },
      updated: { lessons: matched.updates.length },
      warnings: [],
    },
  });
}
