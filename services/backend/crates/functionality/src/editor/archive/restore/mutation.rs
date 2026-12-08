use serde_json::{Value, json};
use worker::D1PreparedStatement;

use crate::editor::archive::format::Table;
use atlas_infrastructure::data::store::Db;
use atlas_interface::response::Result;

pub type Command = (String, Vec<Value>);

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
