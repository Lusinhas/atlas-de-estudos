import {
  examDetailDtoSchema,
  examSummaryDtoSchema,
  questionDetailDtoSchema,
} from "@atlas/core";

import { z } from "zod";

import { type Client, confirm } from "../fixtures";
import { variants } from "./variants";

const listing = z.object({ items: examSummaryDtoSchema.array() });

type Fixture = Awaited<ReturnType<typeof variants>>;

export async function languages(client: Client) {
  const sample = await variants(client);
  const path = `provas/${sample.variant}`;
  const page = (n: number) =>
    client.read(examDetailDtoSchema, `${path}?porPagina=2&pagina=${n}`);
  const pages = await Promise.all([1, 2, 3].map(page));
  const ids = pages.flatMap((result) => result.questions.items.map((item) => item.id));

  confirm(
    pages.every((p) => p.exam.questionCount === 5 && p.questions.total === 5),
    "Totais em todas as páginas",
  );
  confirm(ids.join() === sample.expected.join(), "Versões nos limites de página");
  await counts(client, sample, 5);

  const bank = await client.json("questoes?instituicoes=escola&porPagina=100");
  confirm(bank.total === 7, "O banco mantém cinco originais e duas versões");

  await navigation(client, sample);
  await incompatible(client, sample);
}

async function counts(client: Client, sample: Fixture, count: number) {
  const list = await client.read(listing, "provas?instituicoes=escola");
  const entry = list.items.find((row) => row.id === sample.variant);
  const detail = await client.read(examDetailDtoSchema, `provas/${sample.variant}`);

  confirm(entry?.questionCount === count, "Contagem do arquivo");
  confirm(
    detail.exam.questionCount === count && detail.questions.total === count,
    "Detalhe e paginação concordam com o arquivo",
  );
}

async function incompatible(client: Client, sample: Fixture) {
  const db = client.env.DB;
  const change = db.prepare("UPDATE exams SET metadata=? WHERE id=?");

  for (const slots of [
    [2, 2],
    [2, 4],
    ["2", 3],
    [2, 3, 4],
  ]) {
    const metadata = { ...sample.section, totalOriginal: 5, includedNumbers: slots };

    await change.bind(JSON.stringify(metadata), sample.variant).run();
    await counts(client, sample, 2);
  }

  const meta = { ...sample.section, totalOriginal: 5 };
  await change.bind(JSON.stringify(meta), sample.variant).run();
  await db
    .prepare("UPDATE exams SET phase='Outra' WHERE id=?")
    .bind(sample.variant)
    .run();
  await counts(client, sample, 2);

  const last = sample.group.at(-1);
  confirm(last, "Último número do principal");

  await db.batch([
    db.prepare("UPDATE exams SET phase='Única' WHERE id=?").bind(sample.variant),
    db.prepare("UPDATE questions SET number=4 WHERE id=?").bind(last),
  ]);
  await counts(client, sample, 2);
}

async function navigation(client: Client, sample: Fixture) {
  for (const [position, id] of sample.expected.entries()) {
    const current = await client.read(
      questionDetailDtoSchema,
      `questoes/${id}?caderno=${sample.variant}`,
    );

    confirm(current.id === id && current.exam.id === sample.variant, "Versão lida");
    confirm(
      current.nextQuestionId === (sample.expected[position + 1] ?? null),
      "Próxima posição da versão",
    );
  }

  const replaced = await client.read(
    questionDetailDtoSchema,
    `questoes/${sample.group[1]}?caderno=${sample.variant}`,
  );
  confirm(
    replaced.exam.id === sample.parent,
    "Questão substituída usa origem canônica",
  );
  confirm(replaced.nextQuestionId === sample.group[2], "Sequência canônica preservada");
}
