import { type Client, confirm } from "../fixtures";
import { apply, archive, key, pause, write } from "./fixture";

export async function interruptions(client: Client) {
  const { asset } = await write(client);
  const blob = await archive(client);
  const pending = pause(client, "get");
  const first = apply(pending.route, blob, 409);
  await pending.entered;

  await client.json(`admin/assets/${asset.id}`, "DELETE");
  await apply(client, blob);
  pending.release();
  await first;

  const exists = await client.call(asset.url.slice(5), "HEAD");
  confirm(exists.ok, "Gravador atrasado não sobrescreve a geração vigente");
  await client.json(`admin/assets/${asset.id}`, "DELETE");

  const db = client.env.DB;
  const orphan = await db
    .prepare(
      "SELECT location FROM asset_generations WHERE key=? ORDER BY sequence DESC LIMIT 1",
    )
    .bind(key)
    .first<string>("location");
  confirm(orphan, "Geração sem cadastro D1");
  await client.env.R2.put(orphan, new TextEncoder().encode("%PDF-1.7\nmaterial"));
  const resumed = await write(client, key, "%PDF-1.7\narquivo corrigido");
  const restored = await client.call(resumed.asset.url.slice(5));
  confirm(
    restored.ok && (await restored.text()).includes("corrigido"),
    "Upload corrigido usa outra localização",
  );
  await client.json(`admin/assets/${resumed.asset.id}`, "DELETE");

  await db
    .prepare(`INSERT INTO assets(id,key,bucket,mime,bytes,created_at)
    VALUES(?,?,'atlas-assets','application/pdf',8,'2024-01-01T00:00:00.000Z')`)
    .bind(crypto.randomUUID(), key)
    .run();
  await client.env.R2.put(key, "%PDF-cli");
  confirm(
    (await (await client.call(asset.url.slice(5))).text()) === "%PDF-cli",
    "Envio lógico da CLI após a exclusão continua acessível",
  );
}
