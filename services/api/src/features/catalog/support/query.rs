pub struct Query {
    params: Vec<(String, String)>,
}

impl Query {
    pub fn new(query: &str) -> Self {
        Self {
            params: form_urlencoded::parse(query.as_bytes())
                .into_owned()
                .collect(),
        }
    }

    pub fn get(&self, key: &str) -> Option<&str> {
        self.params
            .iter()
            .find(|(name, _)| name == key)
            .map(|(_, value)| value.as_str())
    }

    pub fn search(&self) -> &str {
        self.get("busca").unwrap_or_default().trim()
    }

    pub fn invalid(&self) -> bool {
        self.params.iter().any(|(key, value)| {
            key.len() > 160 || value.len() > 8192 || value.chars().any(char::is_control)
        }) || self.search().chars().count() > 160
    }

    pub fn pagination(&self) -> Option<(u32, u32)> {
        let page = self
            .get("pagina")
            .or_else(|| self.get("page"))
            .unwrap_or("1")
            .parse()
            .ok()?;
        let size = self
            .get("porPagina")
            .or_else(|| self.get("pageSize"))
            .unwrap_or("24")
            .parse()
            .ok()?;

        ((1..=10_000).contains(&page) && (1..=100).contains(&size))
            .then_some((page, size))
    }

    pub fn list(&self, key: &str) -> Vec<&str> {
        self.params
            .iter()
            .filter(|(name, _)| name == key)
            .flat_map(|(_, value)| value.split(','))
            .map(str::trim)
            .filter(|value| !value.is_empty())
            .collect()
    }
}
