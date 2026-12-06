use crate::platform::store::Store;
use crate::transport::Error;

pub async fn questions(db: &Store) -> Result<serde_json::Value, Error> {
    let sql = r#"
        WITH counts AS MATERIALIZED (
            SELECT exam_id, subject_id, kind, difficulty, count(*) n
            FROM atlas_verified_question
            GROUP BY subject_id, exam_id, kind, difficulty
        ), visible AS MATERIALIZED (
            SELECT
                q.kind,
                q.difficulty,
                e.label phase,
                e.year,
                i.slug board,
                i.name boardName,
                i.short_name shortName,
                s.slug subject,
                s.area,
                s.id subjectId,
                s.name subjectName,
                q.n
            FROM counts q
            JOIN atlas_exam_phase e ON e.id = q.exam_id
            JOIN institutions i ON i.id = e.institution_id
            LEFT JOIN subjects s ON s.id = q.subject_id
        ), areas AS (
            SELECT area, sum(n) n
            FROM visible
            WHERE area <> ''
            GROUP BY area
            ORDER BY area
        ), difficulties AS (
            SELECT difficulty, sum(n) n
            FROM visible
            WHERE difficulty <> ''
            GROUP BY difficulty
            ORDER BY difficulty
        ), boards AS (
            SELECT board, boardName, shortName, sum(n) n
            FROM visible
            WHERE board <> ''
            GROUP BY board
            ORDER BY shortName
        ), kinds AS (
            SELECT kind, sum(n) n
            FROM visible
            WHERE kind <> ''
            GROUP BY kind
            ORDER BY kind
        ), phases AS (
            SELECT phase, sum(n) n
            FROM visible
            WHERE phase <> ''
            GROUP BY phase
            ORDER BY phase
        ), subject_counts AS (
            SELECT subject, area, subjectId, subjectName, sum(n) n
            FROM visible
            WHERE subject <> ''
            GROUP BY subject
            ORDER BY subject
        ), years AS (
            SELECT year, sum(n) n
            FROM visible
            WHERE year <> ''
            GROUP BY year
            ORDER BY year DESC
        )
        SELECT
            (
                SELECT json_group_array(json_object(
                    'area', area,
                    'value', area,
                    'count', n
                ))
                FROM areas
            ) AS "@areas",
            (
                SELECT json_group_array(json_object(
                    'difficulty', difficulty,
                    'value', difficulty,
                    'count', n
                ))
                FROM difficulties
            ) AS "@difficulties",
            (
                SELECT json_group_array(json_object(
                    'slug', board,
                    'name', boardName,
                    'shortName', shortName,
                    'count', n
                ))
                FROM boards
            ) AS "@institutions",
            (
                SELECT json_group_array(json_object('kind', kind, 'count', n))
                FROM kinds
            ) AS "@kinds",
            (
                SELECT json_group_array(json_object('value', phase, 'count', n))
                FROM phases
            ) AS "@phases",
            (
                SELECT json_group_array(json_object(
                    'slug', subject,
                    'area', area,
                    'id', subjectId,
                    'name', subjectName,
                    'count', n
                ))
                FROM subject_counts
            ) AS "@subjects",
            (
                SELECT json_group_array(json_object(
                    'year', year,
                    'questionCount', n,
                    'count', n
                ))
                FROM years
            ) AS "@years"
    "#;

    db.one(sql, &[]).await
}
