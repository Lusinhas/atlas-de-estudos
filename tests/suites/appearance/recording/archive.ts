import { createHash } from "node:crypto";
import { mkdir, readdir, stat } from "node:fs/promises";
import { join } from "node:path";

type Blobs = Record<string, Buffer>;
type Entry = { id: string; name: string; bytes: Buffer };
type Archive = { files?: Record<string, string>; limited: boolean };

const limit = 256 * 1024 * 1024;
const stores = new Map<string, ReturnType<typeof createStore>>();

export async function archive(output: string, blobs: Blobs): Promise<Archive> {
  const folder = join(output, "quadros");
  const store = stores.get(folder) ?? createStore(folder);
  stores.set(folder, store);
  return (await store)(blobs);
}

async function createStore(folder: string) {
  await mkdir(folder, { recursive: true });
  const ids = new Set(
    (await readdir(folder)).filter((name) => /^[0-9a-f]{64}\.png$/.test(name)),
  );
  const sizes = await Promise.all([...ids].map((id) => stat(join(folder, id))));
  let used = sizes.reduce((sum, file) => sum + file.size, 0);
  let tail = Promise.resolve();

  async function put(entries: Entry[]): Promise<Archive> {
    const missing = new Map(
      entries.filter(({ id }) => !ids.has(id)).map((entry) => [entry.id, entry]),
    );
    const extra = [...missing.values()].reduce(
      (sum, { bytes }) => sum + bytes.length,
      0,
    );
    if (used + extra > limit) {
      return { limited: true };
    }

    for (const { id, bytes } of missing.values()) {
      await Bun.write(join(folder, id), bytes);
      ids.add(id);
      used += bytes.length;
    }

    return {
      limited: false,
      files: Object.fromEntries(
        entries.map(({ id, name }) => [name, join(folder, id)]),
      ),
    };
  }

  return (blobs: Blobs) => {
    const entries = Object.entries(blobs).map(([name, bytes]) => ({
      id: `${createHash("sha256").update(bytes).digest("hex")}.png`,
      name,
      bytes,
    }));
    const next = tail.then(() => put(entries));
    tail = next.then(
      () => undefined,
      () => undefined,
    );
    return next;
  };
}
