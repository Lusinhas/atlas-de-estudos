import { lessonAssessmentDtoSchema } from "@atlas/core";
import type { Assessment } from "@atlas/db";
import { type Client, confirm } from "../fixtures";
import { seed } from "../study/fixture";
import { source } from "../study/material";

export const items: Assessment = [
  { sourceKey: source },
  {
    prompt: "Uma boia completa dois ciclos em quatro segundos. Qual é o período?",
    choices: ["Dois segundos", "Quatro segundos"],
    answer: "A",
    explanation: "Divida os quatro segundos pelos dois ciclos.",
  },
  {
    prompt: "Um pulso a cada meio segundo corresponde a qual frequência?",
    choices: ["Meio hertz", "Dois hertz"],
    answer: "B",
    explanation: "Em um segundo ocorrem dois pulsos.",
  },
];

export async function material(client: Client) {
  const question = await seed(client);
  const db = client.env.DB;
  const add = db.prepare(`INSERT INTO question_choices
    (id,question_id,letter,position,content) VALUES(?,?,?,?,?)`);

  await db.batch([
    db
      .prepare("UPDATE questions SET kind='objetiva',answer='C' WHERE id=?")
      .bind(question),
    ...["A", "C", "D"].map((letter, i) => {
      const content = [{ type: "paragraph", role: "body", text: String(i + 1) }];

      return add.bind(
        crypto.randomUUID(),
        question,
        letter,
        i,
        JSON.stringify(content),
      );
    }),
  ]);

  const id = await db
    .prepare("SELECT id FROM lessons WHERE source_key='orbita'")
    .first<string>("id");

  confirm(id, "Aula publicada na fixture");

  return { id, question };
}

export async function legacy(client: Client, lesson: string, question: string) {
  const key = "lingua-portuguesa--o-mesmo-fato-em-noticia-cronica-e-campanha";
  const source =
    "famema-2013-etapa-unica-puc-sp-unificado-de-verao-prova-objetiva-objetiva--1";
  const db = client.env.DB;
  const path = `afericoes/${lesson}`;

  await db
    .prepare("UPDATE lessons SET source_key=? WHERE id=?")
    .bind(key, lesson)
    .run();
  const plan = lessonAssessmentDtoSchema.parse(await client.json(path));

  confirm(
    plan.items.length === 3 && plan.items.every((item) => "prompt" in item),
    "Aferição legada completa com as duas reservas editoriais",
  );
  const answers = plan.items.map((item) => ({ id: item.id, choice: "A" }));

  await client.json(path, "POST", { version: plan.version, answers });
  await db
    .prepare("UPDATE questions SET source_key=? WHERE id=?")
    .bind(source, question)
    .run();
  const published = lessonAssessmentDtoSchema.parse(await client.json(path));
  const first = published.items[0];

  confirm(
    first && "questionId" in first && first.questionId === question,
    "Banco recuperado",
  );
  confirm(published.version !== plan.version, "Nova versão depois da transcrição");
  await client.json(path, "POST", { version: plan.version, answers }, 409);

  await db
    .prepare(`UPDATE questions SET metadata=json_set(metadata,
      '$.transcription.keyDisputed',json('true')) WHERE id=?`)
    .bind(question)
    .run();
  const fallback = await client.read(lessonAssessmentDtoSchema, path);
  confirm(
    fallback.version === plan.version &&
      fallback.items.every((item) => "prompt" in item),
    "Contestação recoloca a questão de reserva em uma aferição padrão",
  );
  await client.json(path, "POST", { version: published.version, answers }, 409);
  await client.json(path, "POST", { version: fallback.version, answers });
}
