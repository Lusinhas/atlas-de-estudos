mod migration;
mod views;

use rusqlite::Connection;

use crate::storage::{apply, migrations};

const POPULATED: &str = "
    INSERT INTO assets(id,key,bucket,mime,alt,created_at)
    VALUES ('icone','media/icone.png','MEDIA','image/png','Frasco','2026');

    INSERT INTO courses(id,slug,title,area,created_at)
    VALUES ('c1','matematica','Matemática','matematica','2026'),
           ('c2','fisica','Física','natureza','2026'),
           ('c3','artes','Artes','artes visuais','2026');

    INSERT INTO subjects(id,slug,name,area,created_at)
    VALUES ('s1','algebra','Álgebra','matematica','2026'),
           ('s2','geral','Geral','','2026'),
           ('s3','historia','História','humanas','2026');

    INSERT INTO modules(id,course_id,slug,title,created_at)
    VALUES ('m1','c1','base','Base','2026');

    INSERT INTO lessons(id,module_id,slug,title,content,published_at,created_at)
    VALUES ('l1','m1','fracoes','Frações','[]','2026','2026');

    INSERT INTO training_tracks(id,slug,title,area,created_at)
    VALUES ('t1','matematica','Trilha','matematica','2026'),
           ('t2','geral','Geral',NULL,'2026');
";

fn upgraded() -> Connection {
    let db = Connection::open_in_memory().unwrap();
    let files = migrations();
    let split = files
        .iter()
        .position(|path| path.ends_with("0123_categories.sql"))
        .unwrap();

    db.execute_batch("PRAGMA foreign_keys = ON").unwrap();

    for file in &files[..split] {
        apply(&db, file);
    }

    db.execute_batch(POPULATED).unwrap();

    for file in &files[split..] {
        apply(&db, file);
    }

    db
}
