use serde_json::Value;

use crate::transport::response::{Failure, Result};

use Section::{Exams, Lessons, Questions, Simulations, Training, Writing};

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(crate) enum Section {
    Lessons,
    Questions,
    Exams,
    Simulations,
    Writing,
    Training,
}

const RESOURCES: [(&str, &[Section]); 14] = [
    ("lessons", &[Lessons]),
    ("courses", &[Lessons]),
    ("offline", &[Lessons]),
    ("assessments", &[Lessons, Training]),
    ("questions", &[Questions]),
    ("exams", &[Exams]),
    ("simulations", &[Simulations]),
    ("essays", &[Writing]),
    ("models", &[Writing]),
    ("repertoires", &[Writing]),
    ("essay-library", &[Writing]),
    ("strategies", &[Training]),
    ("training", &[Training]),
    ("surprise-training", &[Training]),
];

const SUMMARIES: [&str; 3] = ["/api/catalog", "/api/dashboard", "/api/search"];

impl Section {
    pub(crate) const ALL: [Self; 6] =
        [Lessons, Questions, Exams, Simulations, Writing, Training];

    pub(crate) fn key(self) -> &'static str {
        match self {
            Lessons => "lessons",
            Questions => "questions",
            Exams => "exams",
            Simulations => "simulations",
            Writing => "writing",
            Training => "training",
        }
    }

    pub(crate) fn parse(key: &str) -> Option<Self> {
        Self::ALL.into_iter().find(|section| section.key() == key)
    }
}

pub(crate) fn owners(path: &str) -> &'static [Section] {
    let resource = path
        .strip_prefix("/api/")
        .and_then(|rest| rest.split('/').next());

    RESOURCES
        .iter()
        .find(|(name, _)| resource == Some(*name))
        .map(|&(_, owners)| owners)
        .unwrap_or_default()
}

pub(crate) fn summarizes(path: &str) -> bool {
    SUMMARIES.contains(&path)
}

pub(super) fn changes(body: &Value) -> Result<Vec<(Section, bool)>> {
    let entries = body
        .as_object()
        .filter(|fields| fields.len() == 1)
        .and_then(|fields| fields.get("sections"))
        .and_then(Value::as_object)
        .filter(|entries| !entries.is_empty())
        .ok_or_else(invalid)?;

    entries
        .iter()
        .map(|(key, value)| {
            Section::parse(key).zip(value.as_bool()).ok_or_else(invalid)
        })
        .collect()
}

fn invalid() -> Failure {
    Failure(
        400,
        "INVALID_INPUT",
        "Informe seções conhecidas com valores verdadeiro ou falso.",
    )
}
