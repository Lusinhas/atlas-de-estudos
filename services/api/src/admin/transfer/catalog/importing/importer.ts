import { type Context, invalid, json, type Row } from "../../../../runtime";
import { children, mutation } from "../../../editor/persistence";
import { type Resource, schemas, table } from "../../../editor/write/schemas";
import { planObjects, register } from "../../../objects";
import { audit } from "../../../session";
import { files } from "../../archive";
import { editLessons } from "../../edits";
import { restoreVolume } from "../../volumes/restore";
import { commit } from "../batch";
import { packageHeader, readManifest } from "../format/manifest";
import { prepareAsset } from "./assets";
import { Registry, taxonomy } from "./registry";
import { relations } from "./relations";

export async function importing(ctx: Context, user: string) {
  const collection = await files(ctx.request);
  const header = packageHeader(collection);

  if (header.lessonEdits !== undefined) {
    return editLessons(ctx, user, collection, header);
  }

  if (header.volume !== undefined) {
    return restoreVolume(ctx, user, collection, header.volume);
  }

  const { source, content } = readManifest(collection, header);
  const registry = new Registry(ctx.env.DB);
  const created: Record<string, number> = {};
  const updated: Record<string, number> = {};

  await taxonomy(registry, content);

  const assets = [];

  for (const row of content.assets) {
    const asset = await prepareAsset(registry, ctx, collection, row);

    if (asset) {
      assets.push(asset);
    }
  }

  const { records, uploads } = await planObjects(ctx.env, assets);
  registry.writes.push(...records.map((record) => register(ctx.env.DB, record)));

  created.assets = assets.length;

  for (const name of ["exams", "lessons", "essays", "questions"] as const) {
    created[name] = 0;
    updated[name] = 0;

    for (const row of content[name]) {
      const counts = (await prepare(registry, name, row)) ? updated : created;

      counts[name] = (counts[name] ?? 0) + 1;
    }
  }

  registry.writes.push(audit(ctx, user, "import", "package", source));

  await commit(ctx.env, uploads, registry.writes);

  return json({
    report: { source, files: collection.size, created, updated, warnings: [] },
  });
}

async function prepare(registry: Registry, name: Resource, row: Row) {
  if (!row.sourceKey || typeof row.sourceKey !== "string") {
    invalid("Cada conteúdo precisa de uma chave de origem.");
  }

  const input = await relations(registry, name, row);
  const parsed = schemas[name].safeParse(input);

  if (!parsed.success) {
    invalid(parsed.error.issues[0]?.message);
  }

  const entry = await registry.id(table(name), "source_key", row.sourceKey);
  registry.writes.push(
    mutation(registry.db, name, entry.id, parsed.data, entry.exists),
  );

  if (name === "questions") {
    registry.writes.push(...children(registry.db, entry.id, parsed.data));
  }

  return entry.exists;
}
