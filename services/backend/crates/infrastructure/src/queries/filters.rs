use atlas_interface::models::params::Params;

#[derive(Default)]
pub struct Filter {
    predicates: Vec<String>,
    args: Vec<String>,
}

impl Filter {
    pub fn require(&mut self, sql: &str) {
        self.predicates.push(sql.into());
    }

    pub fn bind(&mut self, sql: &str, value: &str) {
        self.require(sql);
        self.args.push(value.into());
    }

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

    pub fn bind_all(&mut self, sql: &str, values: &[&str]) {
        self.require(sql);
        self.args
            .extend(values.iter().map(|value| (*value).to_owned()));
    }

    pub fn condition(&self) -> String {
        if self.predicates.is_empty() {
            "1".into()
        } else {
            self.predicates.join(" AND ")
        }
    }

    pub fn bindings(&self) -> Vec<&str> {
        self.args.iter().map(String::as_str).collect()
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
