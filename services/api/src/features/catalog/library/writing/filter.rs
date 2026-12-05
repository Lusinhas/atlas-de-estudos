use super::projection::Kind;
use crate::features::catalog::support::{Filter, Query};

impl Kind {
    pub(super) fn selection(self, query: &Query) -> Filter {
        let mut filter = Filter::default();
        if !matches!(self, Self::Repertoire) {
            filter.list(query, "institutions", "i.slug");
            filter.list(query, "years", "e.year");
        }
        match self {
            Self::Prompt => filter.match_fts(
                "e.rowid IN (SELECT rowid FROM essay_prompts_fts WHERE essay_prompts_fts MATCH ?)",
                query.search(),
            ),
            Self::Model => {
                filter.list(query, "boards", "e.board");
                if !query.search().is_empty() {
                    filter.equal("instr(lower(e.title||' '||e.theme||' '||coalesce(e.author,'')),lower(?))>0",query.search());
                }
            }
            Self::Repertoire => {
                if !query.search().is_empty() {
                    filter.equal(
                        "instr(lower(e.name||' '||e.idea||' '||coalesce(e.author,'')),lower(?))>0",
                        query.search(),
                    );
                }
            }
        }
        filter
    }
}
