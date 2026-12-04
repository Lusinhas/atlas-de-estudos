import { expect, test } from "bun:test";
import { createStatement } from "../../src/admin/account";
import { options } from "../../src/admin/command/options";

test("insere uma credencial Argon2id com parâmetros aceitos pelo Worker", async () => {
  const password = "sorvete com castanhas";
  const sql = await createStatement("Coordenador", password);
  const hash = sql.match(/'(\$argon2id\$[^']+)'/u)?.[1] ?? "";

  expect(hash).toStartWith("$argon2id$v=19$m=19456,t=2,p=1$");
  expect(await Bun.password.verify(password, hash)).toBe(true);
  expect(sql).not.toContain(password);
});

test("valida o nome e o tamanho da senha antes de emitir SQL", async () => {
  await expect(createStatement("  ", "123456789012")).rejects.toThrow(/usuário/);
  await expect(createStatement("coord", "curta")).rejects.toThrow(/senha/);
});

test("distingue o destino da criação e a origem da senha", () => {
  expect(options(["--local", "--username=coord", "--password-stdin"])).toMatchObject({
    local: true,
    database: "DB",
    username: "coord",
    "password-stdin": true,
  });
  expect(options(["--database=alunos"]).database).toBe("alunos");
  expect(() => options(["--local", "--remote"])).toThrow(/destino/);
});
