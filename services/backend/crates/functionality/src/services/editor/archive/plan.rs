use serde_json::json;
use std::collections::BTreeSet;

use super::part::Part;
use crate::models::editor::archive::{TABLES, Table, table};
use crate::queries::editor::archive::export;
use atlas_infrastructure::data::store::Db;
use atlas_interface::response::{Failure, Result};

const QUERY_LIMIT: usize = 4096;

pub(crate) fn sections(names: Option<&str>) -> Result<Vec<Table>> {
    let available = TABLES.iter().copied().filter(|table| table.independent());
    let Some(names) = names else {
        return Ok(available.collect());
    };
    let mut requested = BTreeSet::new();

    for name in names.split(',') {
        let table = table(name)?;
        if !table.independent() {
            return Err(Failure::input());
        }

        requested.insert(table.name);
    }

    Ok(available
        .filter(|table| requested.contains(table.name))
        .collect())
}

pub(crate) async fn partition(db: &Db, table: Table) -> Result<Vec<Part>> {
    let sql = export::partition(table, QUERY_LIMIT);
    let mut offset = 0;
    let mut part = Part::new(offset);
    let mut parts = Vec::new();

    loop {
        let rows = db.rows(&sql, &[json!(offset)]).await?;

        for row in &rows {
            let size = row["size"].as_u64().unwrap_or_default();
            let media = row["media"].as_u64();
            let bytes = size + media.unwrap_or_default();

            if bytes > 23 * 1024 * 1024 {
                return Err(Failure::large());
            }

            if part.split_before(bytes as usize) {
                parts.push(part);
                part = Part::new(offset);
            }

            let asset = row["mediaKey"].as_str().zip(media.map(|n| n as usize));
            part.add(size as usize, asset);
            offset += 1;
        }

        if rows.len() < QUERY_LIMIT {
            break;
        }
    }

    if part.count > 0 {
        parts.push(part);
    }

    Ok(parts)
}

#[cfg(test)]
mod tests {
    use super::sections;

    #[test]
    fn selected_sections_follow_archive_order_and_resolve_table_names() {
        let chosen = sections(Some("essay_prompts,assets,essays")).unwrap();
        assert_eq!(
            chosen
                .iter()
                .map(|table| table.section())
                .collect::<Vec<_>>(),
            ["assets", "essays"]
        );
        assert_eq!(sections(None).unwrap()[0].name, "institutions");
        for rejected in ["", "assets,", "question_solutions", "unknown"] {
            assert!(sections(Some(rejected)).is_err());
        }
    }
}
