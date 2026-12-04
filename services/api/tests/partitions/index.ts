import { examDetailDtoSchema, examSummaryDtoSchema } from "@atlas/core";
import { z } from "zod";

import { seed } from "../booklets/seed";
import { type Client, confirm } from "../fixtures";

type Sample = Awaited<ReturnType<typeof seed>>;

const list = z.object({ total: z.int(), items: examSummaryDtoSchema.array() });
const filter = "instituicoes=fuvest&anos=2025&fases=1%C2%AA%20fase";
const gaps = [64, 71, 73, 74];

export async function partial(client: Client) {
  const sample = await seed(client, "fuvest", 2025);
  const db = client.env.DB;
  const missing = JSON.stringify(gaps.map((number) => sample.ids[number - 1]));
  const where = "WHERE id IN (SELECT value FROM json_each(?))";

  await db.prepare(`UPDATE questions SET metadata='{}' ${where}`).bind(missing).run();
  await coverage(client, sample);
  await db.prepare(`DELETE FROM questions ${where}`).bind(missing).run();
  await coverage(client, sample);

  await db
    .prepare("UPDATE questions SET exam_id=? WHERE id=?")
    .bind(sample.archive, sample.ids[1])
    .run();
  await separate(client, [3, 83], "Posição gravada no registro incorreto");
  await db
    .prepare("UPDATE questions SET exam_id=? WHERE id=?")
    .bind(sample.supplement, sample.ids[1])
    .run();
  await db
    .prepare("UPDATE exams SET answer_url=? WHERE id=?")
    .bind("https://www.fuvest.br/outro-gabarito.pdf", sample.supplement)
    .run();
  await separate(client, [4, 82], "Gabaritos diferentes");
}

async function coverage(client: Client, sample: Sample) {
  const catalog = await client.read(list, `provas?${filter}`);

  confirm(catalog.total === 1 && catalog.items[0]?.id === sample.archive, "Uma prova");
  confirm(catalog.items[0].questionCount === 86, "Contagem pública");

  for (const id of [sample.archive, sample.supplement]) {
    const found: string[] = [];

    for (const page of [1, 2]) {
      const query = `porPagina=43&pagina=${page}&tipos=objetiva&${filter}`;
      const detail = await client.read(examDetailDtoSchema, `provas/${id}?${query}`);

      confirm(detail.exam.id === id, "Identidade do link histórico");
      confirm(detail.exam.metadata.totalOriginal === 90, "Total do original");
      confirm(
        detail.exam.questionCount === 86 && detail.questions.total === 86,
        "Itens",
      );
      found.push(...detail.questions.items.map((q) => q.id));
    }

    const expected = sample.ids.filter((_, position) => !gaps.includes(position + 1));
    confirm(found.join() === expected.join(), "IDs impressos nas duas páginas");
  }

  const current = await client.json(`questoes/${sample.ids[69]}`);
  confirm(current.nextQuestionId === sample.ids[71], "Avança da questão 70 para a 72");
}

async function separate(client: Client, expected: number[], reason: string) {
  const catalog = await client.read(list, `provas?${filter}`);
  const counts = catalog.items.map((exam) => exam.questionCount).sort((a, b) => a - b);

  confirm(catalog.total === 2 && counts.join() === expected.join(), reason);
}
