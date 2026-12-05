use serde_json::{Map, Value, json};
use worker::{Env, Request, Response, Result};

use super::super::super::format::{SECTIONS, Section, volume_size};
use super::super::context::revision;
use super::super::volumes::manifest;
use super::measure::{Group, measure, page_size};
use crate::platform::http::problem;

pub async fn plan(req: &Request, env: &Env) -> Result<Response> {
    let url = req.url()?;
    let types = url
        .query_pairs()
        .find(|(key, _)| key == "types")
        .map(|(_, value)| value);
    let Some(sections) = selected(types.as_deref()) else {
        return problem(400, "INVALID_INPUT", "Selecione seções válidas.");
    };

    let db = env.d1("DB")?;
    let snapshot = revision(&db).await?;
    let mut statements = Vec::new();
    for section in &sections {
        statements.push(measure(&db, *section).await?);
    }

    let volumes = db.batch(statements).await?;
    let mut totals = Map::new();
    let mut parts = Vec::new();
    for (section, groups) in sections.into_iter().zip(volumes) {
        let pages = groups.results::<Group>()?;
        totals.insert(
            section.name.into(),
            Value::from(pages.iter().map(|p| p.count).sum::<usize>()),
        );

        for page in pages {
            let number = parts.len() + 1;
            let start = page.page * page_size(section);
            let query = format!(
                "section={}&offset={start}&number={number}&revision={snapshot}",
                section.name
            );
            let bytes = volume_size(
                manifest(section, number, &snapshot).len(),
                page.json_bytes + page.count + 1,
            ) + page.media_bytes;
            if bytes > 32 * 1024 * 1024 {
                return problem(
                    413,
                    "PAYLOAD_TOO_LARGE",
                    "Um volume excede 32 MiB descomprimidos.",
                );
            }

            parts.push(json!({
                "number": number, "section": section.name, "count": page.count,
                "bytes": bytes, "filename": format!("atlas-{number:05}-{}.tar.gz", section.name),
                "url": format!("/api/admin/export/part?{query}"),
            }));
        }
    }

    if revision(&db).await? != snapshot {
        return problem(
            409,
            "CONFLICT",
            "O acervo mudou. Gere a exportação novamente.",
        );
    }
    Response::from_json(
        &json!({"version":1,"revision":snapshot,"totals":totals,"parts":parts}),
    )
}

fn selected(types: Option<&str>) -> Option<Vec<Section>> {
    let Some(types) = types else {
        return Some(SECTIONS.to_vec());
    };
    let parsed = types
        .split(',')
        .map(Section::find)
        .collect::<Option<Vec<_>>>()?;
    Some(
        SECTIONS
            .iter()
            .copied()
            .filter(|item| parsed.iter().any(|s| s.name == item.name))
            .collect(),
    )
}
