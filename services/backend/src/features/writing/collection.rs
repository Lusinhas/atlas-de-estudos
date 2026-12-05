use crate::platform::store::Filter;
use crate::transport::params::Params;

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
        db: &crate::platform::store::Store,
        params: &Params,
        page: (u32, u32),
    ) -> Result<serde_json::Value, crate::transport::Error> {
        let (table, sort) = match self {
            Self::Essays => ("atlas_essay", "year DESC,slug,id"),
            Self::Models => ("atlas_model", "year DESC,slug,id"),
            Self::Repertoires => ("atlas_repertoire", "name,id"),
        };

        db.list(table, &self.select(params), sort, page).await
    }

    pub fn select(&self, params: &Params) -> Filter {
        let mut filter = Filter::default();

        if !matches!(self, Self::Repertoires) {
            filter.options(params, "years", "CAST(year AS TEXT)");
        }

        match self {
            Self::Essays => {
                filter.require("_visible");
                filter.options(
                    params,
                    "institutions",
                    "json_extract(\"@institution\",'$.slug')",
                );
                filter.full_text(params, "essay_prompts");
            }
            Self::Models => {
                let institution = "(SELECT i.slug FROM essay_models m
                    JOIN institutions i ON i.id=m.institution_id
                    WHERE m.id=atlas_model.id)";
                filter.options(params, "institutions", institution);
                filter.options(params, "boards", "board");
                filter.search(
                    params,
                    "(title || ' ' || coalesce(theme,'')
                    || ' ' || coalesce(author,''))",
                );
            }
            Self::Repertoires => filter.search(
                params,
                "(name || ' ' || coalesce(idea,'')
                || ' ' || coalesce(author,''))",
            ),
        }

        filter
    }
}
