use crate::platform::store::Filter;
use crate::transport::params::Params;

pub fn selection(p: &Params) -> Filter {
    let mut f = Filter::default();
    f.require("_visible");

    for (key, column) in [
        ("institutions", "_board"),
        ("years", "CAST(_year AS TEXT)"),
        ("areas", "_area"),
        ("kinds", "kind"),
        ("difficulties", "difficulty"),
    ] {
        f.options(p, key, column);
    }

    let phases = p.values("phases");

    if !phases.is_empty() {
        f.bind(
            "_exam IN (WITH selected AS (SELECT value FROM json_each(?))
                SELECT id FROM atlas_exam_phase
                WHERE phase IN selected OR label IN selected)",
            &serde_json::to_string(&phases).unwrap(),
        );
    }

    let mut subjects = p.values("subjects");

    subjects.extend(p.values("subject"));

    if !subjects.is_empty() {
        f.bind(
            "EXISTS (SELECT 1 FROM json_each(?) WHERE value IN (_topic,_subject))",
            &serde_json::to_string(&subjects).unwrap(),
        );
    }

    if p.one("hasSolution") == Some("true") {
        f.require("\"#hasSolution\"");
    }

    f.full_text(p, "questions");

    f
}

pub async fn list(
    db: &crate::platform::store::Store,
    p: &Params,
    page: (u32, u32),
) -> Result<serde_json::Value, crate::transport::Error> {
    let order = match p.one("sort") {
        Some("oldest") => "_year,_exam,number,id",
        Some("difficulty") => {
            "CASE difficulty WHEN 'facil' THEN 1 WHEN 'medio' THEN 2 ELSE 3 END,
             _year DESC,_exam,number,id"
        }
        _ => "_year DESC,_exam,number,id",
    };
    db.list("atlas_question", &selection(p), order, page).await
}
