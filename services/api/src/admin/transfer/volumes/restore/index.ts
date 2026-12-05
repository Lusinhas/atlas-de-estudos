import { EditorialInputError, type EditorialSection, editorialImport } from "@atlas/db";
import { type Context, Failure, json, type Row } from "../../../../runtime";
import { audit } from "../../../session";
import type { Entries } from "../../archive";
import { primary } from "../catalog";
import { saveRows } from "./data";
import { restoreAssets } from "./media";
import { validate, volumeContents } from "./validation";

export async function restoreVolume(
  ctx: Context,
  user: string,
  files: Entries,
  info: unknown,
) {
  const { name, rows } = volumeContents(files, info);

  if (!primary(name)) {
    return report(name, files.size, await supplements(ctx, user, name, rows));
  }

  validate(name, rows);

  const staged = name === "assets" ? await restoreAssets(ctx.env, rows, files) : null;

  return report(
    name,
    files.size,
    await saveRows(ctx, user, name, staged?.records ?? rows, staged?.uploads),
  );
}

async function supplements(
  ctx: Context,
  user: string,
  name: EditorialSection,
  rows: Row[],
) {
  const log = audit(ctx, user, "import", "package", `atlas:${name}`);

  try {
    return await editorialImport(ctx.env.DB, name, rows, log);
  } catch (error) {
    if (error instanceof EditorialInputError) {
      throw new Failure(422, "IMPORT_RECORD", error.message);
    }

    throw error;
  }
}

function report(
  name: string,
  files: number,
  counts: { created: number; updated: number },
) {
  return json({
    report: {
      source: "atlas",
      files,
      created: { [name]: counts.created },
      updated: { [name]: counts.updated },
      warnings: [],
    },
  });
}
