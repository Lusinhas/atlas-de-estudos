import { expect, test } from "bun:test";
import {
  batchLimit,
  compressedBound,
  packedEntry,
  volumeBatches,
} from "../../src/pages/editor/archives/batches/plan";
import { TarBatch } from "../../src/pages/editor/archives/batches/tar";
import { part } from "../archives";

test("batch boundaries include tar headers, block padding and the final two blocks", () => {
  const volumes = Array.from({ length: 1112 }, (_, index) => ({
    ...part,
    number: index + 1,
    bytes: 512 * 1024,
  }));
  const batches = volumeBatches(volumes);

  expect(batches.flat().map((item) => item.number)).toEqual(
    volumes.map((item) => item.number),
  );
  expect(batches.length).toBeLessThan(25);

  for (const batch of batches) {
    const bound = batch.reduce(
      (total, item) => total + packedEntry(compressedBound(item.bytes)),
      1024,
    );
    expect(bound).toBeLessThanOrEqual(batchLimit);
  }
});

test("tar keeps every compressed byte and rejects an oversized addition", async () => {
  const archive = new TarBatch();
  const gzip = new Uint8Array(Bun.gzipSync("volume"));
  archive.add(part.filename, new Blob([gzip]));
  archive.add("second.tar.gz", new Blob([gzip]));
  const bytes = await archive.finish().bytes();
  const decode = new TextDecoder();
  const boundary = packedEntry(gzip.byteLength);

  expect(decode.decode(bytes.subarray(0, part.filename.length))).toBe(part.filename);
  expect(bytes.subarray(512, 512 + gzip.byteLength)).toEqual(gzip);
  expect(decode.decode(bytes.subarray(boundary, boundary + 13))).toBe("second.tar.gz");
  expect(bytes.subarray(boundary + 512, boundary + 512 + gzip.byteLength)).toEqual(
    gzip,
  );
  expect(bytes.subarray(-1024).every((value) => value === 0)).toBe(true);
  expect(() => archive.add("../outside", new Blob())).toThrow();
  expect(() => archive.add("big.gz", new Blob([new Uint8Array(batchLimit)]))).toThrow(
    "32 MiB",
  );
});
