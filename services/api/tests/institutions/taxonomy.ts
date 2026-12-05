import { tar, utf8 } from "../../src/admin/transfer/archive";
import { type Client, confirm } from "../fixtures";

const subject = { area: "natureza", name: "Ciências" };

export async function taxonomy(client: Client) {
  const subjects = [
    { ...subject, slug: "termica", parentSlug: "fisica" },
    { ...subject, slug: "fisica", parentSlug: "ciencias" },
    { ...subject, slug: "ciencias", parentSlug: null },
    { ...subject, slug: "quimica", parentSlug: "" },
    { ...subject, slug: "biologia" },
  ];

  await restore(client, subjects, 200);
  const before = await hierarchy(client);
  const root = before.find((row) => row.slug === "ciencias");
  const parent = before.find((row) => row.slug === "fisica");
  const child = before.find((row) => row.slug === "termica");

  confirm(before.length === 5 && child && parent && root, "Assuntos restaurados");
  confirm(child.parent_id === parent.id && parent.parent_id === root.id, "Ancestria");
  confirm(before.filter((row) => row.parent_id === null).length === 3, "Raízes");

  await restore(client, subjects, 200);
  confirm(
    JSON.stringify(await hierarchy(client)) === JSON.stringify(before),
    "Retomada",
  );

  await restore(
    client,
    [{ ...subject, name: "Outro", slug: "fisica", parentSlug: "quimica" }],
    200,
  );
  confirm(
    JSON.stringify(await hierarchy(client)) === JSON.stringify(before),
    "Importação preserva o nome e o pai de um assunto existente",
  );

  await restore(client, [{ ...subject, slug: "optica", parentSlug: "fisica" }], 200);
  const saved = await hierarchy(client);
  const external = saved.find((row) => row.slug === "optica");
  confirm(external?.parent_id === parent.id, "Pai já existente no banco");
  await invalidTaxonomy(client, saved.length);
}

async function invalidTaxonomy(client: Client, count: number) {
  await restore(
    client,
    [
      { ...subject, slug: "matematica" },
      { ...subject, slug: "algebra", parentSlug: "geometria" },
      { ...subject, slug: "geometria", parentSlug: "algebra" },
    ],
    400,
  );
  await restore(
    client,
    [
      { ...subject, slug: "matematica" },
      { ...subject, slug: "cinematica", parentSlug: "ausente" },
    ],
    400,
  );
  confirm((await hierarchy(client)).length === count, "Falhas sem gravação parcial");
}

async function hierarchy(client: Client) {
  const { results } = await client.env.DB.prepare(
    "SELECT id,slug,name,parent_id FROM subjects ORDER BY slug",
  ).all<{ id: string; slug: string; name: string; parent_id: string | null }>();

  return results;
}

async function restore(client: Client, subjects: unknown[], status: number) {
  const manifest = { format: "atlas-package", version: 1, subjects };
  const files = new Map([["manifest.json", utf8.encode(JSON.stringify(manifest))]]);
  const form = new FormData();
  form.set("file", await new Response(tar(files)).blob(), "assuntos.tar.gz");

  await client.json("admin/import", "POST", form, status);
}
