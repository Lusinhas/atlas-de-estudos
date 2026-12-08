use serde_json::{Value, json};
use worker::D1PreparedStatement;

use crate::models::editor::archive::Table;
use atlas_infrastructure::crypto::hash;
use atlas_infrastructure::data::store::Db;
use atlas_interface::response::Result;

pub type Command = (String, Vec<Value>);

pub const IMAGES: &str = "SELECT id AS key,mime AS value FROM assets
    WHERE id IN (SELECT value FROM json_each(?))";

pub const AREAS: &str = "SELECT slug AS key,slug AS value FROM areas
    WHERE slug IN (SELECT value FROM json_each(?))";

const PROVISIONAL: &str = "INSERT INTO areas (id, slug, name, position, created_at)
    SELECT ?1, ?2, ?2, (SELECT coalesce(max(position), 0) + 1 FROM areas), ?3
    WHERE NOT EXISTS (SELECT 1 FROM areas WHERE slug = ?2)";

pub fn provision(slug: &str, date: &str) -> Command {
    let id = hash(format!("areas:{slug}").as_bytes());

    (
        PROVISIONAL.to_owned(),
        vec![json!(id), json!(slug), json!(date)],
    )
}

pub fn upsert(
    db: &Db,
    t: Table,
    row: &Value,
    location: Option<&str>,
) -> Result<Vec<D1PreparedStatement>> {
    commands(t, row, location)
        .iter()
        .map(|(sql, args)| db.sql(sql, args))
        .collect()
}

pub fn commands(t: Table, row: &Value, location: Option<&str>) -> Vec<Command> {
    let cols = columns(t, row, location.is_some());
    let keys = t.keys.split(',').collect::<Vec<_>>();
    let value = |c: &&str| match *c {
        "object_key" => json!(location),
        name => row[name].clone(),
    };
    let bind = |names: &[&str]| names.iter().chain(&keys).map(value).collect();
    let condition = assign(&keys, " AND ");
    let updates = cols
        .iter()
        .filter(|c| !keys.contains(c))
        .copied()
        .collect::<Vec<_>>();
    let mut writes = vec![];

    if !updates.is_empty() {
        let fields = assign(&updates, ",");
        let sql = format!("UPDATE {} SET {fields} WHERE {condition}", t.name);
        writes.push((sql, bind(&updates)));
    }

    writes.push((insert(t, &cols, &condition), bind(&cols)));
    writes
}

fn columns(t: Table, row: &Value, located: bool) -> Vec<&'static str> {
    let mut cols = t
        .columns
        .split_whitespace()
        .filter(|c| row.get(c).is_some())
        .collect::<Vec<_>>();

    if located {
        cols.push("object_key");
    }

    cols
}

fn assign(columns: &[&str], separator: &str) -> String {
    columns
        .iter()
        .map(|c| format!("{c}=?"))
        .collect::<Vec<_>>()
        .join(separator)
}

fn insert(t: Table, cols: &[&str], condition: &str) -> String {
    format!(
        "INSERT INTO {} ({}) SELECT {} WHERE NOT
        EXISTS (SELECT 1 FROM {} WHERE {condition})",
        t.name,
        cols.join(","),
        vec!["?"; cols.len()].join(","),
        t.name
    )
}
