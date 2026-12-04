import { Database } from "bun:sqlite";
import { expect, test } from "bun:test";
import { Deployment, migrate } from "../fixtures";
import { generate, restore } from "../solutions/fixture";
import { entries, first } from "./catalog";
import { addLegacy, protect, read } from "./state";

test.each(["incremental", "integral"])(
  "%s atualiza contas do Atlas, preserva edições e aceita a versão nova na conferência anterior",
  (mode) => {
    using job = new Deployment();
    using db = new Database(":memory:");
    migrate(db);
    const sport = first("unicamp");
    const paired = entries("uerj");
    const pending = first("ita");
    addLegacy(job, sport);
    job.generate("--local");
    job.apply(db);
    const legacy = read(db, sport.sourceKey);
    expect(legacy.steps).toEqual(sport.original.steps);
    expect(legacy.status).toBe("pending");
    restore(db, legacy.id, sport.before);
    const files = generate(job, mode);
    const apply = () => {
      for (const sql of files) {
        db.exec(sql);
      }
    };
    apply();

    const approved = paired.map((item) => read(db, item.sourceKey));
    const staged = read(db, pending.sourceKey);
    expect(approved.map((row) => row.steps)).toEqual(
      paired.map((item) => item.original.steps),
    );
    expect(approved.every((row) => row.status === "verified")).toBe(true);

    for (const item of entries("ita")) {
      expect(read(db, item.sourceKey).steps).toEqual(item.original.steps);
    }

    expect(staged.steps).toEqual(pending.original.steps);
    db.query(`UPDATE questions SET statement='[]',
      metadata=json_set(metadata,'$.transcription',json('{"status":"pending"}'))
      WHERE id=?`).run(staged.question);
    restore(db, staged.id, pending.before);
    apply();
    expect(read(db, pending.sourceKey).steps).toEqual(pending.original.steps);
    expect(read(db, pending.sourceKey).status).toBe("pending");
    expect(read(db, sport.sourceKey)).toEqual(legacy);

    protect(
      db,
      approved.map((row) => row.question),
    );

    for (const item of paired) {
      restore(db, read(db, item.sourceKey).id, item.before);
    }

    db.query("UPDATE question_solutions SET author=? WHERE id=?").run(
      "Autoria revisada",
      staged.id,
    );
    apply();
    expect(paired.map((item) => read(db, item.sourceKey))).toEqual(approved);
    apply();
    expect(paired.map((item) => read(db, item.sourceKey))).toEqual(approved);
    expect(read(db, pending.sourceKey).status).toBe("pending");
    expect(
      db.query("SELECT author FROM question_solutions WHERE id=?").values(staged.id),
    ).toEqual([["Autoria revisada"]]);
  },
  150_000,
);
