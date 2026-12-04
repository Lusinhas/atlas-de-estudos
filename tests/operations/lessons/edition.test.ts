import { expect, test } from "bun:test";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const script = new URL("../../../scripts/lessons/index.ts", import.meta.url).pathname;
const path = "content/lessons.json";

test("o pacote marca os fatores comuns e mantém a citação e a seleção do editor", () => {
  const dir = mkdtempSync(join(tmpdir(), "atlas-aulas-"));

  try {
    const original = prepare(dir);
    const run = (input: string, output: string) =>
      execFileSync("bun", [script, input, output, "lessons.ndjson"], { cwd: dir });
    run("input.zip", "review.zip");
    run("review.zip", "second.zip");
    const [review, survey] = entry(dir, "review.zip", path);

    expect(review.content[0].tex).toContain("\\cancel{9}");
    expect(review.content[1]).toEqual(original[1]);
    expect(review.content[2].text).toContain("\\(");
    expect(review.content[3].text).toContain("3,\\,4");
    expect(review.content[4]).toEqual(original[4]);
    expect(review.content[5].text).toContain("\\mathrm{a},2");
    expect(survey.content[0].text).toContain("\\div 80=25");
    expect(review.bankExamples).toBeUndefined();
    expect(entry(dir, "second.zip", path)).toEqual([review, survey]);
    const digest = createHash("sha256").update(JSON.stringify(original)).digest("hex");
    expect(entry(dir, "review.zip", "manifest.json").lessonBases.rota).toEqual([
      digest,
    ]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

function prepare(dir: string) {
  mkdirSync(join(dir, "content"));
  const content = [
    { type: "formula", tex: "\\frac{27}{99}=\\frac{3}{11}", display: true },
    { type: "quote", text: "P(x)=(x−2)².", attribution: "Texto da prova." },
    { type: "paragraph", role: "body", text: "No cálculo aparece x²+1=0." },
    {
      type: "paragraph",
      role: "body",
      text: "O vetor normal n=(3,4) é perpendicular à reta.",
    },
    {
      type: "paragraph",
      role: "body",
      text: "Veja o período 1939–1945 e a data 21/04/2021.",
    },
    { type: "paragraph", role: "body", text: "Compare pKa₂−pKa₁." },
  ];
  const record = {
    sourceKey: "rota",
    before: "a".repeat(64),
    content,
    bankExamples: {},
  };
  const header = {
    format: "atlas-package",
    version: 1,
    lessonEdits: 1,
    files: { lessons: path },
  };

  const survey = {
    ...record,
    sourceKey: "amostra",
    content: [{ type: "paragraph", role: "body", text: "Foram 20 ÷ 80 = 25%." }],
  };
  writeFileSync(join(dir, path), JSON.stringify([record, survey]));
  writeFileSync(join(dir, "manifest.json"), JSON.stringify(header));
  writeFileSync(
    join(dir, "lessons.ndjson"),
    [
      JSON.stringify({ sourceKey: "rota", courseSlug: "matematica" }),
      JSON.stringify({ sourceKey: "amostra", courseSlug: "sociologia" }),
    ].join("\n"),
  );
  execFileSync("zip", ["-q", "input.zip", "manifest.json", path], { cwd: dir });

  return content;
}

function entry(dir: string, archive: string, field: string) {
  return JSON.parse(
    execFileSync("unzip", ["-p", archive, field], { cwd: dir }).toString(),
  );
}
