use serde_json::{Value, json};

use crate::models::editor::records::Section;
use crate::queries::editor::content::lesson;
use crate::services::editor::fields::decode;
use atlas_infrastructure::queries::Db;
use atlas_interface::models::{Failure, Result};

pub(crate) async fn detail(db: &Db, s: Section, id: &str) -> Result<Value> {
    let sql = format!(
        "SELECT t.*,r.revision AS revision FROM {} t LEFT JOIN
        editorial_revisions r ON r.resource=? AND r.id=t.id WHERE t.id=?",
        s.table
    );
    let mut row = decode(
        &db.one(&sql, &[json!(s.name), json!(id)])
            .await?
            .ok_or_else(Failure::missing)?,
    );

    if row["revision"].is_null() {
        row["revision"] = json!(atlas_infrastructure::services::crypto::hash(
            row.to_string().as_bytes()
        ));
    }

    match s.name {
        "questions" => question(db, id, &mut row).await?,
        "lessons" => row["check"] = lesson::read(db, &row).await?,
        "courses" | "areas" => {
            row["iconAsset"] = preview(db, &row["iconAssetId"]).await?
        }
        _ => {}
    }

    Ok(row)
}

async fn question(db: &Db, id: &str, row: &mut Value) -> Result<()> {
    row["choices"] = children(db, id, "question_choices", "position,letter").await?;
    row["solutions"] = children(db, id, "question_solutions", "created_at,id").await?;
    row["solution"] = row["solutions"][0].clone();
    row["hints"] = row["metadata"]["hints"]
        .as_array()
        .map_or(json!([]), |a| json!(a));

    Ok(())
}

async fn preview(db: &Db, id: &Value) -> Result<Value> {
    if id.is_null() {
        return Ok(Value::Null);
    }

    let sql =
        "SELECT id,key,alt,mime,'/api/assets/'||key AS url FROM assets WHERE id=?";
    let asset = db.one(sql, std::slice::from_ref(id)).await?;

    Ok(asset.unwrap_or(Value::Null))
}

async fn children(db: &Db, id: &str, table: &str, order: &str) -> Result<Value> {
    let sql = format!("SELECT * FROM {table} WHERE question_id=? ORDER BY {order}");
    Ok(json!(
        db.rows(&sql, &[json!(id)])
            .await?
            .iter()
            .map(decode)
            .collect::<Vec<_>>()
    ))
}
