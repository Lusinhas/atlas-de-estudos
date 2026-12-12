mod admins;
mod migration;

use rusqlite::Connection;

fn count(db: &Connection, query: &str) -> i64 {
    db.query_row(query, [], |row| row.get(0)).unwrap()
}
