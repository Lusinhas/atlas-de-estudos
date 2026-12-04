import { institutionRefDtoSchema } from "@atlas/core";
import { z } from "zod";

import { type Client, confirm } from "../fixtures";
import { boards } from "../public/seed";

const institution = institutionRefDtoSchema
  .pick({ slug: true, shortName: true })
  .strict();
const response = z.strictObject({ items: institution.array() });

export async function institutions(client: Client) {
  const empty = await client.read(response, "instituicoes");
  confirm(empty.items.length === 0, "Acervo vazio");

  const insert = client.env.DB.prepare(`
    INSERT INTO institutions(id,slug,name,short_name,created_at)
    VALUES(?,?,?,?,?)
  `);
  const date = "2025-01-01";

  await client.env.DB.batch(
    boards.map((slug) =>
      insert.bind(
        crypto.randomUUID(),
        slug,
        `Instituição ${slug}`,
        slug.toUpperCase(),
        date,
      ),
    ),
  );

  const { items } = await client.read(response, "instituicoes");
  const expected = [...boards].sort();

  confirm(items.length === expected.length, "Todas as instituições sem provas");
  confirm(
    items.every((item, index) => item.slug === expected[index]),
    "Ordem por slug",
  );
  confirm(
    items.every((item) => item.shortName === item.slug.toUpperCase()),
    "Siglas das instituições",
  );

  await client.json("instituicoes/enem", "GET", undefined, 404);
  await client.json("instituicoes", "POST", {}, 404);
}
