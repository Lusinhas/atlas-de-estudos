import { expect, test } from "bun:test";
import { join } from "node:path";
import { Extraction } from "../commands/command";
import { paper } from "../documents";

test("uma nota conjunta anula somente as questões expressamente listadas", async () => {
  await using job = await Extraction.create();
  const items = [15, 16, 17, 18, 19].flatMap((n) => [
    `Questão ${n}`,
    "Que palavra completa a frase?",
    "A) Claro.",
    "B) Escuro.",
  ]);
  await paper(job.path, "numeradas", [items]);
  await paper(job.path, "grade", [
    ["Gabarito", "15 A   16 *   17 B   18 *   19 *", "(*) Questões 16 e 19 anuladas"],
  ]);
  await Bun.write(
    join(job.path, "lote.json"),
    JSON.stringify([{ id: "numeradas", pdf: "numeradas.pdf", key: "grade.pdf" }]),
  );
  await job.run();
  const rows = await job.result("numeradas");

  expect(rows.map((r) => [r.number, r.officialAnswer])).toEqual([
    [15, "A"],
    [16, "ANULADA"],
    [17, "B"],
    [18, null],
    [19, "ANULADA"],
  ]);
});
