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

  const updated = rows.map(({ number, statement, context, choices }) => ({
    sourceKey: "sino-" + number,
    examSourceKey: book.id,
    number,
    statement,
    context,
    choices,
  }));
  const wording = updated[0]?.choices[0]?.content[0];

  if (typeof wording?.text !== "string") {
    throw new Error("A primeira alternativa da prova precisa ter texto.");
  }

  wording.text += " + 1";
  await Bun.write(catalog, updated.map((r) => JSON.stringify(r)).join("\n"));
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
  const passages = (await Bun.file(join(dir, "passages.ndjson")).text())
    .trimEnd()
    .split("\n")
    .map((line) => JSON.parse(line));
  expect(passages.some((passage) => passage.id === work[0].support)).toBe(true);
  expect(await Bun.file(join(dir, "book-leituras.html")).exists()).toBe(true);

  const current = await Bun.file(join(base, "leituras/latest.json")).json();
  await Bun.write(join(base, "leituras", current.directory, "evidence.json"), "{}");
  expect(run().exitCode).not.toBe(0);
  expect((await Bun.file(latest).json()).directory).toBe(head.directory);
});
