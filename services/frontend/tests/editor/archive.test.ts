import { expect, test } from "bun:test";
import { gunzipSync, strToU8, zipSync } from "fflate";
import { convert, unpack } from "~/features/editor/transfer/archive";

test("rejects unsupported legacy sections before a request", () => {
  const manifest = {
    format: "atlas-package",
    version: 1,
    files: { lessonEdits: "edit.json" },
  };
  const zip = zipSync({ "manifest.json": strToU8(JSON.stringify(manifest)) });

  expect(() => convert(unpack(zip))).toThrow("lessonEdits");
});

test("imports a legacy archive with its published member names", () => {
  const manifest = {
    format: "atlas-package",
    version: 1,
    files: { institutions: "content/institutions.json" },
  };
  const content = JSON.stringify([{ id: "escola", name: "Escola", shortName: "ESC" }]);
  const packed = convert(
    unpack(
      zipSync({
        "./manifest.json": strToU8(JSON.stringify(manifest)),
        "./content/institutions.json": strToU8(content),
      }),
    ),
  );
  const tar = gunzipSync(packed);
  const text = new TextDecoder();
  const first = text.decode(tar.subarray(0, 100)).replace(/\0+/g, "");
  const second = text.decode(tar.subarray(1024, 1124)).replace(/\0+/g, "");

  expect(first).toBe("manifest.json");
  expect(second).toBe("content/institutions.json");
  expect(text.decode(tar.subarray(1536, 1536 + content.length))).toBe(content);
});
