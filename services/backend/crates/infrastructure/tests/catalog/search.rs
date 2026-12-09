use rusqlite::Result;
use serde_json::json;

use crate::storage::catalog;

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

#[test]
fn question_previews_use_four_readable_fragments_or_the_question_number() -> Result<()>
{
    let db = catalog()?;
    let preview = || {
        db.query_row("SELECT statementPreview FROM atlas_question", [], |row| {
            row.get::<_, String>(0)
        })
    };

    assert_eq!(preview()?, "Questão 2");

    let blocks = json!([
        {"type": "heading", "text": "Gráfico"},
        {
            "type": "figure",
            "asset": {
                "caption": "Escala",
                "alt": "Régua"
            }
        },
        {
            "type": "paragraph",
            "role": "note",
            "text": "Nota"
        },
        {
            "type": "subitems",
            "items": [
                {
                    "blocks": [
                        {"type": "paragraph", "text": " A "},
                        {"type": "quote", "text": "B"}
                    ]
                }
            ]
        },
        {
            "type": "list",
            "items": ["C", "D"]
        },
        {"type": "paragraph", "text": "E"}
    ]);

    db.execute("UPDATE questions SET statement=?", [blocks.to_string()])?;

    assert_eq!(preview()?, "Escala A B C D");

    Ok(())
}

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
