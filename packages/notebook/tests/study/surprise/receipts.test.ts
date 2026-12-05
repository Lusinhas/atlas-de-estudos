import { expect, test } from "bun:test";
import {
  checkSurprise,
  chooseSurprise,
  gradeSurprise,
  notebook,
  readEntry,
  readSurprise,
  surpriseFor,
  writeEntry,
} from "../../../src";
import { Exam, studyScope } from "../support";

const scope = studyScope();

test("o recibo aprovado conserva a pausa após a chegada de estado antigo", async () => {
  const exam = new Exam();
  exam.connect();
  scope.random(0);
  scope.clock();
  await exam.complete();
  const active = await checkSurprise(exam.course, exam.change);

  if (!active) {
    throw new Error("Treino ausente.");
  }

  const recordId = `surprise:${exam.course}`;
  const stale = await readEntry("setting", recordId);

  for (const item of exam.items) {
    await chooseSurprise(exam.course, active.id, "v1", item.id, "A", null);
  }

  exam.passed = true;
  await gradeSurprise(exam.course, active.id, exam.submission());

  await writeEntry({ collection: "setting", recordId, value: stale?.value });
  expect(await readSurprise(exam.course)).toBeNull();
  expect(surpriseFor(notebook.read(), exam.course)).toBeNull();
  expect(await checkSurprise(exam.course, exam.change)).toBeNull();
});
