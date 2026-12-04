import { type Context, Failure, form, invalid, now } from "../../runtime";
import {
  generations,
  mediaConflict,
  register,
  storeObject,
  withGeneration,
} from "../objects";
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
  const selected = (await generations(db, [key])).get(key);

  if (!selected || selected.registered) {
    throw new Failure(409, "CONFLICT", "Já existe um arquivo com essa chave.");
  }

  await storeObject(ctx.env.R2, selected.location, raw, info.mime);
  const row = withGeneration(
    {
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
    },
    selected,
  );

  try {
    await db.batch([register(db, row), audit(ctx, user, "create", "assets", id)]);
  } catch (error) {
    mediaConflict(error);
  }

  return id;
}
