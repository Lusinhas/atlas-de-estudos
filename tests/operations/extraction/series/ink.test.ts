import { expect, test } from "bun:test";
import { join } from "node:path";
import { Extraction } from "../commands/command";
import { document } from "./document";

test("recupera espaços sem apagar o sinal visível de um glifo desconhecido", async () => {
  await using job = await Extraction.create();
  await document(job.path);
  await Bun.write(
    join(job.path, "lote.json"),
    JSON.stringify([{ id: "espacos", pdf: "numeros.pdf", kind: "objective" }]),
  );
  await job.run();
  const rows = await job.result("espacos");
  const first = JSON.stringify(rows[0]?.choices[0]);

  expect(first).toContain("Primeiro exemplo");
  expect(first).toMatch(/exemplo[!�]/u);
});
