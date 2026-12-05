use std::fs;

use rusqlite::{Connection, Result};

pub fn migrations() -> Vec<std::path::PathBuf> {
    let mut files: Vec<_> = fs::read_dir("migrations")
        .unwrap()
        .map(|entry| entry.unwrap().path())
        .filter(|file| file.extension().is_some_and(|ext| ext == "sql"))
        .collect();
    files.sort();

    files
}

pub fn apply(db: &Connection, file: &std::path::Path) {
    db.execute_batch(&fs::read_to_string(file).unwrap())
        .unwrap_or_else(|error| panic!("{}: {error}", file.display()));
}

pub fn catalog() -> Result<Connection> {
    let db = Connection::open_in_memory()?;
    db.execute_batch("PRAGMA foreign_keys = ON")?;

    for file in migrations() {
        apply(&db, &file);
    }

    db.execute_batch(
        "INSERT INTO institutions VALUES ('board','atlas','Atlas','Atlas','2026');
         INSERT INTO exams(id,source_key,institution_id,year,phase,booklet,kind,title,
             metadata,created_at)
             VALUES('main','original','board',2026,'1ª fase','A','vestibular',
                 'Caderno A','{}','2026'),
             ('other','variant','board',2026,'1ª fase','B','vestibular',
                 'Caderno B','{}','2026');",
    )?;

    let metadata = serde_json::json!({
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
