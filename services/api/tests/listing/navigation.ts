import { questionDetailDtoSchema } from "@atlas/core";
import { isRow } from "../../src/runtime";
import { type Client, confirm } from "../fixtures";
import { exams } from "../public/seed";
import { reviewedJson } from "../transcriptions/mark";

export async function navigation(client: Client) {
  const { exam, question } = await exams(client);
  const db = client.env.DB;
  const other = await db
    .prepare("SELECT id FROM exams WHERE id<>? LIMIT 1")
    .bind(exam)
    .first<string>("id");
  confirm(other, "Segunda prova disponível");

  const first = "845ec4b7-4911-441b-8fa7-462c94097a01";
  const second = "845ec4b7-4911-441b-8fa7-462c94097a02";
  const last = crypto.randomUUID();
  const insert = db.prepare(`
    INSERT INTO questions(id,exam_id,number,statement,metadata,created_at)
    VALUES(?,?,?,'[]',${reviewedJson},'2025-01-01T00:00:00.000Z')
  `);

  await db.batch([
    insert.bind(second, exam, 2),
    insert.bind(last, exam, 7),
    insert.bind(first, exam, 2),
    insert.bind(crypto.randomUUID(), other, 8),
  ]);

  const next = async (id: string) => {
    const detail = await client.read(questionDetailDtoSchema, `questoes/${id}`);

    return detail.nextQuestionId;
  };

  confirm((await next(question)) === first, "Próxima questão pelo número e ID");
  confirm((await next(first)) === second, "Desempate pelo ID");
  confirm((await next(second)) === last, "Salto na numeração da prova");
  confirm((await next(last)) === null, "Fim da prova");

  const list = await client.json("questoes?instituicoes=ufu");
  confirm(Array.isArray(list.items) && list.items.length === 4, "Questões da prova");
  confirm(
    list.items.every((item) => isRow(item) && !("nextQuestionId" in item)),
    "A listagem usa o DTO de resumo",
  );
}
