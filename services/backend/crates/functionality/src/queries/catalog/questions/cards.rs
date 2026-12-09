use atlas_infrastructure::queries::Filter;
use atlas_interface::models::params::Params;

const AREAS: &str = "
    _subjectId IN (
        SELECT id FROM subjects WHERE area IN (SELECT value FROM json_each(?))
    )
";

const SUBJECTS: &str = "
    (
        _subjectId IN (
            SELECT id FROM subjects WHERE slug IN (SELECT value FROM json_each(?))
        )
        OR _topicId IN (
            SELECT id FROM subjects WHERE slug IN (SELECT value FROM json_each(?))
        )
    )
";

pub fn selection(p: &Params) -> Filter {
    let mut f = Filter::default();
    f.require("_visible");

    for (key, column) in [
        ("institutions", "_board"),
        ("years", "CAST(_year AS TEXT)"),
        ("kinds", "kind"),
        ("difficulties", "difficulty"),
    ] {
        f.options(p, key, column);
    }

    let areas = p.values("areas");

    if !areas.is_empty() {
        f.bind(AREAS, &serde_json::to_string(&areas).unwrap());
    }

    let phases = p.values("phases");

    if !phases.is_empty() {
        f.bind(
            "
                _exam IN (
                    WITH selected AS (SELECT value FROM json_each(?))
                    SELECT id
                    FROM atlas_exam_phase
                    WHERE phase IN selected OR label IN selected
                )
            ",
            &serde_json::to_string(&phases).unwrap(),
        );
    }

    let mut subjects = p.values("subjects");

    subjects.extend(p.values("subject"));

    if !subjects.is_empty() {
        let list = serde_json::to_string(&subjects).unwrap();

        f.bind_all(SUBJECTS, &[&list, &list]);
    }

    if p.one("hasSolution") == Some("true") {
        f.require("\"#hasSolution\"");
    }

    f.indexed_text(p, "questions");

    f
}

pub(crate) fn order(p: &Params) -> &'static str {
    match p.one("sort") {
        Some("oldest") => "_year, _exam, number, id",
        Some("difficulty") => {
            "
                CASE difficulty
                    WHEN 'facil' THEN 1
                    WHEN 'medio' THEN 2
                    ELSE 3
                END, _year DESC, _exam, number, id
            "
        }
        _ => "_year DESC, _exam, number, id",
    }
}
