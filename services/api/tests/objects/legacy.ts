import { type Client, confirm } from "../fixtures";
import { writeLegacy } from "./fixture";

export async function legacyObject(client: Client) {
  const key = "arquivos/legado.pdf";
  await writeLegacy(client, key);
  const db = client.env.DB;

  await db.prepare("ALTER TABLE assets RENAME COLUMN object_key TO physical").run();

  const path = `acervo/${key}`;
  const head = await client.call(path, "HEAD");
  const body = await client.call(path);

  confirm(head.status === 200 && (await head.text()) === "", "Metadados legados");
  confirm(
    body.status === 200 && (await body.text()).startsWith("%PDF"),
    "Mídia legada",
  );
  confirm((await client.call("acervo/arquivos/ausente.pdf")).status === 404, "Ausente");

  await db.prepare("ALTER TABLE assets RENAME COLUMN mime TO obsolete").run();

  confirm(
    (await client.call(path)).status === 500,
    "Falha de schema permanece visível",
  );
}
