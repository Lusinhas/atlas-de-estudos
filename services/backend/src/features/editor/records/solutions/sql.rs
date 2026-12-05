use serde_json::Value;
use worker::{D1Database, D1PreparedStatement, Result};

pub(in crate::features::editor::records) fn replace(
    db: &D1Database,
    id: &str,
    solution: &Value,
    receipt: &str,
    now: &str,
) -> Result<D1PreparedStatement> {
    let owned = "EXISTS(SELECT 1 FROM admin_audit_log WHERE id=?2)";
    if solution.is_null() {
        return db
            .prepare(format!(
                "DELETE FROM question_solutions WHERE question_id=?1 AND {owned}"
            ))
            .bind(&[id.into(), receipt.into()]);
    }

    db.prepare(format!(
        "INSERT INTO question_solutions(id,question_id,title,steps,why,parts,
         source_provider,source_url,source_page,author,kind,created_at)
         SELECT lower(hex(randomblob(16))),?1,?3->>'title',?3->'steps',?3->>'why',
           ?3->'parts',?3->>'sourceProvider',?3->>'sourceUrl',?3->>'sourcePage',
           ?3->>'author',coalesce(?3->>'kind','editorial'),?4 WHERE {owned}
         ON CONFLICT(question_id) DO UPDATE SET title=excluded.title,steps=excluded.steps,
           why=excluded.why,parts=excluded.parts,source_provider=excluded.source_provider,
           source_url=excluded.source_url,source_page=excluded.source_page,
           author=excluded.author,kind=excluded.kind"
    )).bind(&[id.into(), receipt.into(), solution.to_string().into(), now.into()])
}
