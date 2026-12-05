use std::collections::HashSet;

use serde_json::json;
use worker::{D1Database, Response, Result, Url};

use super::{ELIGIBLE, MAX_ITEMS, RESERVED, VERSION};
use crate::features::catalog::support::projection::attachments;
use crate::platform::{
    database::{int, one, rows, text},
    http,
};

pub async fn draw(db: &D1Database, url: Url) -> Result<Response> {
    let mut filters = Vec::new();
    let mut args = Vec::new();
    let mut count = 10;
    let mut seen = HashSet::new();

    for (name, value) in url.query_pairs() {
        if matches!(name.as_ref(), "institution" | "subject" | "count")
            && !seen.insert(name.to_string())
        {
            return http::problem(400, "INVALID_FILTER", "Envie cada filtro uma vez.");
        }

        if name == "count" {
            let Some(n) = value
                .parse::<u32>()
                .ok()
                .filter(|n| (1..=MAX_ITEMS).contains(n))
            else {
                return http::problem(
                    400,
                    "INVALID_COUNT",
                    "Escolha entre 1 e 60 questões.",
                );
            };
            count = n;
            continue;
        }
        let column = match name.as_ref() {
            "institution" => "i.slug",
            "subject" => "s.slug",
            _ => continue,
        };

        if value.is_empty() {
            continue;
        }
        if value.len() > 120
            || !value
                .bytes()
                .all(|c| c.is_ascii_alphanumeric() || c == b'-')
        {
            return http::problem(
                400,
                "INVALID_FILTER",
                "Filtro de simulado inválido.",
            );
        }
        filters.push(format!(" AND {column}=?"));
        args.push(text(&value));
    }
    args.push(int(count));

    let query = format!("WITH {RESERVED}
        SELECT json_object('id',q.id,'revision',{VERSION},'number',q.number,
          'board',i.short_name,'year',e.year,'subject',s.name,'subjectSlug',s.slug) AS data
        FROM student_questions q JOIN exams e ON e.id=q.exam_id
        JOIN institutions i ON i.id=e.institution_id LEFT JOIN subjects s ON s.id=q.subject_id
        LEFT JOIN simulation_versions v ON v.question_id=q.id
        WHERE {ELIGIBLE} {} ORDER BY random() LIMIT ?",
        filters.join(""));
    let items = rows(db, &query, &args).await?;
    Response::from_json(&json!({"items":items}))
}

pub async fn read(db: &D1Database, id: &str) -> Result<Response> {
    let sql = format!("WITH {RESERVED} SELECT json_object('id',q.id,'revision',{VERSION},
        'statement',json(q.statement),'context',json(q.context),
        'choices',json((SELECT json_group_array(json_object('letter',c.letter,
            'content',json(c.content),'assetId',c.asset_id) ORDER BY c.position,c.letter)
            FROM question_choices c WHERE c.question_id=q.id))) AS data
        FROM student_questions q LEFT JOIN simulation_versions v ON v.question_id=q.id
        WHERE q.id=? AND {ELIGIBLE}");
    let Some(mut item) = one(db, &sql, &[text(id)]).await? else {
        return http::not_found();
    };
    item["assets"] = json!(attachments(db, &item).await?);
    crate::features::media::rewrite_urls(&mut item);
    Response::from_json(&item)
}
