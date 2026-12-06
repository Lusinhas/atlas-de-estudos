use rusqlite::Result;

use super::super::storage::catalog;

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

    let blocks = serde_json::json!([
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
