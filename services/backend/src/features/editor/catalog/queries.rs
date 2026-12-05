use serde_json::{Value, json};
use worker::{Env, Request, Response, Result};

use super::resource::Resource;
use super::value::decode;
use crate::platform::http::not_found;

pub async fn list(req: &Request, env: &Env, name: &str) -> Result<Response> {
    let Some(resource) = Resource::read(name) else {
        return not_found();
    };
    let db = env.d1("DB")?;
    let mut page = 1usize;
    let mut page_size = 25usize;
    let mut search = String::new();
    let mut institution = String::new();
    for (key, value) in req.url()?.query_pairs() {
        match key.as_ref() {
            "page" => page = value.parse::<usize>().unwrap_or(1).clamp(1, 100_000),
            "pageSize" => {
                page_size = value.parse::<usize>().unwrap_or(25).clamp(1, 100)
            }
            "institutionId" if name == "exams" => {
                institution = value.trim().chars().take(160).collect();
            }
            "search" => search = value.trim().chars().take(120).collect(),
            _ => {}
        }
    }

    let institution_filter = if name == "exams" {
        " AND (?2='' OR institution_id=?2)"
    } else {
        " AND ?2=''"
    };
    let filter = format!(
        " WHERE (?1='' OR id=?1 OR instr(lower({}), lower(?1))>0){institution_filter}",
        resource.search
    );
    let args = [search.into(), institution.into()];
    let total = db
        .prepare(format!(
            "SELECT count(*) AS total FROM {}{filter}",
            resource.table
        ))
        .bind(&args)?
        .first::<usize>(Some("total"))
        .await?
        .unwrap_or_default();
    let offset = (page - 1) * page_size;
    let rows = db
        .prepare(format!(
            "SELECT {} FROM {}{filter} ORDER BY {} LIMIT ?3 OFFSET ?4",
            projection(&resource),
            resource.table,
            resource.order,
        ))
        .bind(&[
            args[0].clone(),
            args[1].clone(),
            (page_size as f64).into(),
            (offset as f64).into(),
        ])?
        .all()
        .await?
        .results::<Value>()?;
    let rows = rows
        .into_iter()
        .map(|row| decode(row, name))
        .collect::<Vec<_>>();

    Response::from_json(&json!({
        "items": rows, "total": total, "page": page,
        "pageSize": page_size, "pageCount": total.div_ceil(page_size),
    }))
}

pub async fn detail(env: &Env, name: &str, id: &str) -> Result<Response> {
    let Some(resource) = Resource::read(name) else {
        return not_found();
    };
    let db = env.d1("DB")?;
    let mut columns = projection(&resource);
    if name == "questions" {
        columns.push_str(",(SELECT json_group_array(json_object('id',id,'letter',letter,'content',json(CASE WHEN json_valid(content) THEN content ELSE 'null' END))) FROM (SELECT id,letter,content FROM question_choices WHERE question_id=questions.id ORDER BY position,letter)) AS choices");
        columns.push_str(
            ",(SELECT json_object('title',s.title,'steps',json(s.steps),
          'why',s.why,'parts',json(s.parts),'sourceProvider',s.source_provider,
          'sourceUrl',s.source_url,'sourcePage',s.source_page,'author',s.author,
          'kind',s.kind) FROM question_solutions s WHERE s.question_id=questions.id
          AND json_valid(s.steps) AND json_valid(s.parts)) AS solution",
        );
    }

    let row = db
        .prepare(format!(
            "SELECT {} FROM {} WHERE id=?",
            columns, resource.table
        ))
        .bind(&[id.into()])?
        .first::<Value>(None)
        .await?;
    match row {
        Some(row) => Response::from_json(&decode(row, name)),
        None => not_found(),
    }
}

fn projection(resource: &Resource) -> String {
    let columns = resource.columns;
    let table = resource.table;
    resource.revision.map_or_else(
        || columns.to_owned(),
        |scope| format!("{columns},coalesce((SELECT revision FROM editorial_revisions WHERE resource='{scope}' AND id={table}.id),'initial') AS revision"),
    )
}
