import { expect } from "@playwright/test";
import { test } from "~/platform/hosting/site";

test.use({ catalog: false });

test("a próxima questão segue a lista do caderno ao atravessar um complemento", async ({
  site,
  request,
}) => {
  const db = await site.host.getD1Database("DB", "atlas-backend");
  const exam = db.prepare(`INSERT INTO exams (
      id,source_key,institution_id,year,phase,booklet,title,source_url,answer_url,
      metadata,created_at
    ) VALUES (?,?,'board',2026,'1ª fase',?,'Prova',?,?,'{}','2026')`);
  const paper = "https://www.comvest.unicamp.br/vest2026/F1/f12026Q_X.pdf";
  const answers =
    "https://www.comvest.unicamp.br/wp-content/uploads/2025/10/Q_X-gabarito.pdf";
  const question = db.prepare(`INSERT INTO questions (
      id,exam_id,number,statement,statement_text,metadata,created_at
    ) VALUES (?,?,?,'[]','', '{"transcription":{"status":"verified"}}','2026')`);

  await db.batch([
    db.prepare(
      "INSERT INTO institutions VALUES ('board','unicamp','Unicamp','U','2026')",
    ),
    exam.bind(
      "archive",
      "prova-unicamp-2026-1a-fase-caderno-q-x",
      "caderno Q/X",
      paper,
      answers,
    ),
    exam.bind("bank", "unicamp-2026-1a-fase-q-x-objetiva", "Q/X", paper, answers),
    question.bind("first", "archive", 7),
    question.bind("supplement", "bank", 8),
    question.bind("last", "archive", 10),
  ]);

  const read = async (path: string) => {
    const response = await request.get(new URL(path, site.origin).href);
    expect(response.status()).toBe(200);
    return response.json();
  };
  const listed = await read("/api/exams/archive");
  expect(listed.questions.items.map((item: { id: string }) => item.id)).toEqual([
    "first",
    "supplement",
    "last",
  ]);

  const next = async (id: string, booklet = "") =>
    (await read(`/api/questions/${id}?examId=${booklet}`)).nextQuestionId;
  expect(await next("first", "archive")).toBe("supplement");
  expect(await next("supplement", "archive")).toBe("last");
  expect(await next("last", "archive")).toBeNull();
  expect(await next("first")).toBe("last");
});
