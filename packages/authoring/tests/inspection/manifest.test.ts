import { expect, test } from "bun:test";
import { inspectArchiveSelection } from "../../src";
import { archive, manifest } from "./fixture";

const filename = "atlas-00002-lessons.tar.gz";
const data = manifest(2, "lessons");

test("requires a bounded initial manifest in a volume", async () => {
  const missing = archive(filename, data, "content/lessons.json");
  const large = archive(filename, { ...data, field: "x".repeat(513) });
  const other = archive(filename, {
    ...data,
    files: { exams: "content/exams.json" },
  });

  await expect(inspectArchiveSelection([missing])).rejects.toThrow("manifesto");
  await expect(inspectArchiveSelection([large])).rejects.toThrow("512 bytes");
  await expect(inspectArchiveSelection([other])).rejects.toThrow("seção");
});

test("stops before scanning the remainder of a large compressed file", async () => {
  const random = new Uint8Array(256 * 1024);

  for (let offset = 0; offset < random.length; offset += 65536) {
    crypto.getRandomValues(random.subarray(offset, offset + 65536));
  }

  const source = archive(filename, data, "manifest.json", random);
  const file = new MeasuredFile([source], filename);

  await inspectArchiveSelection([file]);

  expect(file.size).toBeGreaterThan(65536);
  expect(file.end).toBeGreaterThan(2);
  expect(file.end).toBeLessThanOrEqual(65536);
});

test("limits compressed header input even when no TAR bytes are produced", async () => {
  const original = archive(filename, data);
  const gzip = new Uint8Array(await original.arrayBuffer());
  const header = gzip.slice(0, 10);
  header[3] = 16;

  const comment = new Uint8Array(65536).fill(42);
  const longHeader = new MeasuredFile(
    [header, comment, new Uint8Array(1), gzip.slice(10)],
    filename,
  );

  await expect(inspectArchiveSelection([longHeader])).rejects.toThrow();
  expect(longHeader.end).toBeLessThanOrEqual(65536);
});

test("honors cancellation before reading files", async () => {
  const file = archive(filename, data);
  const signal = AbortSignal.abort(new Error("Leitura cancelada."));

  await expect(inspectArchiveSelection([file], { signal })).rejects.toThrow(
    "cancelada",
  );
});

class MeasuredFile extends File {
  end = 0;

  override slice(start?: number, end?: number, type?: string) {
    this.end = Math.max(this.end, end ?? this.size);

    return super.slice(start, end, type);
  }
}
