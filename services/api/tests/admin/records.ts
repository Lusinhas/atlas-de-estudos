import {
  apiErrorDtoSchema,
  examDetailDtoSchema,
  questionDetailDtoSchema,
} from "@atlas/core";
import { type Client, confirm } from "../fixtures";
import { examResponse, questionResponse } from "../fixtures/schemas";
import { reviewed } from "../transcriptions/mark";
import { concurrency } from "./concurrency";

export async function questions(client: Client) {
  const institutionId = crypto.randomUUID();

  await client.env.DB.prepare(`
      INSERT INTO institutions(id,slug,name,short_name,created_at)
    VALUES(?,'uerj','UERJ','UERJ',?)`)
    .bind(institutionId, new Date().toISOString())
    .run();

  await concurrency(client, institutionId);

  const { exam } = await client.read(
    examResponse,
    "admin/exams",
    "POST",
    {
      sourceKey: "regional",
      institutionId,
      year: 2024,
      title: "Prova regional",
    },
    201,
  );
  const statement = [{ type: "paragraph", text: "Texto da questão" }];
  const { question } = await client.read(
    questionResponse,
    "admin/questions",
    "POST",
    {
      examId: exam.id,
      metadata: reviewed,
      sourceKey: "leitura",
      number: 2,
      statement,
      choices: [
        { letter: "B", position: 1, content: statement },
        { letter: "A", position: 0, content: statement },
      ],
    },
    201,
  );

  const detail = await client.read(questionDetailDtoSchema, `questoes/${question.id}`);
  confirm(
    detail.choices.map((choice) => choice.letter).join(",") === "A,B",
    "Ordem das alternativas persistidas",
  );
  const edition = await client.read(examDetailDtoSchema, `provas/${exam.id}`);
  confirm(edition.exam.questionCount === 1, "Contagem após inclusão");

  await client.json(`admin/exams/${exam.id}`, "DELETE", undefined, 409);
  await client.json(`admin/questions/${question.id}`, "DELETE");
  await client.json(`admin/exams/${exam.id}`, "DELETE");

  const invalid = await client.read(
    apiErrorDtoSchema,
    "admin/questions",
    "POST",
    {
      examId: exam.id,
      number: 3,
      statement,
    },
    400,
  );
  confirm(invalid.error.code === "INVALID_INPUT", "Referência de prova inexistente");
}
