use rusqlite::{Connection, Params, Result, Row, types::ValueRef};
use serde_json::{Map, Value, json};

pub(crate) fn read(
    db: &Connection,
    sql: &str,
    args: impl Params,
) -> Result<Vec<Value>> {
    let mut statement = db.prepare(sql)?;
    let names: Vec<String> = statement.column_names().map(str::to_owned).collect();

    statement
        .query_map(args, |row| object(row, &names))?
        .collect()
}

fn object(row: &Row, names: &[String]) -> Result<Value> {
    let mut value = Map::new();

    for (index, name) in names.iter().enumerate() {
        let cell = match row.get_ref(index)? {
            ValueRef::Integer(number) => json!(number),
            ValueRef::Text(text) => {
                json!(String::from_utf8_lossy(text))
            }
            _ => Value::Null,
        };

        value.insert(name.clone(), cell);
    }

    Ok(Value::Object(value))
}
