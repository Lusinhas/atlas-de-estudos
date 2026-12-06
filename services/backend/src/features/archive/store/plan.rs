use crate::features::account::authorize;
use crate::features::archive::format::{Part, TABLES, Table};
use crate::platform::store::Db;
use crate::transport::request::query;
use crate::transport::response::{Failure, Result, reply};
use axum::extract::{Request, State};
use axum::response::Response;
use serde_json::{Value, json};

#[worker::send]
pub async fn plan(State(env): State<worker::Env>, req: Request) -> Result<Response> {
    let db = Db::open(&env)?;
    authorize(&db, &req, &env).await?;

    let revision = revision(&db).await?;
    let names = query(req.uri(), "types");
    let selected = names.as_deref().map(|s| s.split(',').collect::<Vec<_>>());

    if selected.as_ref().is_some_and(|v| {
        v.iter().any(|n| {
            !TABLES
                .iter()
                .any(|t| t.independent() && (t.section() == *n || t.name == *n))
        })
    }) {
        return Err(Failure::input());
    }

    let mut parts = vec![];

    for &t in TABLES.iter().filter(|t| t.independent()) {
        if selected
            .as_ref()
            .is_none_or(|v| v.contains(&t.section()) || v.contains(&t.name))
        {
            parts.extend(partition(&db, t, &revision, parts.len() + 1).await?);
        }
    }

    let mut totals = std::collections::BTreeMap::<String, u64>::new();

    for part in &parts {
        let section = part["section"].as_str().unwrap().to_string();
        *totals.entry(section).or_default() += part["count"].as_u64().unwrap();
    }

    verify(&db, &revision).await?;

    Ok(reply(
        200,
        json!({
            "format": "atlas-package",
            "version": 1,
            "revision": revision,
            "parts": parts,
            "totals": totals
        }),
    ))
}

async fn partition(
    db: &Db,
    t: Table,
    revision: &str,
    number: usize,
) -> Result<Vec<Value>> {
    let media = if t.name == "assets" {
        "bytes AS media,key AS mediaKey"
    } else {
        "NULL AS media,NULL AS mediaKey"
    };
    let sql = format!(
        "SELECT length(cast({} AS blob)) AS size,{media}
        FROM {} ORDER BY {} LIMIT 4096 OFFSET ?",
        t.projection(),
        t.name,
        t.order()
    );
    let mut offset = 0;
    let mut part = Part::new(offset);
    let mut parts = vec![];

    loop {
        let rows = db.rows(&sql, &[json!(offset)]).await?;

        for row in &rows {
            let size = row["size"].as_u64().unwrap_or_default() as usize;
            let media = row["media"].as_u64().map(|n| n as usize);
            let bytes = size + media.unwrap_or(0);

            if bytes > 23 * 1024 * 1024 {
                return Err(Failure::large());
            }

            if part.count > 0
                && (part.count >= 64
                    || part.json_bytes + part.media_bytes + bytes > 8 * 1024 * 1024)
            {
                parts.push(part.describe(t, revision, number + parts.len()));
                part = Part::new(offset);
            }

            part.add(size, row["mediaKey"].as_str().zip(media));
            offset += 1;
        }

        if rows.len() < 4096 {
            break;
        }
    }

    if part.count > 0 {
        parts.push(part.describe(t, revision, number + parts.len()));
    }

    Ok(parts)
}

pub async fn revision(db: &Db) -> Result<String> {
    let row = db
        .one(
            "SELECT generation||'-'||version AS rev FROM export_revision WHERE id=1",
            &[],
        )
        .await?
        .ok_or_else(Failure::conflict)?;

    Ok(row["rev"].as_str().unwrap_or("").to_owned())
}

pub async fn verify(db: &Db, expected: &str) -> Result<()> {
    if revision(db).await? != expected {
        return Err(Failure(
            409,
            "EXPORT_CHANGED",
            "O acervo mudou. Prepare a exportação novamente.",
        ));
    }

    Ok(())
}
