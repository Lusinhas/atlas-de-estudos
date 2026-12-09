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

#[cfg(all(test, not(target_arch = "wasm32")))]
mod tests {
    use serde_json::{Value, json};

    use super::{
        Section::{self, Exams, Lessons, Questions, Simulations, Training, Writing},
        owners, summarizes,
    };
    use atlas_interface::routes::documentation::DOCUMENT;

    const METHODS: [&str; 5] = ["get", "head", "post", "put", "patch"];

    fn document() -> Value {
        serde_json::from_str(DOCUMENT).unwrap()
    }

    #[test]
    fn hideable_operations_document_the_hidden_section_error() {
        let doc = document();

        for (path, item) in doc["paths"].as_object().unwrap() {
            let owned = !owners(path).is_empty();

            for (method, operation) in item.as_object().unwrap() {
                if !METHODS.contains(&method.as_str()) {
                    continue;
                }

                let missing = &operation["responses"]["404"]["description"];
                let hidden = missing
                    .as_str()
                    .is_some_and(|text| text.contains("SECTION_HIDDEN"));

                assert_eq!(hidden, owned, "{method} {path}");
            }
        }
    }

    #[test]
    fn visibility_is_published_without_a_session() {
        let doc = document();
        let read = &doc["paths"]["/api/sections"]["get"];
        let schema = &doc["components"]["schemas"]["Sections"]["properties"]["visible"];
        let keys: Vec<_> = Section::ALL.iter().map(|section| section.key()).collect();

        assert!(read.get("security").is_none());
        assert!(read["responses"].get("401").is_none());
        assert_eq!(schema["required"], json!(keys));
    }

    #[test]
    fn public_reads_belong_to_their_sections() {
        for (path, expected) in [
            ("/api/lessons", &[Lessons][..]),
            ("/api/lessons/matematica/unidades", &[Lessons]),
            ("/api/courses/matematica", &[Lessons]),
            ("/api/offline/aula", &[Lessons]),
            ("/api/questions/questao", &[Questions]),
            ("/api/exams", &[Exams]),
            ("/api/simulations/questao", &[Simulations]),
            ("/api/essays/espaco", &[Writing]),
            ("/api/models", &[Writing]),
            ("/api/repertoires/mapas", &[Writing]),
            ("/api/essay-library", &[Writing]),
            ("/api/strategies/estrategias-de-prova/mapa", &[Training]),
            ("/api/training/trilha", &[Training]),
            ("/api/surprise-training/matematica", &[Training]),
            ("/api/assessments/aula", &[Lessons, Training]),
        ] {
            assert_eq!(owners(path), expected, "{path}");
        }
    }

    #[test]
    fn shared_private_and_unknown_paths_stay_outside_the_guard() {
        for path in [
            "/api/health",
            "/api/sections",
            "/api/institutions",
            "/api/reviews",
            "/api/assets/medidas/escala.svg",
            "/api/openapi.json",
            "/api/admin/sections",
            "/api/student/session",
            "/api/questionsx",
            "/questoes",
        ] {
            assert!(owners(path).is_empty() && !summarizes(path), "{path}");
        }

        for path in ["/api/search", "/api/catalog", "/api/dashboard"] {
            assert!(owners(path).is_empty() && summarizes(path), "{path}");
        }
    }
}
