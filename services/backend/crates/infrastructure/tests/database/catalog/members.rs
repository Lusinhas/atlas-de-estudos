use rusqlite::Result;

use super::super::storage::catalog;

#[test]
fn exam_memberships_retain_their_own_number_and_answer() -> Result<()> {
    let db = catalog()?;
    let mut query = db
        .prepare("SELECT examId,number,answer FROM atlas_membership ORDER BY examId")?;
    let items = query
        .query_map([], |row| {
            Ok((
                row.get::<_, String>(0)?,
                row.get::<_, i64>(1)?,
                row.get::<_, String>(2)?,
            ))
        })?
        .collect::<Result<Vec<_>>>()?;

    assert_eq!(
        items,
        [
            ("main".into(), 2, "C".into()),
            ("other".into(), 7, "D".into())
        ]
    );

    let error = db
        .execute("DELETE FROM exams WHERE id='main'", [])
        .unwrap_err();

    assert_eq!(
        error.sqlite_error_code(),
        Some(rusqlite::ErrorCode::ConstraintViolation)
    );

    Ok(())
}
