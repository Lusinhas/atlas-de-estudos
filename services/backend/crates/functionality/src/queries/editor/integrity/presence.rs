pub fn presence(table: &str, column: &str, owner: &str) -> String {
    format!(
        "SELECT {column} AS value, {owner} AS owner
        FROM {table}
        WHERE {column} IN (SELECT value FROM json_each(?))"
    )
}
