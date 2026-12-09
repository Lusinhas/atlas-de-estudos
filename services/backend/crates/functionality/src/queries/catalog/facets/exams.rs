use atlas_infrastructure::data::store::Store;
use atlas_interface::response::Failure;

pub(crate) const EXAMS: &str = r#"
    WITH listed AS MATERIALIZED (
        SELECT id, year, phase, kind
        FROM atlas_listed_exam
    ), boards AS (
        SELECT i.slug, i.name, i.short_name AS shortName, count(*) AS n
        FROM atlas_exam_board b
        JOIN listed l ON l.id = b.examId
        JOIN institutions i ON i.slug = b.board
        GROUP BY i.slug
        ORDER BY i.short_name, i.slug
    ), years AS (
        SELECT year, count(*) AS n
        FROM listed
        GROUP BY year
        ORDER BY year DESC
    ), phases AS (
        SELECT phase, count(*) AS n
        FROM listed
        WHERE phase <> ''
        GROUP BY phase
        ORDER BY phase
    ), kinds AS (
        SELECT kind, count(*) AS n
        FROM listed
        WHERE kind <> ''
        GROUP BY kind
        ORDER BY kind
    )
    SELECT
        (
            SELECT json_group_array(json_object(
                'slug', slug,
                'name', name,
                'shortName', shortName,
                'count', n
            ))
            FROM boards
        ) AS "@institutions",
        (
            SELECT json_group_array(json_object('year', year, 'count', n))
            FROM years
        ) AS "@years",
        (
            SELECT json_group_array(json_object('value', phase, 'count', n))
            FROM phases
        ) AS "@phases",
        (
            SELECT json_group_array(json_object('kind', kind, 'count', n))
            FROM kinds
        ) AS "@kinds"
"#;

pub(crate) async fn exams(db: &Store) -> Result<serde_json::Value, Failure> {
    db.one(EXAMS, &[]).await
}
