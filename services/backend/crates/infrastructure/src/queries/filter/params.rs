use super::Filter;
use atlas_interface::models::params::Params;

impl Filter {
    pub fn options(&mut self, params: &Params, key: &str, column: &str) {
        let values = params.values(key);

        if !values.is_empty() {
            let list = serde_json::to_string(&values).unwrap();
            self.bind(
                &format!("{column} IN (SELECT value FROM json_each(?))"),
                &list,
            );
        }
    }

    pub fn integer_options(&mut self, params: &Params, key: &str, column: &str) {
        let values = params.values(key);

        if !values.is_empty() {
            let list = serde_json::to_string(&values).unwrap();
            self.bind(
                &format!(
                    "{column} IN (SELECT CAST(value AS INTEGER) FROM json_each(?)
                    WHERE value=CAST(CAST(value AS INTEGER) AS TEXT))"
                ),
                &list,
            );
        }
    }

    pub fn search(&mut self, params: &Params, column: &str) {
        if let Some(value) = params.one("search").filter(|s| !s.trim().is_empty()) {
            let escaped = value
                .replace('\\', "\\\\")
                .replace('%', "\\%")
                .replace('_', "\\_");
            self.bind(
                &format!("{column} LIKE ? ESCAPE '\\'"),
                &format!("%{}%", escaped.trim()),
            );
        }
    }

    pub fn full_text(&mut self, params: &Params, table: &str) {
        let terms = format!("{table}_terms");
        let sql = format!(
            "id IN (SELECT t.id FROM {table} t JOIN {terms} f
                ON f.rowid=t.rowid WHERE {terms} MATCH ?)"
        );

        self.matching(params, &sql);
    }

    pub fn indexed_text(&mut self, params: &Params, table: &str) {
        let terms = format!("{table}_terms");
        let sql = format!("_row IN (SELECT rowid FROM {terms} WHERE {terms} MATCH ?)");

        self.matching(params, &sql);
    }

    fn matching(&mut self, params: &Params, sql: &str) {
        let Some(raw) = params.one("search").filter(|s| !s.trim().is_empty()) else {
            return;
        };
        let words: Vec<_> = raw
            .split(|ch: char| !ch.is_alphanumeric())
            .filter(|word| !word.is_empty())
            .take(32)
            .map(|word| format!("\"{word}\"*"))
            .collect();

        if words.is_empty() {
            self.require("0");
        } else {
            self.bind(sql, &words.join(" AND "));
        }
    }
}
