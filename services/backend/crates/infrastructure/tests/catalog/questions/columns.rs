use rusqlite::Result;

use crate::storage::catalog;

#[test]
fn stored_columns_follow_the_transcription_and_match_the_views() -> Result<()> {
    let db = catalog()?;
    let stored = || {
        db.query_row(
            "SELECT q.verified, a._visible, q.preview = d.preview, d.verified
             FROM questions q
             JOIN atlas_question a ON a.id = q.id
             JOIN atlas_question_derived d ON d.id = q.id",
            [],
            |row| Ok((row.get(0)?, row.get(1)?, row.get(2)?, row.get(3)?)),
        )
    };

    assert_eq!(stored()?, (1, 1, 1, 1));

    db.execute(
        "UPDATE questions SET metadata = json_set(metadata,
            '$.transcription.status', 'pending')",
        [],
    )?;
    assert_eq!(stored()?, (0, 0, 1, 0));

    db.execute("UPDATE questions SET metadata = 'not json'", [])?;
    assert_eq!(stored()?, (0, 0, 1, 0));

    let verified: i64 =
        db.query_row("SELECT count(*) FROM atlas_verified_question", [], |row| {
            row.get(0)
        })?;

    assert_eq!(verified, 0);

    Ok(())
}
