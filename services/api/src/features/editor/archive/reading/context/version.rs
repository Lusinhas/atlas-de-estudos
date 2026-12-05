use worker::{D1Database, Error as WorkerError, Result};

pub(crate) const PER_PART: usize = 30;

pub(crate) async fn revision(db: &D1Database) -> Result<String> {
    let value = db.prepare("SELECT generation || '-' || version AS revision FROM export_revision WHERE id=1")
        .first::<String>(Some("revision")).await?;
    value.ok_or_else(|| WorkerError::RustError("missing archive revision".into()))
}
