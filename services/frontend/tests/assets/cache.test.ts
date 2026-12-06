import { expect, test } from "bun:test";
import { mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { AssetCache } from "../../scripts/assets/cache";

test("reuses only verified output of the same source, even offline", async () => {
  const directory = await mkdtemp(join(tmpdir(), "atlas-art-"));
  const cache = new AssetCache(directory, true);
  const bytes = Uint8Array.of(1, 2, 3, 4);
  const hash = new Bun.CryptoHasher("sha256").update(bytes).digest("hex");
  let passes = 0;

  async function encode() {
    passes++;
    return bytes;
  }

  try {
    await cache.variant("first", hash, encode);
    await cache.variant("first", hash, encode);
    expect(passes).toBe(1);

    const [path] = await readdir(directory);
    await Bun.write(join(directory, path), Uint8Array.of(0));
    expect(await cache.variant("first", hash, encode)).toEqual(bytes);
    await cache.variant("second", hash, encode);
    expect(passes).toBe(3);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
