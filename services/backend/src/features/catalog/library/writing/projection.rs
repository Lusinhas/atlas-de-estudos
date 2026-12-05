use crate::features::catalog::support::projection::{INSTITUTION, cover};

#[derive(Clone, Copy)]
pub enum Kind {
    Prompt,
    Model,
    Repertoire,
}

impl Kind {
    pub(super) fn source(self) -> &'static str {
        match self {
            Self::Prompt => {
                "student_essay_prompts e LEFT JOIN institutions i ON i.id=e.institution_id"
            }
            Self::Model => {
                "essay_models e LEFT JOIN institutions i ON i.id=e.institution_id"
            }
            Self::Repertoire => "essay_repertoires e",
        }
    }

    pub(super) fn order(self) -> &'static str {
        match self {
            Self::Repertoire => "e.name,e.slug,e.id",
            _ => "e.year DESC,e.slug,e.id",
        }
    }

    pub(super) fn fields(self, full: bool) -> String {
        match self {
            Self::Prompt => {
                let mut fields=format!("'id',e.id,'slug',e.slug,'urlSlug',e.slug,'title',e.title,'year',e.year,'theme',e.theme,
                    'institution',CASE WHEN i.id IS NOT NULL THEN {INSTITUTION} END,'cover',{},'coverAssetId',e.cover_asset_id,
                    'sourceUrl',e.source_url",cover("e.cover_asset_id"));
                if full {fields.push_str(",'context',json(e.context)");}
                fields
            }
            Self::Model => {
                let mut fields = String::from("'id',e.id,'slug',e.slug,'urlSlug',replace(e.slug,'--','-'),
                    'title',e.title,'theme',e.theme,'year',e.year,'board',e.board,'author',e.author,'genre',e.genre,
                    'score',CAST(e.score AS REAL),'maxScore',CAST(e.max_score AS REAL),
                    'sourceUrl',e.source_url,'criteriaUrl',e.criteria_url");
                if full {fields.push_str(",'content',json(e.content),'comments',json(e.comments)");}
                fields
            }
            Self::Repertoire => String::from("'id',e.id,'slug',e.slug,'title',e.name,'name',e.name,
                'author',e.author,'idea',e.idea,'uses',json(e.uses),'limits',e.limit_note,'sourceUrl',e.source_url"),
        }
    }
}
