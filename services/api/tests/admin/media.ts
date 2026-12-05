import { type Client, confirm } from "../fixtures";
import { assetResponse, essayResponse } from "../fixtures/schemas";
import { reviewed } from "../transcriptions/mark";

export async function media(client: Client) {
  const form = new FormData();
  const pdf = new Blob(["%PDF-1.7\nmaterial"], { type: "application/pdf" });
  form.append("file", pdf, "estudo.pdf");

  const { asset } = await client.read(assetResponse, "admin/assets", "POST", form, 201);
  client.headers.set("range", "bytes=0-3");
  const read = await client.call(asset.url.slice("/api/".length));
  confirm(
    read.status === 206 &&
      new TextDecoder().decode(await read.arrayBuffer()) === "%PDF",
    "Intervalo de bytes em R2",
  );
  client.headers.delete("range");

  const { essay } = await client.read(
    essayResponse,
    "admin/essays",
    "POST",
    {
      slug: "capa",
      sourceKey: "capa",
      theme: "Cidade",
      title: "Capa",
      year: 2025,
      context: [],
      metadata: reviewed,
      coverAssetId: asset.id,
    },
    201,
  );

  await client.json(`admin/assets/${asset.id}`, "DELETE", undefined, 409);
  await client.json(`admin/essays/${essay.id}`, "DELETE");
  const db = client.env.DB;
  const study = { example: { figure: { assetKey: asset.key } } };
  await db
    .prepare("INSERT INTO lesson_studies(source_key,document) VALUES('figura',?)")
    .bind(JSON.stringify(study))
    .run();
  await client.json(`admin/assets/${asset.id}`, "DELETE", undefined, 409);
  confirm((await client.call(asset.url.slice("/api/".length))).ok, "Figura disponível");
  await db
    .prepare("UPDATE lesson_studies SET document=? WHERE source_key='figura'")
    .bind(JSON.stringify({ asset: { key: asset.id } }))
    .run();
  await client.json(`admin/assets/${asset.id}`, "DELETE", undefined, 409);
  await db.prepare("DELETE FROM lesson_studies WHERE source_key='figura'").run();
  await client.json(`admin/assets/${asset.id}`, "DELETE");
  await client.json(asset.url.slice("/api/".length), "GET", undefined, 404);
}
