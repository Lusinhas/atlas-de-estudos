import { expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { layout, scriptDirectories, suiteDirectories } from "@scripts/verify/layout";
import { separation } from "@scripts/verify/spacing";

function verify(paths: string[], needsIndex: boolean) {
  const root = mkdtempSync(join(tmpdir(), "atlas-layout-"));

  try {
    for (const path of paths) {
      const file = join(root, path);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, "");
    }

    const issues: string[] = [];
    layout(root, issues, () => needsIndex);

    return issues.map((issue) => issue.replace(root, "suite"));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

test("os testes e suas imagens locais pertencem à árvore de suítes", () => {
  expect(
    suiteDirectories([
      "tests/playwright.config.ts",
      "tests/bun.lock",
      "tests/suites/features/exams/archive.spec.ts",
      "tests/suites/features/exams/snapshots/celular/instituicoes-uma.png",
    ]),
  ).toEqual([]);

  expect(
    suiteDirectories([
      "tests/exams/archive.spec.ts",
      "tests/exams/snapshots/instituicoes-uma.png",
    ]),
  ).toEqual(["Mova tests/exams/ para dentro de tests/suites/."]);
});

test("as fontes operacionais ficam em scripts/src junto de seu domínio", () => {
  expect(
    scriptDirectories([
      "scripts/package.json",
      "scripts/bun.lock",
      "scripts/src/index.ts",
      "scripts/src/workers/config.ts",
      "services/frontend/scripts/index.ts",
    ]),
  ).toEqual([]);
  expect(
    scriptDirectories([
      "scripts/index.ts",
      "scripts/local/config.ts",
      "scripts/tool.mjs",
      "scripts/serve.sh",
    ]),
  ).toHaveLength(4);
});

test("a dispensa de índice não permite misturar cenários e subdiretórios", () => {
  const issues = verify(["index.ts", "region.ts", "dom/text.ts"], false);

  expect(issues).toEqual(["suite precisa agrupar seus módulos por responsabilidade."]);
});

test("suítes descobertas pelo executor podem agrupar testes sem índices", () => {
  expect(verify(["capture/region.spec.ts", "catalog/phase.test.ts"], false)).toEqual(
    [],
  );
  expect(verify(["capture/region.spec.ts"], true)).toEqual([
    "suite/capture precisa de uma entrada de módulo.",
    "suite precisa de uma entrada de módulo.",
  ]);
});

test("pastas que guardam apenas capturas geradas não contam como módulos", () => {
  expect(verify(["index.ts", "region.ts", "snapshots/reader/page.png"], true)).toEqual(
    [],
  );
});

test("três diretórios comportam fontes e um quarto nível de código é recusado", () => {
  expect(verify(["features/course/reading/page.ts"], false)).toEqual([]);
  expect(verify(["features/course/reading/chapter/page.ts"], false)).toEqual([
    "suite/features/course/reading ultrapassa três níveis com módulos nos subdiretórios.",
  ]);
});

test("o verificador distingue propriedades compostas de uma definição simples", () => {
  const fields = ['"id": {"type": "string"}', '"url": {"type": "string"}'];

  expect(separation(fields.join(", "), "models.rs")).toHaveLength(1);
  expect(separation(fields.join(",\n"), "models.rs")).toEqual([]);
});
