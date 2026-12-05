use serde_json::Value;
use worker::{D1Database, D1PreparedStatement, Result};

pub fn replace(
    db: &D1Database,
    id: &str,
    choices: &Value,
    receipt: &str,
) -> Result<(D1PreparedStatement, D1PreparedStatement)> {
    let args = [choices.to_string().into(), id.into(), receipt.into()];
    let owned = "EXISTS(SELECT 1 FROM admin_audit_log WHERE id=?3)";
    let remove = db
        .prepare(format!(
            "DELETE FROM question_choices WHERE question_id=?2 AND {owned}
         AND letter NOT IN (SELECT json_extract(value,'$.letter') FROM json_each(?1))"
        ))
        .bind(&args)?;
    let put = db.prepare(format!(
        "INSERT INTO question_choices(id,question_id,letter,content,position)
         SELECT lower(hex(randomblob(16))),?2,json_extract(value,'$.letter'),
                json_extract(value,'$.content'),CAST(key AS INTEGER)
         FROM json_each(?1) WHERE {owned}
         ON CONFLICT(question_id,letter) DO UPDATE SET content=excluded.content,position=excluded.position,
            asset_id=CASE WHEN content=excluded.content THEN asset_id ELSE NULL END"
    )).bind(&args)?;

    Ok((remove, put))
}
