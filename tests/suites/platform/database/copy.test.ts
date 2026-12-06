import { expect, test } from "bun:test";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { copySchema } from "./copy";

test("as cópias do D1 têm escritas independentes e preservam a base de origem", async () => {
  const folder = await mkdtemp(join(tmpdir(), "atlas-copias-d1-"));
  const source = join(folder, "origem");
  const states = ["primeiro", "segundo"].map((name) => join(folder, name));
  const file = "estado.sqlite";

  try {
    await mkdir(source);
    await writeFile(join(source, file), "original");
    await Promise.all(states.map((state) => copySchema(state, source)));

    const files = states.map((state) => join(state, "v3", "d1", file));
    await writeFile(files[0], "primeira escrita");
    expect(await readFile(files[1], "utf8")).toBe("original");
    expect(await readFile(join(source, file), "utf8")).toBe("original");
    await expect(copySchema(states[0], source)).rejects.toThrow();
    expect(await readFile(files[0], "utf8")).toBe("primeira escrita");
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
});
