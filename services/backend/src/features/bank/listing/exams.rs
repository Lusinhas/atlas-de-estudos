use axum::{
    Json,
    extract::{Path, RawQuery, State},
};
use serde_json::Value;
use worker::{Env, send};

use crate::platform::{
    http::{Reply, params::Params},
    store::Store,
};

pub async fn list(
    db: &Store,
    p: &Params,
    page: (u32, u32),
) -> Result<Value, crate::platform::http::Error> {
    let mut f = crate::platform::store::Filter::default();

    f.require("id NOT IN (SELECT examId FROM atlas_hidden_supplement)");

    for (key, column) in [
        ("years", "CAST(year AS TEXT)"),
        ("kinds", "kind"),
        ("phases", "phase"),
    ] {
        f.options(p, key, column);
    }

    let boards = p.values("institutions");

    if !boards.is_empty() {
        f.bind(
            "id IN (SELECT examId FROM atlas_exam_board
                WHERE board IN (SELECT value FROM json_each(?)))",
            &serde_json::to_string(&boards).unwrap(),
        );
    }

    f.search(p, "title");
    db.list("atlas_exam_inventory", &f, "year DESC,title,id", page)
        .await
}

#[send]
pub async fn browse(State(env): State<Env>, RawQuery(raw): RawQuery) -> Reply {
    let p = Params::new(raw.as_deref());
    Ok(Json(list(&Store::open(&env)?, &p, p.page()?).await?))
}

#[send]
pub async fn read(
    State(env): State<Env>,
    Path(id): Path<String>,
    RawQuery(raw): RawQuery,
) -> Reply {
    let db = Store::open(&env)?;
    let (page, size) = Params::new(raw.as_deref()).page()?;
    let sql =
        "SELECT *,_metadata AS \"@metadata\" FROM atlas_exam_inventory WHERE id=?";
    let exam = db.one(sql, &[&id]).await?;
    let sql = format!(
        "SELECT q.*,m.number AS variantNumber,m.code AS variantCode,
        m.page AS variantPage,e._card AS \"@variantExam\" FROM atlas_membership m
        JOIN atlas_question q ON q.id=m.questionId JOIN atlas_exam e ON e.id=m.examId
        WHERE e.id IN (SELECT memberId FROM atlas_booklet_source WHERE examId=?)
            AND q._visible ORDER BY m.number,q.id LIMIT {size} OFFSET {}",
        (page - 1) * size
    );
    let mut items = db.rows(&sql, &[&id]).await?;

    for row in &mut items {
        apply_variant(row);
    }

    Ok(Json(serde_json::json!({
        "questions": {
            "items": items,
            "total": exam["questionCount"],
            "page": page,
            "pageSize": size
        },
        "exam": exam
    })))
}

pub fn apply_variant(row: &mut Value) {
    for (target, source) in [
        ("number", "variantNumber"),
        ("code", "variantCode"),
        ("page", "variantPage"),
        ("exam", "variantExam"),
    ] {
        row[target] = crate::platform::store::field(row, source);
    }

    row["institution"] = row["exam"]["institution"].clone();
}
