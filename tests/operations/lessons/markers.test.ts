import { expect, test } from "bun:test";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

test("a revisão corrige o contador da fonte sem deslocar o exercício seguinte", () => {
  const dir = mkdtempSync(join(tmpdir(), "atlas-referencias-"));
  const path = "content/lessons.json";
  const content = [
    { type: "heading", level: 3, text: "1", id: "fonte-antiga" },
    { type: "paragraph", role: "note", text: "Fonte de leitura" },
    { type: "source", text: "Fonte de leitura", url: "https://example.org/aula" },
    { type: "paragraph", role: "question", text: "Quanto vale x²+1 para x=1?" },
    { type: "heading", level: 3, text: "2", id: "segunda-parte" },
    { type: "paragraph", role: "body", text: "Segundo caso do problema." },
  ];

  try {
    mkdirSync(join(dir, "content"));
    writeFileSync(
      join(dir, "lessons.ndjson"),
      '{"sourceKey":"aula","courseSlug":"matematica"}',
    );
    writeFileSync(
      join(dir, "manifest.json"),
      JSON.stringify({
        lessonEdits: 1,
        files: { lessons: path },
      }),
    );
    writeFileSync(
      join(dir, path),
      JSON.stringify([
        {
          sourceKey: "aula",
          before: "a".repeat(64),
          content,
        },
      ]),
    );
    execFileSync("zip", ["-q", "origem.zip", "manifest.json", path], { cwd: dir });
    const script = new URL("../../../scripts/lessons/index.ts", import.meta.url)
      .pathname;
    execFileSync("bun", [script, "origem.zip", "aulas.zip", "lessons.ndjson"], {
      cwd: dir,
    });
    const read = (field: string) =>
      JSON.parse(
        execFileSync("unzip", ["-p", "aulas.zip", field], { cwd: dir }).toString(),
      );
    const result = read(path)[0].content;

    expect(result.length).toBe(content.length);
    expect(result[0]).toEqual({ ...content[0], text: "" });
    expect(result.slice(1, 3)).toEqual(content.slice(1, 3));
    expect(result[3].role).toBe("question");
    expect(result.slice(4)).toEqual(content.slice(4));
    const previous = structuredClone(result);
    previous[0].text = "1";
    const hash = createHash("sha256").update(JSON.stringify(previous)).digest("hex");
    expect(read("manifest.json").lessonBases.aula).toContain(hash);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
