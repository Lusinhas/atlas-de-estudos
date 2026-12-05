use rusqlite::{OptionalExtension, Result};

use super::fixture::{catalog, choices};

#[test]
fn choice_edits_change_the_revision_used_for_grading() -> Result<()> {
    let db = catalog()?;
    choices(&db)?;

    let revision = || {
        db.query_row(
            "SELECT revision FROM atlas_simulation WHERE id='item'",
            [],
            |r| r.get::<_, String>(0),
        )
        .optional()
    };
    let original = revision()?.unwrap();

    db.execute(
        "UPDATE question_choices SET content='[1]' WHERE id='second'",
        [],
    )?;

    assert_ne!(revision()?.unwrap(), original);
    db.execute("UPDATE questions SET metadata='{}'", [])?;

    assert!(revision()?.is_none());

    Ok(())
}

#[test]
fn grading_skips_disputed_or_annulled_answers() -> Result<()> {
    let db = catalog()?;
    choices(&db)?;

    let sizes = || -> Result<(u32, u32, u32)> {
        db.query_row(
            "SELECT (SELECT count(*) FROM atlas_answer_key),
                (SELECT count(*) FROM atlas_simulation),
                (SELECT count(*) FROM atlas_question)",
            [],
            |row| Ok((row.get(0)?, row.get(1)?, row.get(2)?)),
        )
    };

    for path in [
        "$.keyDisputed",
        "$.transcription.keyDisputed",
        "$.annulled",
        "$.transcription.annulled",
    ] {
        assert_eq!(sizes()?, (1, 1, 1));
        db.execute(
            "UPDATE questions SET metadata=json_set(metadata,?,1)",
            [path],
        )?;

        assert_eq!(sizes()?, (0, 0, 1));
        db.execute(
            "UPDATE questions SET metadata=json_remove(metadata,?)",
            [path],
        )?;
    }

    assert_eq!(sizes()?, (1, 1, 1));

    Ok(())
}
