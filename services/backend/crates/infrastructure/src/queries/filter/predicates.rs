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
}
