import { expect, test } from "bun:test";
import { checkSurprise, loadSurprise, readSurprise } from "../../../src";
import { gate } from "../../../src/study/surprise/model";
import { Exam, studyScope } from "../support";

const scope = studyScope();
const challenge = {
  id: crypto.randomUUID(),
  lessonId: crypto.randomUUID(),
  title: "Luz",
  version: "v1",
  itemIds: ["1", "2", "3"],
  answers: { "1": "C", "2": "X", "4": "A" },
};

test("restaura as escolhas válidas das questões atuais", () => {
  expect(gate({ active: challenge }).active?.answers).toEqual({ "1": "C" });

  for (const invalid of ["", "a".repeat(129), "1"]) {
    expect(
      gate({ active: { ...challenge, itemIds: ["1", "2", invalid] } }).active,
    ).toBeNull();
  }
});

test("a mesma versão exige o mesmo conjunto de identificadores", async () => {
  const exam = new Exam();
  exam.connect();
  scope.random(0);
  await exam.complete();
  const active = await checkSurprise(exam.course, exam.change);

  if (!active) {
    throw new Error("Treino ausente.");
  }

  exam.response = () =>
    Response.json({
      version: exam.version,
      lessonId: exam.lessonId,
      items: exam.items.map((item, i) => ({ ...item, id: String(i + 4) })),
    });
  await expect(loadSurprise(exam.course, active.id)).rejects.toThrow("versão");
  expect(await readSurprise(exam.course)).toEqual(active);
});
