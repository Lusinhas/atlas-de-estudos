use serde_json::{Map, Value, json};

use super::section::Section;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(crate) struct Visibility([bool; Section::ALL.len()]);

impl Visibility {
    pub(crate) fn open() -> Self {
        Self([true; Section::ALL.len()])
    }

    pub(crate) fn from_rows(rows: &[Value]) -> Self {
        let mut view = Self::open();

        for row in rows {
            let section = row["section"].as_str().and_then(Section::parse);

            if let Some(section) = section {
                view.0[section as usize] = row["visible"] != 0;
            }
        }

        view
    }

    pub(crate) fn shows(self, section: Section) -> bool {
        self.0[section as usize]
    }

    pub(crate) fn admits(self, owners: &[Section]) -> bool {
        owners.is_empty() || owners.iter().any(|section| self.shows(*section))
    }

    pub(crate) fn restricts(self, owners: &[Section]) -> bool {
        if owners.is_empty() {
            return Section::ALL.into_iter().any(|section| !self.shows(section));
        }

        !self.admits(owners)
    }

    pub(crate) fn resolve(self, owners: &[Section], staff: bool) -> Option<Self> {
        let view = if staff { Self::open() } else { self };

        view.admits(owners).then_some(view)
    }

    pub(crate) fn public(self) -> Value {
        let visible: Map<String, Value> = Section::ALL
            .into_iter()
            .map(|section| (section.key().to_owned(), json!(self.shows(section))))
            .collect();

        json!({ "visible": visible })
    }

    pub(crate) fn listing(self) -> Value {
        let sections: Vec<Value> = Section::ALL
            .into_iter()
            .map(|section| {
                json!({
                    "key": section.key(),
                    "visible": self.shows(section)
                })
            })
            .collect();

        json!({ "sections": sections })
    }
}
