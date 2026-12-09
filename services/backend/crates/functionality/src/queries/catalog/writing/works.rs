use serde_json::Value;

use atlas_infrastructure::data::store::Store;
use atlas_interface::response::Failure;

use crate::models::catalog::Collection;

const REPERTOIRE: &str = "
    SELECT *
    FROM atlas_repertoire
    WHERE id = ?1 OR slug = ?1
";

const MODEL: &str = r#"
    SELECT m.*, r.content AS "@content", r.comments AS "@comments"
    FROM atlas_model m
    JOIN essay_models r ON r.id = m.id
    WHERE m.id = ?1 OR m.slug = ?1 OR m.urlSlug = ?1
"#;

const ESSAY: &str = r#"
    SELECT e.*, p.context AS "@context", e._visible AS visible
    FROM atlas_essay e
    JOIN essay_prompts p ON p.id = e.id
    WHERE e.id = ?1 OR e.slug = ?1
"#;

const COUNTS: &str = "SELECT
        (SELECT count(*) FROM atlas_model) AS models,
        (SELECT count(*) FROM atlas_essay WHERE _visible) AS prompts,
        (SELECT count(*) FROM atlas_repertoire) AS repertoires";

pub(crate) async fn work(
    db: &Store,
    collection: &Collection,
    id: &str,
) -> Result<Value, Failure> {
    let sql = match collection {
        Collection::Repertoires => REPERTOIRE,
        Collection::Models => MODEL,
        Collection::Essays => ESSAY,
    };

    db.one(sql, &[id]).await
}

pub(crate) async fn library(db: &Store) -> Result<[Vec<Value>; 3], Failure> {
    let (model, model_order) = Collection::Models.source();
    let (repertoire, repertoire_order) = Collection::Repertoires.source();
    let models = format!("SELECT * FROM {model} ORDER BY {model_order} LIMIT 6");
    let repertoires =
        format!("SELECT * FROM {repertoire} ORDER BY {repertoire_order} LIMIT 6");

    db.batch([(COUNTS, &[]), (&models, &[]), (&repertoires, &[])])
        .await
}
