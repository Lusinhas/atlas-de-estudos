import { expect, test } from "bun:test";
import { gunzipSync } from "node:zlib";

import { inspectArchiveSelection, packArchive } from "../../src";

const encoder = new TextEncoder();

test("round-trips UTF-8 paths, data and padding through gzip and USTAR", async () => {
  const manifest = encoder.encode(
    '{"format":"atlas-package","version":1,"files":{"assets":"content/assets.json"}}',
  );
  const path = `media/${"sessão".repeat(15)}/figura.svg`;
  const svg = encoder.encode('<svg xmlns="http://www.w3.org/2000/svg"/>');
  const archive = await packArchive([
    { name: "manifest.json", content: manifest },
    { name: "content/assets.json", content: encoder.encode("[]") },
    { name: path, content: svg },
  ]);
  const tar = gunzipSync(await archive.arrayBuffer());
  const image = tar.subarray(2048, 2560);
  const pathname = [field(image, 345, 500), field(image, 0, 100)].join("/");

  expect(archive.type).toBe("application/gzip");
  expect(field(tar, 0, 100)).toBe("manifest.json");
  expect(tar.subarray(512, 512 + manifest.length)).toEqual(Buffer.from(manifest));
  expect(field(tar.subarray(1024), 0, 100)).toBe("content/assets.json");
  expect(field(image, 257, 263)).toBe("ustar");
  expect(pathname).toBe(path);
  expect(parseInt(field(image, 124, 136), 8)).toBe(svg.length);
  expect(tar.subarray(2560, 2560 + svg.length)).toEqual(Buffer.from(svg));
  expect(tar.subarray(2560 + svg.length).every((byte) => byte === 0)).toBe(true);
  expect(tar.length).toBe(4096);

  const file = new File([archive], "atlas-legado.tar.gz");
  expect(await inspectArchiveSelection([file])).toEqual([file]);
});

test("rejects duplicate and malformed names, or excessive input", async () => {
  const contents = encoder.encode("[]");
  const entry = { name: "manifest.json", content: contents };

  await expect(packArchive([entry, entry])).rejects.toThrow("repetidos");
  await expect(
    packArchive([{ ...entry, name: "media/../figura.svg" }]),
  ).rejects.toThrow("caminho");
  await expect(
    packArchive([{ ...entry, name: `media/${"a".repeat(101)}` }]),
  ).rejects.toThrow("limite TAR");
  await expect(packArchive(Array.from({ length: 2049 }, () => entry))).rejects.toThrow(
    "2.048",
  );
  await expect(
    packArchive([{ ...entry, content: new Uint8Array(32 * 1024 * 1024) }]),
  ).rejects.toThrow("32 MiB");
});

test("honors cancellation without compressing input", async () => {
  await expect(
    packArchive(
      [{ name: "manifest.json", content: encoder.encode("{}") }],
      AbortSignal.abort(),
    ),
  ).rejects.toHaveProperty("name", "AbortError");
});

function field(bytes: Buffer, start: number, end: number) {
  return bytes.subarray(start, end).toString("utf8").split("\0", 1)[0] ?? "";
}
