import { expect, test } from "bun:test";

import { composedBooklet } from "../../src/pages/practice/booklet/context";
import Exam from "../../src/pages/practice/exam/screen";
import Question from "../../src/pages/practice/question/screen";
import { question } from "../bank";
import { renderRoute } from "../render";
import { detail } from "./index";

const metadata = {
  relatedExamSourceKey: "prova-principal",
  includedNumbers: [12, 13, 14, 15, 16, 17, 18],
  questionCount: 7,
  totalOriginal: 60,
};

test("only an assembled language edition adds its ID to question links", async () => {
  const exam = { ...detail.exam, metadata, questionCount: 60 };
  const data = { ...detail, exam };
  const path = "/provas/uerj/2021";
  const html = await renderRoute({ path, Component: Exam, loader: () => data }, path);

  expect(html).toContain(
    `/questoes/${detail.questions.items[0]?.id}?caderno=${exam.id}`,
  );
  expect(composedBooklet(detail)).toBeUndefined();
  expect(
    composedBooklet({ ...data, exam: { ...exam, questionCount: 7 } }),
  ).toBeUndefined();
});

test("a shared gap keeps a composed exam context only with matching coverage", () => {
  const exam = { ...detail.exam, questionCount: 59 };

  for (const missing of [[40], [12], [40, 40], [], [61]]) {
    const fields = { ...metadata, missingNumbers: missing };
    const data = { ...detail, exam: { ...exam, metadata: fields } };
    const allowed = missing.length === 1 && missing[0] === 40;
    expect(composedBooklet(data)).toBe(allowed ? exam.id : undefined);
  }
});

test("next and return links stay in the confirmed exam context", async () => {
  const path = "/questoes/:id";
  const data = {
    ...question,
    selectedBooklet: question.exam.id,
    nextQuestionId: "numero-doze",
  };
  const url = `/questoes/${question.id}?caderno=${question.exam.id}`;
  const html = await renderRoute(
    { path, Component: Question, loader: () => data },
    url,
  );

  expect(html).toContain(`/questoes/numero-doze?caderno=${question.exam.id}`);
  expect(html).toContain(`/provas/fuvest/2026?caderno=${question.exam.id}`);
});
