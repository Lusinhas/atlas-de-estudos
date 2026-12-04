import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";
import { join } from "node:path";

export function evidence() {
  const title = "Saúde e cidadania";
  const text = "2013 Concurso de admissão " + title;
  const sourceUrl = "https://concurso.example.org/temas";

  return {
    key: "tema-institucional",
    kind: "essay",
    number: 2013,
    parent: "instituicao",
    url: sourceUrl,
    before: { title, theme: title, context: [{ type: "paragraph", text: title }] },
    evidence: {
      status: "verified",
      documentSha256: "a".repeat(64),
      pages: [] as number[],
      sourceUrl,
      method: "Conferência da linha no arquivo HTML.",
      medium: "institutional-html",
      record: {
        text,
        title,
        locator: "Tabela de temas, linha de 2013",
        sha256: createHash("sha256").update(text).digest("hex"),
        formatSourceUrl: "https://concurso.example.org/sobre-a-prova",
      },
    },
  };
}

export function generate(root: string, catalog: string, row: unknown) {
  const file = join(catalog, "services/api/data/transcripts/temas.json");
  writeFileSync(file, JSON.stringify([row]));

  return Bun.spawnSync({
    cwd: catalog,
    cmd: [
      process.execPath,
      "scripts/deploy/index.ts",
      "editions",
      "--file-only",
      "--config",
      join(root, "wrangler.json"),
      "--out",
      join(root, "out"),
    ],
  }).exitCode;
}
