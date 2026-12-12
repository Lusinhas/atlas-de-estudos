use std::fs;
use std::path::Path;

use rusqlite::{Connection, Result};
use serde_json::json;

use super::schema::database;

pub fn apply(db: &Connection, file: &Path) {
    db.execute_batch(&fs::read_to_string(file).unwrap())
        .unwrap_or_else(|error| panic!("{}: {error}", file.display()));
}

pub fn catalog() -> Result<Connection> {
    let db = database();

    db.execute_batch(
        "INSERT INTO institutions VALUES ('board','atlas','Atlas','Atlas','2026');
         INSERT INTO exams(id,source_key,institution_id,year,phase,booklet,kind,title,
             metadata,created_at)
             VALUES('main','original','board',2026,'1ª fase','A','vestibular',
                 'Caderno A','{}','2026'),
             ('other','variant','board',2026,'1ª fase','B','vestibular',
                 'Caderno B','{}','2026');",
    )?;

    let metadata = json!({
        "transcription": {"status": "verified"},
        "occurrences": [
            {
                "examSourceKey": "variant",
                "number": 7,
                "code": "07",
                "answer": "D"
            }
        ]
    });

    db.execute(
        "INSERT INTO questions(id,exam_id,number,statement,statement_text,answer,
             metadata,created_at)
             VALUES('item','main',2,'[]','Medir frações','C',?,'2026')",
        [metadata.to_string()],
    )?;

    Ok(db)
}

pub fn choices(db: &Connection) -> Result<()> {
    db.execute_batch(
        "INSERT INTO question_choices(id,question_id,letter,content,position)
         VALUES ('first','item','C','[]',0),('second','item','D','[]',1)",
    )
}
