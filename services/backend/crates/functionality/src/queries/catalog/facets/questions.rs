use atlas_infrastructure::data::store::Store;
use atlas_interface::response::Failure;

pub(crate) async fn questions(db: &Store) -> Result<serde_json::Value, Failure> {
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
        ), categories AS (
            SELECT slug, name, icon
            FROM atlas_area
            WHERE slug IN (SELECT area FROM visible)
        ), areas AS (
            SELECT v.area, sum(v.n) n, c.name, c.icon
            FROM visible v
            LEFT JOIN categories c ON c.slug = v.area
            WHERE v.area <> ''
            GROUP BY v.area
            ORDER BY v.area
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
            SELECT v.subject, v.area, v.subjectId, v.subjectName, sum(v.n) n,
                c.name areaName, c.icon areaIcon
            FROM visible v
            LEFT JOIN categories c ON c.slug = v.area
            WHERE v.subject <> ''
            GROUP BY v.subject
            ORDER BY v.subject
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
                    'slug', area,
                    'name', coalesce(name, area),
                    'icon', json(icon),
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
                    'category', json(CASE WHEN area <> '' THEN json_object(
                        'slug', area,
                        'name', coalesce(areaName, area),
                        'icon', json(areaIcon)
                    ) END),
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
