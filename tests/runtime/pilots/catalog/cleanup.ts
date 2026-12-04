import type { Database } from "../../editor";
import { lessonKey } from "./lesson";
import { circuit, interest } from "./surfaces";

export async function clean(db: Database) {
  const institution = "SELECT id FROM institutions WHERE slug='ita'";
  const exams = `SELECT id FROM exams WHERE institution_id IN (${institution})`;
  const questions = `SELECT id FROM questions WHERE exam_id IN (${exams})`;
  const courses = "SELECT id FROM courses WHERE slug IN ('matematica','fisica')";
  const account = "SELECT id FROM admin_users WHERE username='edicao-integracao'";

  await db.batch([
    db.prepare(`DELETE FROM question_solutions WHERE question_id IN (${questions})`),
    db.prepare(`DELETE FROM question_choices WHERE question_id IN (${questions})`),
    db.prepare(`DELETE FROM questions WHERE exam_id IN (${exams})`),
    db.prepare(`DELETE FROM exams WHERE id IN (${exams})`),
    db.prepare(`DELETE FROM essay_prompts WHERE institution_id IN (${institution})`),
    db.prepare("DELETE FROM institutions WHERE slug='ita'"),
    db.prepare("DELETE FROM lesson_studies WHERE source_key=?").bind(lessonKey),
    db
      .prepare("DELETE FROM lessons WHERE source_key IN (?,?,?)")
      .bind(lessonKey, interest, circuit),
    db.prepare(`DELETE FROM modules WHERE course_id IN (${courses})`),
    db.prepare("DELETE FROM courses WHERE slug IN ('matematica','fisica')"),
    db.prepare(`DELETE FROM admin_sessions WHERE admin_id IN (${account})`),
    db.prepare(`DELETE FROM admin_audit_log WHERE admin_id IN (${account})`),
    db.prepare("DELETE FROM admin_users WHERE username='edicao-integracao'"),
  ]);
}
