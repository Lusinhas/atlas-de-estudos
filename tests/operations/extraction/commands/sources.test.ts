import { expect, test } from "bun:test";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { Extraction } from "./command";

test("um PDF remoto é revalidado e uma extração danificada é recomposta", async () => {
  await using job = await Extraction.create();
  const pdf = Bun.file(join(job.path, "leituras.pdf"));
  let revalidated = 0;
  const service = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch(request) {
      if (request.headers.get("if-none-match") === '"prova"') {
        revalidated++;

        return new Response(null, { status: 304 });
      }

      return new Response(pdf, { headers: { etag: '"prova"' } });
    },
  });

  try {
    const manifest = [{ id: "remota", kind: "objective", pdf: service.url.href }];
    await Bun.write(join(job.path, "lote.json"), JSON.stringify(manifest));
    const first = (await job.run()).completed[0];
    const next = (await job.run()).completed[0];

    expect(next.reused).toBe(true);
    expect(next.directory).toBe(first.directory);
    const file = join(job.path, "remota", first.directory, "questions.ndjson");
    await Bun.write(file, "conteúdo alterado");
    const restored = (await job.run()).completed[0];

    expect(restored.reused).toBe(false);
    expect(restored.directory).not.toBe(first.directory);
    expect(await job.result("remota")).toHaveLength(2);
    expect(revalidated).toBe(2);

    const id = createHash("sha256").update(service.url.href).digest("hex");
    const cache = Bun.file(join(job.path, ".cache/documents", id + ".json"));
    const original = await cache.json();
    await Bun.write(cache, JSON.stringify({ ...original, etag: "valor\ninválido" }));

    expect((await job.run()).completed[0].reused).toBe(true);
    expect(await cache.json()).toEqual(original);
    expect(revalidated).toBe(2);
  } finally {
    service.stop(true);
  }
});
