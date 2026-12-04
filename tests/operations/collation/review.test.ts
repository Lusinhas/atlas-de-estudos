import { expect, test } from "bun:test";
import { join } from "node:path";
import { Extraction } from "../extraction/commands/command";

test("a fila compara a alternativa e preserva sinais e a extração auditada", async () => {
  await using job = await Extraction.create();
  const base = job.path;
  const batch = join(base, "lote.json");
  const entries = await Bun.file(batch).json();
  const book = entries.find((value: { id: string }) => value.id === "leituras");
  const catalog = join(base, "catalog.ndjson");
  const source = [1, 2].map((number) => ({
    sourceKey: "sino-" + number,
    examSourceKey: book.id,
    number,
    statement: [],
    context: [],
    choices: [],
  }));
  await Bun.write(catalog, source.map((item) => JSON.stringify(item)).join("\n"));
  await Bun.write(batch, JSON.stringify([{ ...book, catalog }]));
  await job.run();
  const rows = await job.result("leituras");

  for (const [i, row] of rows.entries()) {
    Object.assign(source[i]!, {
      statement: row.statement,
      context: row.context,
      choices: row.choices,
    });
  }

  const first = source[0]!.choices as { content: { text: string }[] }[];
  first[0]!.content[0]!.text += " + 1";
  await Bun.write(catalog, source.map((r) => JSON.stringify(r)).join("\n"));
  const out = join(base, "conferencia");

  const run = () =>
    Bun.spawnSync({
      cmd: [
        process.execPath,
        "run",
        "review:questions",
        "--batch",
        batch,
        "--runs",
        base,
        "--out",
        out,
      ],
    });
  const result = run();
  expect(result.exitCode, result.stderr.toString()).toBe(0);
  const latest = join(out, "latest.json");
  const head = await Bun.file(latest).json();
  const dir = join(out, head.directory);
  const work = (await Bun.file(join(dir, "questions.ndjson")).text())
    .trim()
    .split("\n")
    .map((line) => JSON.parse(line));

  expect(head.questions).toBe(2);
  expect(work[0].differences).toContain("texto: alternativa A");
  expect(work.every((row) => row.status === "pending")).toBe(true);
  expect(work[0].catalog.support).toBe(work[0].support);
  expect(await Bun.file(join(dir, "book-leituras.html")).exists()).toBe(true);

  const current = await Bun.file(join(base, "leituras/latest.json")).json();
  await Bun.write(join(base, "leituras", current.directory, "evidence.json"), "{}");
  expect(run().exitCode).not.toBe(0);
  expect((await Bun.file(latest).json()).directory).toBe(head.directory);
});
