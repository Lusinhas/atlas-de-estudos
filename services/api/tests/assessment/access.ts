import { type Client, confirm } from "../fixtures";
import { login } from "../fixtures/credentials";
import { items } from "./fixture";

export async function setup(client: Client, id: string) {
  const path = `admin/assessments/${id}`;
  const input = { version: null, items };

  await client.json(path, "GET", undefined, 401);
  await client.json(path, "PUT", input, 401);

  const csrf = await login(client);
  const empty = await client.json(path);

  confirm(empty.version === null && empty.items === null, "Primeira configuração");
  client.headers.delete("x-csrf-token");
  await client.json(path, "PUT", input, 403);
  client.headers.set("x-csrf-token", csrf);

  const invalid = [{ sourceKey: "inexistente" }, ...items.slice(1)];
  await client.json(path, "PUT", { ...input, items: invalid }, 400);
  const saved = await client.json(path, "PUT", input);
  confirm(saved.version && saved.lessonId === id, "Aferição publicada");

  await client.json(path, "PUT", input, 409);
}

export async function unpublished(client: Client) {
  const db = client.env.DB;
  const draft = await db
    .prepare("SELECT id FROM lessons WHERE source_key='rascunho'")
    .first<string>("id");

  confirm(draft, "Rascunho disponível");
  await db.prepare("UPDATE lessons SET source_key=NULL WHERE id=?").bind(draft).run();
  await client.json(`admin/assessments/${draft}`, "PUT", { version: null, items });
  await client.json(`afericoes/${draft}`, "GET", undefined, 404);

  await db
    .prepare("UPDATE lessons SET published_at=created_at WHERE id=?")
    .bind(draft)
    .run();
  await client.json(`afericoes/${draft}`);

  const lesson = await client.json("aulas/fisica/rascunho");
  confirm(lesson.study === null, "Aferição isolada preserva a leitura sem suplemento");

  const stored = await db
    .prepare("SELECT source_key FROM lessons WHERE id=?")
    .bind(draft)
    .first<string>("source_key");
  confirm(stored === `editorial--${draft}`, "Identidade persistente da nova aula");
}
