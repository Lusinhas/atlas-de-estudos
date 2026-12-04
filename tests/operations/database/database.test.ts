import { Database } from "bun:sqlite";
import { expect, test } from "bun:test";
import { Deployment, migrate, seedDatabase } from "../fixtures";

const generatedId = "6950db2f-bb0f-5eaf-ad05-76a1fd88a622";
const seedId = "10000000-0000-4000-8000-000000000001";

test.each([false, true])("reitera carga e reconciliação, seed=%s", (seed) => {
  using fixture = new Deployment();
  using db = new Database(":memory:");
  migrate(db);

  if (seed) {
    seedDatabase(db);
  }

  addPrivateRows(db);
  fixture.generate("--replace");
  fixture.apply(db);
  const expected = seed ? seedId : generatedId;
  const institution = db.query("SELECT id FROM institutions WHERE slug='enem'");
  expect(institution.get()).toEqual({ id: expected });

  if (seed) {
    db.run("UPDATE exams SET institution_id=?", [generatedId]);
  } else {
    seedDatabase(db);
  }

  fixture.apply(db);
  expect(institution.get()).toEqual({ id: expected });
  expect(db.query("SELECT institution_id AS id FROM exams").get()).toEqual({
    id: expected,
  });
  expect(db.query("SELECT username FROM admin_users").all()).toEqual([
    { username: "tutora" },
  ]);
  expect(db.query("SELECT ciphertext, deleted_at FROM vault_records").all()).toEqual([
    { ciphertext: "cifra", deleted_at: "ontem" },
  ]);

  const verified = fixture.verify("--skip-r2");
  expect(verified.status, verified.stderr).toBe(0);
  expect(JSON.parse(verified.stdout)).toMatchObject({ issues: [], totalIssues: 0 });
});

function addPrivateRows(db: Database) {
  db.run(`INSERT INTO vault_records VALUES
    ('cofre','notas','n','cifra','iv',2,'hoje','ontem','aparelho','hoje')`);
  db.run(
    "INSERT INTO admin_users(id,username,created_at) VALUES ('a','tutora','hoje')",
  );
}
