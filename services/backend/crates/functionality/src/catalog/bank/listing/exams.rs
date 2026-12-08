use axum::{
    Json,
    extract::{Path, RawQuery, State},
};
use serde_json::Value;
use worker::{Env, send};

use super::search;
use atlas_infrastructure::data::{cache::Catalog, store::Store};
use atlas_interface::{Reply, params::Params};

pub async fn list(
    db: &Store,
    p: &Params,
    page: (u32, u32),
) -> Result<Value, atlas_interface::response::Failure> {
    let mut f = base(p);

    search::exams(db, p, &mut f).await?;

    super::cards::projected(db, "atlas_exam_inventory", &f, order(p), page).await
}

pub(crate) fn base(p: &Params) -> atlas_infrastructure::data::store::Filter {
    let mut f = atlas_infrastructure::data::store::Filter::default();

    f.require("id NOT IN (SELECT examId FROM atlas_hidden_supplement)");

    for (key, column) in [
        ("years", "CAST(year AS TEXT)"),
        ("kinds", "kind"),
        ("phases", "phase"),
    ] {
        f.options(p, key, column);
    }

    search::institutions(&mut f, &p.values("institutions"));
    f
}

pub(crate) fn order(p: &Params) -> &'static str {
    match p.one("sort") {
        Some("oldest") => "year, title, id",
        _ => "year DESC, title, id",
    }
}

static FACETS: Catalog = Catalog::new();

#[send]
pub async fn browse(State(env): State<Env>, RawQuery(raw): RawQuery) -> Reply {
    let db = Store::open(&env)?;
    let p = Params::new(raw.as_deref());
    let mut answer = list(&db, &p, p.page()?).await?;

    answer["facets"] = FACETS
        .read(&db, || crate::catalog::bank::facets::exams(&db))
        .await?;

    Ok(Json(answer))
}

#[send]
pub async fn read(
    State(env): State<Env>,
    Path(id): Path<String>,
    RawQuery(raw): RawQuery,
) -> Reply {
    let db = Store::open(&env)?;
    let (page, size) = Params::new(raw.as_deref()).page()?;
    let detail = r#"
        SELECT *, _metadata AS "@metadata"
        FROM atlas_exam_inventory
        WHERE id = ?
    "#;
    let sql = format!(
        r#"
            SELECT
                q.*,
                m.number AS variantNumber,
                m.code AS variantCode,
                m.page AS variantPage,
                e._card AS "@variantExam"
            FROM atlas_membership m
            JOIN atlas_question q ON q.id = m.questionId
            JOIN atlas_exam e ON e.id = m.examId
            WHERE e.id IN (SELECT memberId FROM atlas_booklet_source WHERE examId = ?)
                AND q._visible
            ORDER BY m.number, q.id
            LIMIT {size} OFFSET {}
        "#,
        (page - 1) * size
    );
    let args = [id.as_str()];
    let [exams, mut items] = db.batch([(detail, &args), (&sql, &args)]).await?;
    let mut exam = exams
        .into_iter()
        .next()
        .ok_or_else(atlas_interface::response::Failure::missing)?;
    exam["metadata"] = super::super::metadata::exam(&exam["metadata"]);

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
        row[target] = atlas_infrastructure::data::store::field(row, source);
    }

    row["institution"] = row["exam"]["institution"].clone();
}
