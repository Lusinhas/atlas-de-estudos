use super::facets::{ESSAYS, MODELS};
use atlas_infrastructure::data::store::Filter;
use atlas_interface::params::Params;

pub enum Collection {
    Essays,
    Models,
    Repertoires,
}

impl Collection {
    pub fn from_path(path: &str) -> Self {
        match path.split('/').nth(2) {
            Some("models") => Self::Models,
            Some("repertoires") => Self::Repertoires,
            _ => Self::Essays,
        }
    }

    pub async fn list(
        &self,
        db: &atlas_infrastructure::data::store::Store,
        params: &Params,
        page: (u32, u32),
    ) -> Result<serde_json::Value, atlas_interface::response::Failure> {
        let (table, _) = self.source();

        db.list(table, &self.select(params), self.order(params), page)
            .await
    }

    pub(crate) fn source(&self) -> (&'static str, &'static str) {
        match self {
            Self::Essays => ("atlas_essay", "year DESC, slug, id"),
            Self::Models => ("atlas_model", "year DESC, slug, id"),
            Self::Repertoires => ("atlas_repertoire", "name, id"),
        }
    }

    pub(crate) fn order(&self, params: &Params) -> &'static str {
        let oldest = params.one("sort") == Some("oldest");

        match self {
            Self::Essays | Self::Models if oldest => "year, slug, id",
            _ => self.source().1,
        }
    }

    pub(super) fn facets(&self) -> Option<&'static str> {
        match self {
            Self::Essays => Some(ESSAYS),
            Self::Models => Some(MODELS),
            Self::Repertoires => None,
        }
    }

    pub fn select(&self, params: &Params) -> Filter {
        let mut filter = Filter::default();

        if !matches!(self, Self::Repertoires) {
            filter.integer_options(params, "years", "year");
        }

        match self {
            Self::Essays => {
                filter.require("_visible");
                institutions(&mut filter, params);
                filter.full_text(params, "essay_prompts");
            }
            Self::Models => {
                institutions(&mut filter, params);
                filter.options(params, "boards", "board");
                filter.search(
                    params,
                    "(title || ' ' || coalesce(theme, '')
                        || ' ' || coalesce(author, ''))",
                );
            }
            Self::Repertoires => filter.search(
                params,
                "(name || ' ' || coalesce(idea, '') || ' ' || coalesce(author, ''))",
            ),
        }

        filter
    }
}

fn institutions(filter: &mut Filter, params: &Params) {
    let boards = params.values("institutions");

    if !boards.is_empty() {
        filter.bind(
            "
                _institution IN (
                    SELECT id
                    FROM institutions
                    WHERE slug IN (SELECT value FROM json_each(?))
                )
            ",
            &serde_json::to_string(&boards).unwrap(),
        );
    }
}
