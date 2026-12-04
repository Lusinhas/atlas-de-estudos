import { type Client, confirm } from "../fixtures";
import { mediaPackage, text } from "./packages";

export async function mediaKeys(client: Client) {
  const alias = "midia/nao-publicar.pdf";
  const upload = new FormData();
  upload.set("file", new Blob([text], { type: "application/pdf" }), "texto.pdf");
  upload.set("key", alias);

  await client.json("admin/assets", "POST", upload, 400);
  await client.json("admin/import", "POST", await mediaPackage(null, false), 400);

  for (const volume of [false, true]) {
    await client.json("admin/import", "POST", await mediaPackage(alias, volume), 400);

    const name = volume ? "restaurado.pdf" : "antigo.pdf";
    const input = await mediaPackage(`media/${name}`, volume);
    await client.json("admin/import", "POST", input);
    const read = await client.call(`acervo/midia/${name}`);

    confirm(read.ok && (await read.text()) === text, "URL pública tradicional");
  }

  const stored = await client.env.DB.prepare("SELECT id FROM assets WHERE key IN (?,?)")
    .bind(alias, "midia/conteudo.pdf")
    .first();

  confirm(!stored && !(await client.env.R2.head(alias)), "Alias ausente em D1 e R2");
}
