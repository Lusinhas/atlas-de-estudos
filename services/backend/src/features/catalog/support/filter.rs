use serde_json::Value;

use super::Query;
use crate::platform::database::{Params, text};

pub const PUBLISHED: &str =
    "l.published_at IS NOT NULL AND julianday(l.published_at) <= julianday('now')";
pub const LESSON_URL_SLUG: &str =
    "json_extract('[' || replace(json_quote(l.slug), '--', '\",\"') || ']', '$[#-1]')";
pub const STRATEGIES: &str =
    "(l.kind='estrategia' OR c.slug IN ('estrategias','estrategias-de-prova'))";

#[derive(Default)]
pub struct Filter {
    clauses: Vec<String>,
    pub args: Params,
}

impl Filter {
    pub fn where_sql(&self) -> String {
        if self.clauses.is_empty() {
            String::new()
        } else {
            format!(" WHERE {}", self.clauses.join(" AND "))
        }
    }

    pub fn add(&mut self, condition: impl Into<String>) {
        self.clauses.push(condition.into());
    }

    pub fn equal(&mut self, condition: impl Into<String>, value: &str) {
        self.add(condition);
        self.args.push(text(value));
    }

    pub fn list(&mut self, query: &Query, key: &str, column: &str) {
        let values = query.list(key);

        if !values.is_empty() {
            let argument = Value::from(values).to_string();
            self.equal(
                format!("{column} IN (SELECT value FROM json_each(?))"),
                &argument,
            );
        }
    }

    pub fn match_fts(&mut self, clause: &str, value: &str) {
        let terms = value
            .split(|ch: char| !ch.is_alphanumeric())
            .filter(|term| !term.is_empty())
            .map(|term| format!("\"{term}\"*"))
            .collect::<Vec<_>>();

        if !terms.is_empty() {
            self.equal(clause, &terms.join(" AND "));
        } else if !value.is_empty() {
            self.add("0");
        }
    }
}
