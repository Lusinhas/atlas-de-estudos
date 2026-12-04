import { expect, test } from "bun:test";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { loadRootEnv } from "../../src/environment";

test("variáveis externas têm precedência sobre o arquivo do projeto", () => {
  const root = mkdtempSync(join(tmpdir(), "atlas-variables-"));
  const environment: NodeJS.ProcessEnv = { R2_BUCKET: "externo" };

  try {
    writeFileSync(join(root, ".env"), 'R2_BUCKET=local\nCONTENT_SOURCE="pasta um"\n');
    loadRootEnv(root, environment);

    expect(environment.CONTENT_SOURCE).toBe("pasta um");
    expect(environment.R2_BUCKET).toBe("externo");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
