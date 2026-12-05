import { expect, test } from "bun:test";
import { gunzipSync, strToU8, zipSync } from "fflate";
import { convert, unpack } from "../src/features/editor/transfer/archive";
import { search } from "../src/features/search/query/model";

test("retains per-kind destinations for identically titled results", async () => {
  const data = {
    lessons: [{ id: "l", title: "Fusão", courseSlug: "fisica", urlSlug: "fusao" }],
    questions: [{ id: "q", statementPreview: "Fusão" }],
    essays: [{ id: "e", title: "Fusão" }],
  };
  const results = await search(
    "fusão",
    async (path) => {
      expect(new URL(path, "https://atlas.test").searchParams.get("search")).toBe(
        "fusão",
      );
      return Response.json(data);
    },
    3,
  );

  expect(results.map((item) => item.href)).toEqual([
    "/aulas/fisica/fusao",
    "/questoes/q",
    "/redacoes/e",
  ]);
});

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
