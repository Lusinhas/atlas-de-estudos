pub(crate) const PER_PART: usize = 30;

pub(crate) async fn revision(db: &worker::D1Database) -> worker::Result<String> {
    let value = db.prepare("SELECT generation || '-' || version AS revision FROM export_revision WHERE id=1")
        .first::<String>(Some("revision")).await?;
    value.ok_or_else(|| worker::Error::RustError("missing archive revision".into()))
}
