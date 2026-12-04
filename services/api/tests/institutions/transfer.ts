import { z } from "zod";
import { tar, utf8 } from "../../src/admin/transfer/archive";
import { type Client, confirm } from "../fixtures";

export async function restore(client: Client) {
  const id = crypto.randomUUID();
  const add = async (slug: string, status: number) => {
    const data = await volume(id, slug);

    await client.json("admin/import", "POST", data, status);
  };

  await add("ime", 200);
  await add("ime", 200);

  for (const slug of ["ime--nova", "i".repeat(161), "IME"]) {
    await add(slug, 400);
  }

  const saved = await client.env.DB.prepare("SELECT slug FROM institutions WHERE id=?")
    .bind(id)
    .first<string>("slug");
  confirm(saved === "ime", "Restauração inválida preserva o registro existente");

  return id;
}

async function volume(id: string, slug: string) {
  const path = "content/institutions.json";
  const manifest = {
    format: "atlas-package",
    version: 1,
    files: { institutions: path },
    volume: { section: "institutions", number: 1, revision: `${"0".repeat(32)}-1` },
  };
  const row = {
    id,
    slug,
    shortName: "IME",
    name: "Instituto Militar de Engenharia",
    createdAt: "2025-01-01T00:00:00.000Z",
  };
  const entries = new Map([
    ["manifest.json", utf8.encode(JSON.stringify(manifest))],
    [path, utf8.encode(JSON.stringify([row]))],
  ]);
  const form = new FormData();
  form.set("file", await new Response(tar(entries)).blob(), "instituicoes.tar.gz");

  return form;
}

export async function filters(client: Client) {
  const values = Array.from({ length: 40 }, (_, i) => `instituto-${i}`);
  const list = z.object({ total: z.int() });

  for (const section of ["provas", "questoes", "redacoes"]) {
    const path = `${section}?instituicoes=`;
    const none = await client.read(list, `${path}${values.join(",")}`);
    confirm(none.total === 0, "Até 40 identificadores canônicos");
    await client.json(`${path}ita,ime&instituicoes=ita`, "GET", undefined, 400);
    await client.json(`${path}ime--nova`, "GET", undefined, 400);
    await client.json(`${path}${[...values, "novo"].join(",")}`, "GET", undefined, 400);
  }
}
