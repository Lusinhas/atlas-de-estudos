use rusqlite::Result;
use serde_json::json;

use crate::storage::catalog;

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
