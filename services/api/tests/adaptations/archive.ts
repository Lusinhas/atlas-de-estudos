import { tar, utf8 } from "../../src/admin/transfer/archive";

export async function selection(
  edit: Record<string, unknown> | Record<string, unknown>[],
  lessonBases?: unknown,
) {
  const path = "content/lessons.json";
  const manifest = {
    format: "atlas-package",
    version: 1,
    lessonEdits: 1,
    files: { lessons: path },
    lessonBases,
  };
  const entries = new Map([
    ["manifest.json", utf8.encode(JSON.stringify(manifest))],
    [path, utf8.encode(JSON.stringify(Array.isArray(edit) ? edit : [edit]))],
  ]);
  const file = await new Response(tar(entries)).blob();
  const form = new FormData();
  form.set("file", file, "revisao.tar.gz");

  return form;
}
