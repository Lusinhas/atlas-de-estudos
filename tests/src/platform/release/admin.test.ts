import { afterAll, beforeAll, expect, test } from "bun:test";
import { mkdtemp, readFile, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { root } from "@scripts/local/config";
import { database } from "./database";

const email = "d'angelo@example.invalid";
const username = "editor";
let temporary = "";
let path = "";
let sql = "";

async function plan() {
  const child = Bun.spawn([process.execPath, "scripts/index.ts", "admin-plan"], {
    cwd: root,
    env: {
      ...Bun.env,
      ATLAS_ADMIN_EMAIL: email,
      ATLAS_ADMIN_USER: username,
      ATLAS_ADMIN_SQL: path,
    },
    stdout: "ignore",
    stderr: "ignore",
  });
  return child.exited;
}

beforeAll(async () => {
  temporary = await mkdtemp(join(tmpdir(), "atlas-first-admin-"));
  path = join(temporary, "accounts.sql");
  expect(await plan()).toBe(0);
  sql = await readFile(path, "utf8");
});

afterAll(async () => {
  await rm(temporary, { recursive: true, force: true });
});

test("o plano privado cria identidades verificadas e senhas independentes uma vez", async () => {
  using db = await database();
  expect((await stat(path)).mode & 0o777).toBe(0o600);
  expect(await plan()).not.toBe(0);
  expect((await readFile(path, "utf8")) === sql).toBe(true);
  db.exec(sql);
  db.exec(sql);

  const query = db.query<{ verified: number; hashes: number; identities: number }, []>(
    `SELECT email_verified AS verified,
       student_users.password_hash <> admin_users.password_hash AS hashes,
       student_users.id <> admin_users.id AS identities
     FROM student_users,admin_users WHERE role='admin'`,
  );
  expect(query.all()).toEqual([{ verified: 1, hashes: 1, identities: 1 }]);
});

test("um endereço público já cadastrado conserva o cargo e todos os acessos", async () => {
  using db = await database();
  db.query("INSERT INTO student_users(id,email,password_hash) VALUES(?,?,?)").run(
    crypto.randomUUID(),
    email.toUpperCase(),
    "existing",
  );
  db.exec(sql);

  expect(db.query("SELECT role,email_verified FROM student_users").all()).toEqual([
    { role: "student", email_verified: 0 },
  ]);
  expect(db.query("SELECT COUNT(*) AS n FROM admin_users").get()).toEqual({ n: 0 });
});

test("um editor legado conserva sua identidade ao criar o administrador", async () => {
  using db = await database();
  const id = crypto.randomUUID();
  db.query(`INSERT INTO admin_users(id,username,password_hash,created_at)
    VALUES(?,?,?,datetime('now'))`).run(id, "operador", "existing");
  db.exec(sql);

  expect(db.query("SELECT id,username FROM admin_users").all()).toEqual([
    { id, username: "operador" },
  ]);
  expect(db.query("SELECT role FROM student_users").all()).toEqual([{ role: "admin" }]);
});

test("um nome editorial desativado impede criar uma instalação sem acesso ao modo aberto", async () => {
  using db = await database();
  db.query(`INSERT INTO admin_users(id,username,password_hash,created_at,disabled)
    VALUES(?,?,?,datetime('now'),1)`).run(crypto.randomUUID(), username, "existing");
  db.exec(sql);

  expect(db.query("SELECT disabled FROM admin_users").all()).toEqual([{ disabled: 1 }]);
  expect(db.query("SELECT COUNT(*) AS n FROM student_users").get()).toEqual({ n: 0 });
});
