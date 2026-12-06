import { expect, test } from "bun:test";
import { mkdir, mkdtemp, readdir, rm, truncate } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { archive } from ".";

test("compartilha os PNGs e respeita o espaço ocupado por uma execução anterior", async () => {
  const root = await mkdtemp(join(tmpdir(), "atlas-quadros-"));
  try {
    const bytes = Buffer.from([0, 1, 2]);
    const [first, second] = await Promise.all([
      archive(root, { inicio: bytes }),
      archive(root, { pico: bytes }),
    ]);
    expect(first.files?.inicio).toBe(second.files?.pico);
    expect(await readdir(join(root, "quadros"))).toHaveLength(1);

    const other = join(root, "anterior");
    const store = join(other, "quadros");
    await mkdir(store, { recursive: true });
    const sparse = join(store, `${"0".repeat(64)}.png`);
    await Bun.write(sparse, "");
    await truncate(sparse, 256 * 1024 * 1024);

    expect(await archive(other, { inicio: bytes })).toEqual({ limited: true });
    expect(await readdir(store)).toHaveLength(1);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
