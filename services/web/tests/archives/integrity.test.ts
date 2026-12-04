import { expect, test } from "bun:test";
import { archiveBody } from "../../src/pages/editor/archives/files/body";
import { VolumeProgress } from "../../src/pages/editor/archives/progress/ledger";

test("completed volumes are restored only for the same revision and contents", async () => {
  const map = new Map<string, string>();
  const storage = {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value);
    },
  };
  const first = new VolumeProgress("a", storage);
  const file = new File(["abc"], "atlas.tar.gz", { lastModified: 4 });
  const replacement = new File(["abd"], file.name, { lastModified: 4 });

  await first.saved(2, file);
  first.confirm(1);

  const resumed = new VolumeProgress("a", storage);
  expect([...resumed.confirmed].sort()).toEqual([1, 2]);
  expect(await resumed.matches(2, file)).toBe(true);
  expect(await resumed.matches(2, replacement)).toBe(false);
  expect(new VolumeProgress("b", storage).confirmed.size).toBe(0);
});

test("a corrupted header or an incomplete declared part fails before completion", async () => {
  const raw = new Uint8Array(4096).fill(60);
  const bytes = new Uint8Array(Bun.gzipSync(raw));
  const make = (body: Uint8Array<ArrayBuffer>, size: number) =>
    new Response(body, { headers: { "content-length": String(size) } });

  const valid = make(bytes, bytes.length);
  expect(await new Response(archiveBody(valid, 4096)).bytes()).toEqual(bytes);

  const smaller = make(bytes, bytes.length);
  await expect(
    new Response(archiveBody(smaller, raw.length + 1)).bytes(),
  ).rejects.toThrow("descompactado");

  const invalid = make(new Uint8Array(32), 32);
  await expect(new Response(archiveBody(invalid, 4096)).bytes()).rejects.toThrow(
    "gzip",
  );

  const short = make(bytes, bytes.length + 1);
  await expect(new Response(archiveBody(short, 4096)).bytes()).rejects.toThrow(
    "incompleto",
  );
  const truncated = bytes.slice(0, -5);
  const malformed = new Response(truncated);
  await expect(new Response(archiveBody(malformed, 4096)).bytes()).rejects.toThrow();
});
