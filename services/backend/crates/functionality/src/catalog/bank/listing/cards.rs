use atlas_infrastructure::data::store::Filter;
use atlas_interface::params::Params;

const QUESTION: &str = "atlas_question";
const QUESTION_COUNT: &str = "
    WITH counts AS MATERIALIZED (
        SELECT exam_id, count(*) n
        FROM atlas_verified_question
        GROUP BY exam_id
    )
    SELECT coalesce(sum(q.n), 0) AS n
    FROM counts q
    JOIN exams e ON e.id = q.exam_id
    JOIN institutions i ON i.id = e.institution_id
";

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

pub async fn list(
    db: &atlas_infrastructure::data::store::Store,
    p: &Params,
    page: (u32, u32),
) -> Result<serde_json::Value, atlas_interface::response::Failure> {
    projected(db, QUESTION, &selection(p), order(p), page).await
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

pub(super) async fn projected(
    db: &atlas_infrastructure::data::store::Store,
    table: &str,
    filter: &Filter,
    order: &str,
    page: (u32, u32),
) -> Result<serde_json::Value, atlas_interface::response::Failure> {
    let condition = filter.condition();
    let (number, size) = page;
    let offset = (number - 1) * size;
    let count = if table == QUESTION && condition == "_visible" {
        QUESTION_COUNT.into()
    } else {
        format!("SELECT count(*) AS n FROM {table} WHERE {condition}")
    };
    let sql = format!(
        "
            WITH selected AS MATERIALIZED (
                SELECT id AS selectedId
                FROM {table}
                WHERE {condition}
                ORDER BY {order}
                LIMIT {size} OFFSET {offset}
            )
            SELECT q.*
            FROM selected s
            CROSS JOIN {table} q ON q.id = s.selectedId
            ORDER BY {order}
        "
    );

    db.page(&count, &sql, filter, page).await
}
