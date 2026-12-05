use crate::features::archive::format::Table;
use crate::platform::http::response::Result;
use crate::platform::store::Db;
use serde_json::{Value, json};
use worker::D1PreparedStatement;

pub fn upsert(
    db: &Db,
    t: Table,
    row: &Value,
    location: Option<&str>,
) -> Result<Vec<D1PreparedStatement>> {
    let mut cols = t
        .columns
        .split_whitespace()
        .filter(|c| row.get(c).is_some())
        .collect::<Vec<_>>();

    if location.is_some() {
        cols.push("object_key");
    }

    let value = |c: &str| {
        if c == "object_key" {
            json!(location)
        } else {
            row[c].clone()
        }
    };
    let keys = t.keys.split(',').collect::<Vec<_>>();
    let condition = keys
        .iter()
        .map(|c| format!("{c}=?"))
        .collect::<Vec<_>>()
        .join(" AND ");
    let mut writes = vec![];
    let updates = cols
        .iter()
        .filter(|c| !keys.contains(c))
        .copied()
        .collect::<Vec<_>>();

    if !updates.is_empty() {
        let fields = updates
            .iter()
            .map(|c| format!("{c}=?"))
            .collect::<Vec<_>>()
            .join(",");
        let args = updates
            .iter()
            .chain(keys.iter())
            .map(|c| value(c))
            .collect::<Vec<_>>();

        writes.push(db.sql(
            &format!("UPDATE {} SET {fields} WHERE {condition}", t.name),
            &args,
        )?);
    }

    let args = cols
        .iter()
        .chain(keys.iter())
        .map(|c| value(c))
        .collect::<Vec<_>>();
    let params = vec!["?"; cols.len()].join(",");
    let names = cols.join(",");

    writes.push(db.sql(
        &format!(
            "INSERT INTO {} ({names}) SELECT {params} WHERE NOT
        EXISTS (SELECT 1 FROM {} WHERE {condition})",
            t.name, t.name
        ),
        &args,
    )?);

    Ok(writes)
}
