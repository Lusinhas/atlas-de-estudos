import { createHash } from "node:crypto";
import { join } from "node:path";
import type { Extracted, Page } from "../model";
import { type Art, locations } from "../output";

export async function storeResults(
  path: string,
  entries: object[],
  questions: Extracted[],
  art: Art[],
  pages: Page[],
) {
  const files: Record<string, string> = {};
  const evidence = questions.map((item) => ({
    number: item.number,
    label: item.label,
    context: locations(item.context),
    statement: locations(item.statement),
    choices: item.choices.map((c) => ({ letter: c.letter, lines: locations(c.lines) })),
    parts: item.parts.map((p) => ({ label: p.label, lines: locations(p.lines) })),
  }));

  for (const entry of art) {
    if (entry.image) {
      files[`media/${entry.image.filename}`] = entry.image.sha256;
    }
  }

  const contents = [
    ["questions.ndjson", entries.map((r) => `${JSON.stringify(r)}\n`).join("")],
    [
      "evidence.json",
      JSON.stringify({
        questions: evidence,
        images: art,
        ocrPages: pages.filter((p) => p.ocr).map((p) => p.number),
      }),
    ],
  ] as const;

  for (const [name, value] of contents) {
    await Bun.write(join(path, name), value);
    files[name] = createHash("sha256").update(value).digest("hex");
  }

  return files;
}
