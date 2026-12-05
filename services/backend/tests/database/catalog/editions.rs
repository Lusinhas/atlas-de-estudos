use rusqlite::{Connection, Result};

use super::super::storage::catalog;

#[test]
fn shared_boards_include_the_owner_once_and_filter_empty_catalogs() -> Result<()> {
    let db = catalog()?;

    db.execute(
        "INSERT INTO institutions VALUES ('partner','partner','Partner','P','2026')",
        [],
    )?;
    db.execute(
        "UPDATE exams SET metadata='{\"sharedInstitutions\":[\"Atlas\",\"P\",\"partner\"]}'
        WHERE id='main'",
        [],
    )?;

    let count = |table: &str| {
        db.query_row(&format!("SELECT count(*) FROM {table}"), [], |row| {
            row.get::<_, i64>(0)
        })
    };

    assert_eq!(count("atlas_exam_board")?, 3);
    assert_eq!(count("atlas_listed_exam")?, 2);

    db.execute("DELETE FROM questions", [])?;
    db.execute("DELETE FROM exams", [])?;

    assert_eq!(count("atlas_exam_board")?, 0);
    assert_eq!(count("atlas_exam_inventory")?, 0);

    Ok(())
}

#[test]
fn only_a_matching_pair_projects_questions_in_both_editions() -> Result<()> {
    let db = catalog()?;
    let paper = "https://www.comvest.unicamp.br/vest2026/F1/f12026Q_X.pdf";
    let key =
        "https://www.comvest.unicamp.br/wp-content/uploads/2025/10/Q_X-gabarito.pdf";

    db.execute("UPDATE institutions SET slug='unicamp'", [])?;
    db.execute(
        "UPDATE exams SET source_url=?,answer_url=?,booklet='caderno Q/X',
        source_key='prova-unicamp-2026-1a-fase-caderno-q-x' WHERE id='main'",
        [paper, key],
    )?;
    db.execute(
        "UPDATE exams SET source_url=?,answer_url=?,booklet='Q/X',
        source_key='unicamp-2026-1a-fase-q-x-objetiva' WHERE id='other'",
        [paper, key],
    )?;
    db.execute(
        "INSERT INTO questions(id,exam_id,number,statement,statement_text,metadata,created_at)
        SELECT 'extra','other',8,'[]','',metadata,'2026' FROM questions WHERE id='item'",
        [],
    )?;

    assert_eq!(edition_counts(&db)?, (1, 2, 2));

    db.execute("UPDATE questions SET number=10 WHERE id='extra'", [])?;

    assert_eq!(edition_counts(&db)?, (2, 1, 1));

    db.execute("UPDATE questions SET number=8 WHERE id='extra'", [])?;
    db.execute("UPDATE exams SET answer_url=NULL WHERE id='main'", [])?;

    assert_eq!(edition_counts(&db)?, (2, 1, 1));

    Ok(())
}

fn edition_counts(db: &Connection) -> Result<(i64, i64, i64)> {
    db.query_row(
        "SELECT (SELECT count(*) FROM atlas_listed_exam),
        (SELECT questionCount FROM atlas_exam_inventory WHERE id='main'),
        (SELECT questionCount FROM atlas_exam_inventory WHERE id='other')",
        [],
        |row| Ok((row.get(0)?, row.get(1)?, row.get(2)?)),
    )
}
