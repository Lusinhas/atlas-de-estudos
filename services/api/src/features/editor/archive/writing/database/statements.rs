use serde_json::{Value, json};
use worker::{D1Database, D1PreparedStatement};

use super::super::super::format::Section;
use super::restore::Rejected;
use crate::features::editor::auth::Session;

pub(super) fn statement(
    db: &D1Database,
    session: &Session,
    section: Section,
    columns: &[String],
    rows: &[Value],
    now: &str,
) -> Result<D1PreparedStatement, Rejected> {
    let values = json!(rows).to_string();
    if values.len() > 1_800_000 {
        return Err(Rejected::Large);
    }
    let selected = columns
        .iter()
        .map(|name| {
            if section.name == "assets" && name == "id" {
                return "CASE WHEN EXISTS(SELECT 1 FROM asset_uploads
                  WHERE location=value->>'object_key' AND key=value->>'key' AND abandoned=0)
                  THEN value->>'id' END".to_owned();
            }
            format!("value->>'{name}'")
        })
        .collect::<Vec<_>>();
    let key: &[&str] = if section.name == "institutions" {
        &["slug"]
    } else {
        section.key
    };
    let updates = columns
        .iter()
        .filter(|name| !key.contains(&name.as_str()) && name.as_str() != "id")
        .map(|name| format!("{name}=excluded.{name}"))
        .collect::<Vec<_>>();
    let conflict = if section.name == "assets" {
        String::new()
    } else if updates.is_empty() {
        "DO NOTHING".to_owned()
    } else {
        format!("DO UPDATE SET {}", updates.join(","))
    };
    let clause = if conflict.is_empty() {
        String::new()
    } else {
        format!("ON CONFLICT({}) {conflict}", key.join(","))
    };
    let sql = format!(
        "INSERT INTO {}({}) SELECT {} FROM json_each(?1)
         WHERE EXISTS (SELECT 1 FROM admin_sessions s JOIN admin_users u ON u.id=s.admin_id
           WHERE s.id=?2 AND s.expires_at>?3 AND s.revoked_at IS NULL AND u.disabled=0)
         {clause} RETURNING 1 AS applied",
        section.table, columns.join(","), selected.join(","),
    );
    db.prepare(sql)
        .bind(&[values.into(), session.id.clone().into(), now.into()])
        .map_err(|_| Rejected::Conflict)
}
