import { expect, test } from "bun:test";
import { inspect } from "../../src/admin/media/inspect";

test("a assinatura reconhece os offsets binários de WebP, PNG e AVIF", () => {
  const webp = new Uint8Array([82, 73, 70, 70, 195, 169, 0, 0, 87, 69, 66, 80]);
  const avif = new Uint8Array([195, 169, 0, 0, 102, 116, 121, 112, 97, 118, 105, 102]);
  const png = new Uint8Array(24);
  png.set([137, 80, 78, 71, 13, 10, 26, 10, 195, 169, 0, 0, 73, 72, 68, 82]);

  expect(inspect(webp).mime).toBe("image/webp");
  expect(inspect(avif).mime).toBe("image/avif");
  expect(inspect(png).mime).toBe("image/png");
});

test("FLAC exige o primeiro bloco STREAMINFO completo", () => {
  const file = new Uint8Array(42);
  file.set([102, 76, 97, 67, 128, 0, 0, 34]);

  expect(inspect(file).mime).toBe("audio/flac");
  expect(() => inspect(file.subarray(0, 41))).toThrow();
  file[4] = 1;
  expect(() => inspect(file)).toThrow();
});
