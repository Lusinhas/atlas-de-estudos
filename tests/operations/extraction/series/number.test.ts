import { expect, test } from "bun:test";
import { join } from "node:path";
import { Extraction } from "../commands/command";
import { document } from "./document";

test("a CLI separa números em negrito na mesma linha do enunciado", async () => {
  await using job = await Extraction.create();
  await document(job.path);
  await Bun.write(
    join(job.path, "lote.json"),
    JSON.stringify([
      { id: "numeros", pdf: "numeros.pdf", expected: 10, kind: "objective" },
    ]),
  );
  await job.run();
  const found = await job.result("numeros");

  expect(found.map((entry) => entry.number)).toEqual(
    Array.from({ length: 10 }, (_, i) => i + 1),
  );
  expect(found.every((entry) => entry.choices.length === 2)).toBe(true);
  expect(JSON.stringify(found[0]?.statement)).toContain("Leia as opcoes.");
});
