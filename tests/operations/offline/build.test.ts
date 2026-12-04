import { expect, test } from "bun:test";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

test("o leitor gera recursos estáveis fora de public, da raiz ou do serviço", () => {
  using first = new OfflineAssets();
  using second = new OfflineAssets();
  const web = resolve("services/web");
  const left = first.compile(process.cwd());
  const right = second.compile(web);

  expect(left).toEqual(right);
  expect(left.files).toContain("estudo-offline.js");
  expect(left.files).toContain("caderno/sem-rede/leitor.html");
  expect(left.inputs).toContain(join(web, "data/offline/reader.html"));

  for (const file of left.files) {
    expect(existsSync(join(web, "public", file))).toBe(false);
    expect(readFileSync(join(first.out, file))).toEqual(
      readFileSync(join(second.out, file)),
    );
  }
});

class OfflineAssets {
  readonly out = mkdtempSync(join(tmpdir(), "atlas-offline-test-"));

  compile(cwd: string): { files: string[]; inputs: string[] } {
    const command = Bun.spawnSync({
      cwd,
      cmd: [process.execPath, resolve("scripts/offline/index.ts"), this.out],
    });
    expect(command.exitCode, command.stderr.toString()).toBe(0);

    return JSON.parse(command.stdout.toString());
  }

  [Symbol.dispose]() {
    rmSync(this.out, { recursive: true, force: true });
  }
}
