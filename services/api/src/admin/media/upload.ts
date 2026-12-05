import { type Context, form, invalid, now } from "../../runtime";
import { mediaConflict, planObjects, publishObjects, register } from "../objects";
import { audit } from "../session";
import { inspect } from "./inspect";
import { catalogKey } from "./keys";

export async function upload(ctx: Context, user: string) {
  const data = await form(ctx.request, 20 * 1024 * 1024);
  const file = data.get("file");

  if (!file || typeof file === "string") {
    invalid("Selecione um arquivo.");
  }

  const raw = new Uint8Array(await file.arrayBuffer());
  const info = inspect(raw);
  const id = crypto.randomUUID();
  const key = catalogKey(data.get("key") || `media/${id}.${info.ext}`);
  const suffix = key.split(".").at(-1)?.toLowerCase();

  if (suffix !== info.ext && !(suffix === "jpeg" && info.ext === "jpg")) {
    invalid("A extensão deve corresponder ao formato do arquivo.");
  }

  const db = ctx.env.DB;
  const record = {
    id,
    key,
    mime: info.mime,
    bytes: raw.byteLength,
    bucket: ctx.env.R2_BUCKET ?? "atlas-assets",
    alt: String(data.get("alt") ?? ""),
    caption: data.get("caption"),
    credit: data.get("credit"),
    width: info.width ?? null,
    height: info.height ?? null,
    createdAt: now(),
  };
  const { records, uploads } = await planObjects(ctx.env, [
    { record, key, bytes: raw, mime: info.mime },
  ]);

  try {
    const writes = records.map((row) => register(db, row));
    await publishObjects(ctx.env, uploads, [
      ...writes,
      audit(ctx, user, "create", "assets", id),
    ]);
  } catch (error) {
    mediaConflict(error);
  }

  return id;
}
