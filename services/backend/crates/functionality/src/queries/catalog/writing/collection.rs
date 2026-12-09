use serde_json::Value;

use atlas_infrastructure::data::store::{Filter, Store};
use atlas_interface::{params::Params, response::Failure};

use crate::models::catalog::Collection;

impl Collection {
    pub(crate) async fn list(
        &self,
        db: &Store,
        params: &Params,
        page: (u32, u32),
    ) -> Result<Value, Failure> {
        let (table, _) = self.source();

        db.list(table, &self.select(params), self.order(params), page)
            .await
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
