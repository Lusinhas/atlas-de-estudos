use serde_json::Value;

use atlas_infrastructure::data::store::Store;
use atlas_interface::response::Failure;

const DETAIL: &str = r#"
    SELECT *, _metadata AS "@metadata"
    FROM atlas_exam_inventory
    WHERE id = ?
"#;

pub(crate) async fn detail(
    db: &Store,
    id: &str,
    page: u32,
    size: u32,
) -> Result<[Vec<Value>; 2], Failure> {
    let sql = format!(
        r#"
            SELECT
                q.*,
                m.number AS variantNumber,
                m.code AS variantCode,
                m.page AS variantPage,
                e._card AS "@variantExam"
            FROM atlas_membership m
            JOIN atlas_question q ON q.id = m.questionId
            JOIN atlas_exam e ON e.id = m.examId
            WHERE e.id IN (SELECT memberId FROM atlas_booklet_source WHERE examId = ?)
                AND q._visible
            ORDER BY m.number, q.id
            LIMIT {size} OFFSET {}
        "#,
        (page - 1) * size
    );
    let args = [id];

    db.batch([(DETAIL, &args), (&sql, &args)]).await
}
