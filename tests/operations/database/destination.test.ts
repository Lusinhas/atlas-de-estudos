import { expect, test } from "bun:test";
import { cli, Deployment, writeSource } from "../fixtures";

test("D1 usa o binding DB local e respeita a seleção explícita no plano remoto", () => {
  using fixture = new Deployment();

  expect(fixture.generate("--local")).toMatchObject({ database: "DB", local: true });
  expect(fixture.generate("--remote", "--database", "outro")).toMatchObject({
    database: "outro",
    local: false,
  });
});

test.each([
  ["  arquivo-da-turma ", "arquivo-da-turma"],
  [" ", "atlas-assets"],
])("a mídia registra o bucket configurado no relatório", (configured, expected) => {
  using fixture = new Deployment();
  writeSource(fixture.archive);
  const result = cli("deploy:r2", fixture.archive.root, fixture.out, ["--dry-run"], {
    R2_BUCKET: configured,
  });

  expect(result.status, result.stderr).toBe(0);
  expect(JSON.parse(result.stdout)).toMatchObject({ bucket: expected, dryRun: true });
});
