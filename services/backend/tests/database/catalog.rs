use rusqlite::Result;

use super::fixture::catalog;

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

#[test]
fn search_tracks_edits_and_deletions_and_ignores_accents() -> Result<()> {
    let db = catalog()?;
    let matches = |term: &str| {
        db.query_row(
            "SELECT count(*) FROM questions_terms WHERE questions_terms MATCH ?",
            [term],
            |row| row.get::<_, i64>(0),
        )
    };

    assert_eq!(matches("fracoes")?, 1);

    db.execute(
        "UPDATE questions SET statement_text='Escala cartográfica'",
        [],
    )?;

    assert_eq!(matches("fracoes")?, 0);
    assert_eq!(matches("cartografica")?, 1);

    db.execute("UPDATE questions SET rowid=rowid+1,has_solution=1", [])?;

    let linked: i64 = db.query_row(
        "SELECT count(*) FROM questions q JOIN questions_terms t ON t.rowid=q.rowid
        WHERE questions_terms MATCH 'cartografica'",
        [],
        |row| row.get(0),
    )?;

    assert_eq!(linked, 1);

    db.execute("DELETE FROM questions WHERE id='item'", [])?;

    assert_eq!(matches("cartografica")?, 0);

    Ok(())
}
