import { z } from "zod";
import { type Client, confirm } from "../fixtures";
import { comvest } from "./comvest";
import { languages } from "./languages";
import { seed } from "./seed";

const item = z.object({ id: z.uuid(), number: z.int() });
const section = z.object({ total: z.int(), items: z.array(item) });
const exam = z.object({ id: z.uuid(), questionCount: z.int() });
const archive = z.object({ exam, questions: section });
const listing = z.object({ items: z.array(exam), total: z.int() });

export async function booklets(client: Client) {
  const sample = await seed(client);
  const catalog = await client.read(listing, "provas");

  confirm(
    catalog.total === 1 &&
      catalog.items[0]?.id === sample.archive &&
      catalog.items[0].questionCount === 90,
    "Um caderno completo no arquivo",
  );

  for (const id of [sample.archive, sample.supplement]) {
    const reader = await client.read(archive, `provas/${id}?porPagina=100`);
    confirm(
      reader.exam.id === id &&
        reader.questions.total === 90 &&
        reader.exam.questionCount === 90,
      "Cada URL histórica abre as noventa",
    );
    confirm(
      reader.questions.items.every(
        (q, i) => q.id === sample.ids[i] && q.number === i + 1,
      ),
      "Numeração e identidade",
    );
  }

  const next = z.object({ nextQuestionId: z.uuid().nullable() });

  for (const pos of [70, 71, 89]) {
    const row = await client.read(next, `questoes/${sample.ids[pos]}`);
    confirm(
      row.nextQuestionId === (sample.ids[pos + 1] ?? null),
      "A próxima questão atravessa o fragmento",
    );
  }

  const questions = await client.read(section, "questoes?porPagina=100");
  confirm(
    questions.total === 90 && new Set(questions.items.map((q) => q.id)).size === 90,
    "Banco sem duplicação",
  );
  await changes(client, sample);
  await languages(client);
  await comvest(client);
}

async function changes(client: Client, sample: Awaited<ReturnType<typeof seed>>) {
  const db = client.env.DB;
  await db
    .prepare("UPDATE exams SET phase='2ª fase' WHERE id=?")
    .bind(sample.supplement)
    .run();
  const distinct = await client.read(listing, "provas");
  confirm(distinct.total === 2, "Edição administrativa da fase prevalece");
  await db.batch([
    db.prepare("UPDATE exams SET phase='1ª fase' WHERE id=?").bind(sample.supplement),
    db
      .prepare("UPDATE questions SET number=71 WHERE exam_id=?")
      .bind(sample.supplement),
  ]);
  const overlap = await client.read(archive, `provas/${sample.supplement}`);
  confirm(
    overlap.questions.total === 1 && overlap.exam.questionCount === 1,
    "Sobreposição não faz parte da fusão",
  );
}
