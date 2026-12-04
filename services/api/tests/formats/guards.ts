import { examDetailDtoSchema, examSummaryDtoSchema } from "@atlas/core";
import { z } from "zod";
import { permutation } from "../../src/archive/languages/positions";
import { type Client, confirm } from "../fixtures";
import type { Fixture } from "./fixture";

const catalog = z.object({ items: z.array(examSummaryDtoSchema) });

export async function guards(client: Client, sample: Fixture) {
  const { de, origin, section } = sample;
  const db = client.env.DB;
  const change = db.prepare("UPDATE exams SET source_url=? WHERE id=?");

  await total(client, de.id, 60);

  const rename = db.prepare("UPDATE exams SET source_key=? WHERE id=?");
  await rename.bind("ufpr-versao-nao-verificada", de.id).run();
  await total(client, de.id, 4);
  await rename.bind(sample.german.key, de.id).run();

  for (const item of [de, origin]) {
    await change.bind("https://example.org/outro.pdf", item.id).run();
    await total(client, de.id, 4);
    await change.bind(item.source, item.id).run();
  }

  await provenance(client, sample);
  await db
    .prepare("UPDATE exams SET metadata=? WHERE id=?")
    .bind(JSON.stringify({ ...section, includedNumbers: [1, 2, 3] }), de.id)
    .run();
  await db.prepare("DELETE FROM questions WHERE id=?").bind(de.ids[3]).run();
  await total(client, de.id, 3);

  const common = (value: number) =>
    Number.isInteger(value) && value >= 5 && value <= 60;
  confirm(
    permutation(
      [
        [5, 6],
        [6, 7],
        [7, 5],
      ],
      common,
    ),
    "Permutação completa",
  );

  for (const moves of [
    [[5, 6]],
    [
      [5, 6],
      [6, 6],
    ],
    [
      [4, 5],
      [5, 4],
    ],
    [
      [61, 60],
      [60, 61],
    ],
  ]) {
    confirm(!permutation(moves, common), "Colisão ou fora do domínio rejeitada");
  }
}

async function provenance(client: Client, { de, origin }: Fixture) {
  const db = client.env.DB;
  const year = db.prepare("UPDATE exams SET year=? WHERE id IN (?,?)");

  await year.bind(2022, origin.id, de.id).run();
  await total(client, de.id, 4);
  await year.bind(2021, origin.id, de.id).run();

  const institution = db.prepare("UPDATE institutions SET slug=? WHERE slug=?");
  await institution.bind("outro", "ufpr").run();
  await total(client, de.id, 4, "outro");
  await institution.bind("ufpr", "outro").run();

  const change = db.prepare("UPDATE exams SET source_url=? WHERE id=?");
  await change.bind(origin.source, de.id).run();
  await total(client, de.id, 4);
  await change.bind(de.source, de.id).run();
}

async function total(client: Client, id: string, expected: number, board = "ufpr") {
  const list = await client.read(catalog, `provas?instituicoes=${board}`);
  const detail = await client.read(examDetailDtoSchema, `provas/${id}`);

  confirm(
    list.items.find((e) => e.id === id)?.questionCount === expected,
    "Contagem do arquivo",
  );
  confirm(
    detail.questions.total === expected && detail.exam.questionCount === expected,
    "Contagem do detalhe",
  );
}
