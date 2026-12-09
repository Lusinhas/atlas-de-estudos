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

#[cfg(all(test, not(target_arch = "wasm32")))]
mod tests {
    use serde_json::{Value, json};

    use super::{
        Section::{self, Lessons, Questions, Training, Writing},
        Visibility,
    };
    use crate::models::library::owners;

    fn rows(hidden: &[Section]) -> Vec<Value> {
        Section::ALL
            .iter()
            .map(|section| {
                json!({
                    "section": section.key(),
                    "visible": i64::from(!hidden.contains(section))
                })
            })
            .collect()
    }

    fn hiding(hidden: &[Section]) -> Visibility {
        Visibility::from_rows(&rows(hidden))
    }

    #[test]
    fn administrative_listing_follows_the_published_order() {
        let listing = hiding(&[Questions]).listing();
        let keys: Vec<_> = listing["sections"]
            .as_array()
            .unwrap()
            .iter()
            .map(|entry| entry["key"].as_str().unwrap())
            .collect();
        let mut positions = Section::ALL.iter().enumerate();

        assert!(positions.all(|(index, section)| *section as usize == index));
        assert_eq!(keys, Section::ALL.map(Section::key));
        assert_eq!(listing["sections"][1]["visible"], false);
    }

    #[test]
    fn public_view_reports_every_section() {
        let expected = json!({
            "visible": {
                "lessons": true,
                "questions": false,
                "exams": true,
                "simulations": true,
                "writing": true,
                "training": true
            }
        });

        assert_eq!(hiding(&[Questions]).public(), expected);
    }

    #[test]
    fn hidden_sections_close_their_reads_to_students() {
        let stored = hiding(&[Questions]);

        assert!(stored.restricts(owners("/api/questions")));
        assert_eq!(stored.resolve(owners("/api/questions"), false), None);
        assert!(!stored.restricts(owners("/api/exams")));
        assert_eq!(stored.resolve(owners("/api/exams"), false), Some(stored));
    }

    #[test]
    fn staff_bypass_opens_every_hidden_section() {
        let stored = hiding(&Section::ALL);

        for section in Section::ALL {
            let staff = stored.resolve(&[section], true);

            assert_eq!(stored.resolve(&[section], false), None, "{section:?}");
            assert_eq!(staff, Some(Visibility::open()), "{section:?}");
        }
    }

    #[test]
    fn shared_content_stays_open_while_one_owner_is_visible() {
        let assessments = owners("/api/assessments/aula");
        let both = hiding(&[Lessons, Training]);

        for hidden in [[Lessons], [Training]] {
            let stored = hiding(&hidden);

            assert!(!stored.restricts(assessments), "{hidden:?}");
            assert_eq!(stored.resolve(assessments, false), Some(stored));
        }

        assert!(both.restricts(assessments));
        assert_eq!(both.resolve(assessments, false), None);
    }

    #[test]
    fn summaries_receive_the_viewer_visibility() {
        let open = hiding(&[]);
        let partial = hiding(&[Writing]);
        let student = partial.resolve(&[], false).unwrap();

        assert!(!open.restricts(&[]));
        assert!(partial.restricts(&[]));
        assert!(!student.shows(Writing) && student.shows(Questions));
        assert!(partial.resolve(&[], true).unwrap().shows(Writing));
    }

    #[test]
    fn missing_or_unknown_rows_leave_sections_visible() {
        let rows = [
            json!({"section": "questions", "visible": 0}),
            json!({"section": "home", "visible": 0}),
        ];
        let view = Visibility::from_rows(&rows);

        assert!(!view.shows(Section::Questions));
        assert!(Section::ALL[2..].iter().all(|section| view.shows(*section)));
        assert!(view.shows(Section::Lessons));
    }
}
