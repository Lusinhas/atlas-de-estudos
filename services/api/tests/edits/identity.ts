import { essayDetailDtoSchema, searchResultDtoSchema } from "@atlas/core";
import { type Client, confirm } from "../fixtures";
import { reviewedJson } from "../transcriptions/mark";

export async function identity(client: Client) {
  const first = crypto.randomUUID();
  const second = crypto.randomUUID();
  const db = client.env.DB;
  const add =
    db.prepare(`INSERT INTO essay_prompts(id,slug,title,theme,year,context,metadata,created_at)
    VALUES(?,?,?,'Memória',2025,'[]',${reviewedJson},'2025-01-01T00:00:00.000Z')`);
  await db.batch([
    add.bind(first, "cidade-antiga", "Arquivo urbano"),
    add.bind(second, first, "Arquivo rural"),
  ]);

  for (const identifier of [first, "cidade-antiga", second]) {
    const { essay } = await client.read(essayDetailDtoSchema, `redacoes/${identifier}`);
    const expected = identifier === second ? second : first;

    confirm(
      essay.id === expected,
      "UUID tem prioridade e slug antigo resolve a mesma proposta",
    );
  }

  const search = await client.read(searchResultDtoSchema, "busca?busca=Arquivo");
  confirm(
    search.essays.some((row) => row.id === first && row.slug === "cidade-antiga"),
    "Links de busca por identidade",
  );
  await client.json(`redacoes/${crypto.randomUUID()}`, "GET", undefined, 404);
  await db
    .prepare("UPDATE essay_prompts SET metadata='{}' WHERE id=?")
    .bind(first)
    .run();
  await client.json(`redacoes/${first}`, "GET", undefined, 409);
  await client.json(`redacoes/${second}`);
}
