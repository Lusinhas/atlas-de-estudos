import { expect, test } from "bun:test";
import { gunzipSync, strToU8, zipSync } from "fflate";
import { convert, unpack } from "~/features/editor/transfer/archive";

test("rejects unsupported legacy sections before a request", async () => {
  const manifest = {
    format: "atlas-package",
    version: 1,
    files: { lessonEdits: "edit.json" },
  };
  const zip = zipSync({ "manifest.json": strToU8(JSON.stringify(manifest)) });

  await expect(unpack(zip).then(convert)).rejects.toThrow("lessonEdits");
});

test("imports a legacy archive with its published member names", async () => {
  const manifest = {
    format: "atlas-package",
    version: 1,
    files: { institutions: "content/institutions.json" },
  };
  const content = JSON.stringify([{ id: "escola", name: "Escola", shortName: "ESC" }]);
  const members = await unpack(
    zipSync({
      "./manifest.json": strToU8(JSON.stringify(manifest)),
      "./content/institutions.json": strToU8(content),
    }),
  );
  const tar = gunzipSync(await convert(members));
  const text = new TextDecoder();
  const first = text.decode(tar.subarray(0, 100)).replace(/\0+/g, "");
  const second = text.decode(tar.subarray(1024, 1124)).replace(/\0+/g, "");

  expect(first).toBe("manifest.json");
  expect(second).toBe("content/institutions.json");
  expect(text.decode(tar.subarray(1536, 1536 + content.length))).toBe(content);
});

test("rejects member names that escape the package", async () => {
  const zip = zipSync({ "content/../manifest.json": strToU8("{}") });

  await expect(unpack(zip)).rejects.toThrow("Nome de arquivo inválido");
});
