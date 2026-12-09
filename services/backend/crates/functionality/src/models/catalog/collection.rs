use atlas_interface::models::params::Params;

use crate::queries::catalog::facets::{ESSAYS, MODELS};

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

    pub(crate) fn facets(&self) -> Option<&'static str> {
        match self {
            Self::Essays => Some(ESSAYS),
            Self::Models => Some(MODELS),
            Self::Repertoires => None,
        }
    }
}
