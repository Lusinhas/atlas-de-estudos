use std::collections::BTreeSet;

use crate::transport::response::{Failure, Result};

mod projection;
mod schema;

pub(crate) use schema::{TABLES, Table, table};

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
