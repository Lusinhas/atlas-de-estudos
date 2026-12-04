import type { Database } from "bun:sqlite";
import { dividedCourse, type Division } from "./catalog";
import { DivisionPackage } from "./package";

export function dividedSource() {
  const pair = dividedCourse();
  const job = new DivisionPackage(pair);
  const [parent, child] = pair.parts;
  const next = "aula-posterior";

  return { job, pair, parent, child, next };
}

export function seedDivision(db: Database, pair: Division) {
  const [parent] = pair.parts;
  const previous = { ...parent, ...pair.before[0] };
  db.query(`INSERT INTO courses (id,slug,title,area,created_at)
    VALUES('curso',?,'Matemática','exatas','2020')`).run(pair.course);
  db.exec(`INSERT INTO modules (id,course_id,slug,title,created_at)
    VALUES('modulo','curso','modulo','Módulo','2020')`);
  const lesson = db.query(`INSERT INTO lessons
    (id,source_key,slug,module_id,title,subtitle,kind,content,position,created_at)
    VALUES(?,?,?,'modulo',?,?,?,?,?,'2020')`);
  lesson.run(
    parent.id,
    parent.sourceKey,
    parent.slug,
    previous.title,
    previous.subtitle ?? null,
    previous.kind,
    JSON.stringify(previous.content),
    4,
  );
  lesson.run(
    "posterior",
    "aula-posterior",
    "aula-posterior",
    "Posterior",
    null,
    previous.kind,
    "[]",
    5,
  );
  const member = db.query("INSERT INTO course_lessons VALUES('curso',?,?)");
  member.run(parent.id, 3);
  member.run("posterior", 4);
}
