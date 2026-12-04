import { expect, test } from "bun:test";
import { readdir } from "node:fs/promises";
import { join } from "node:path";
import { Extraction } from "../commands/command";

test("o índice do catálogo verifica a fonte e recompõe seu conteúdo em caso de dano", async () => {
  await using job = await Extraction.create();
  const catalog = join(job.path, "dados.ndjson");
  const cache = join(job.path, ".cache", "catalogs");
  const sources = ["origem-a", "origem-b"];
  const configure = async (id: string) =>
    Bun.write(
      join(job.path, "lote.json"),
      JSON.stringify([
        {
          id,
          pdf: "leituras.pdf",
          catalog: "dados.ndjson",
          columns: "one",
          aliases: ["leitura-raiz"],
        },
      ]),
    );
  const write = async () =>
    Bun.write(
      catalog,
      [
        JSON.stringify({
          examSourceKey: "fora",
          number: 0,
          description: "r".repeat(1024 * 1024),
        }),
        ...sources.map((sourceKey, i) =>
          JSON.stringify({ sourceKey, examSourceKey: "leitura-raiz", number: i + 1 }),
        ),
      ].join("\r\n"),
    );

  await write();
  await configure("primeira");
  await job.run();
  expect((await job.result("primeira")).map((q) => q.sourceKey)).toEqual(sources);
  const [index] = await readdir(cache);
  expect(index).toBeDefined();

  await configure("segunda");
  await job.run();
  expect((await job.result("segunda")).map((q) => q.sourceKey)).toEqual(sources);
  await Bun.write(join(cache, String(index)), "índice incompleto");

  sources[1] = "atualiza";
  await write();
  await configure("terceira");
  await job.run();
  expect((await job.result("terceira")).map((q) => q.sourceKey)).toEqual(sources);

  sources[0] = "mudou-id";
  await write();
  const completed = (await job.run()).completed[0];
  expect(completed.reused).toBe(false);
  expect((await job.result("terceira")).map((q) => q.sourceKey)).toEqual(sources);
});
