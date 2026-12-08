mod archive;
mod fields;
mod icons;
mod ledger;

use rusqlite::{Connection, params_from_iter, types::Value as Sql};
use serde_json::Value;

use crate::features::archive::restore::Command;

const ASSET: &str = "INSERT INTO assets(id,key,bucket,mime,alt,created_at)
    VALUES ('icone','media/icone.png','MEDIA','image/png','Frasco','2026')";

fn database() -> Connection {
    let db = crate::schema::database();

    db.execute_batch(ASSET).unwrap();
    db
}

fn run(db: &Connection, commands: &[Command]) {
    for (sql, args) in commands {
        db.execute(sql, params_from_iter(args.iter().map(bind)))
            .unwrap();
    }
}

fn bind(value: &Value) -> Sql {
    match value {
        Value::Null => Sql::Null,
        Value::Bool(flag) => Sql::Integer(i64::from(*flag)),
        Value::Number(number) => number
            .as_i64()
            .map_or_else(|| Sql::Real(number.as_f64().unwrap()), Sql::Integer),
        Value::String(text) => Sql::Text(text.clone()),
        other => Sql::Text(other.to_string()),
    }
}
