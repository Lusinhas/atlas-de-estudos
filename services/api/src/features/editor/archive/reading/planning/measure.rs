use serde::Deserialize;
use worker::{D1Database, D1PreparedStatement, Result};

use super::super::{
    super::format::{Section, projection},
    context::PER_PART,
};

pub(super) async fn measure(
    db: &D1Database,
    section: Section,
) -> Result<D1PreparedStatement> {
    let row = projection(db, section).await?;
    let media = if section.name == "assets" {
        "512+512*((e.bytes+511)/512)"
    } else {
        "0"
    };

    Ok(db.prepare(format!(
        "WITH sizes AS (
           SELECT (row_number() OVER (ORDER BY {})-1)/{} AS page,
             length(cast({row} AS BLOB)) AS chars,{media} AS media
           FROM {} e
         ) SELECT page,count(*) AS count,sum(chars) AS json_bytes,sum(media) AS media_bytes
           FROM sizes GROUP BY page ORDER BY page",
        section.key.iter().map(|key| format!("e.{key}")).collect::<Vec<_>>().join(","),
        page_size(section), section.table,
    )))
}

#[derive(Deserialize)]
pub(super) struct Group {
    pub page: usize,
    pub count: usize,
    pub json_bytes: usize,
    pub media_bytes: usize,
}

pub(super) fn page_size(section: Section) -> usize {
    if section.name == "assets" {
        1
    } else {
        PER_PART
    }
}
