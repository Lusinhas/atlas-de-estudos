use serde_json::Value;

use crate::platform::{http::Error, store::Store};

pub fn scope(strategy: bool) -> &'static str {
    if strategy {
        "courseSlug='estrategias-de-prova'"
    } else {
        "courseSlug<>'estrategias-de-prova'"
    }
}

pub async fn list(
    db: &Store,
    p: &crate::platform::http::params::Params,
    page: (u32, u32),
    strategy: bool,
) -> Result<Value, Error> {
    let mut f = crate::platform::store::Filter::default();
    f.require(scope(strategy));

    for (key, col) in [
        ("course", "courseSlug"),
        ("areas", "_area"),
        ("kinds", "kind"),
    ] {
        f.options(p, key, col);
    }

    f.full_text(p, "lessons");
    db.list(
        "atlas_lesson",
        &f,
        "_coursePosition,_modulePosition,position,id",
        page,
    )
    .await
}

pub async fn facets(db: &Store, strategy: bool) -> Result<Value, Error> {
    let scope = scope(strategy);
    let areas = db
        .rows(
            &format!(
                "SELECT _area area,_area value,count(*) count FROM atlas_lesson
        WHERE {scope} GROUP BY _area ORDER BY _area"
            ),
            &[],
        )
        .await?;
    let kinds = db
        .rows(
            &format!(
                "SELECT kind,kind value,count(*) count FROM atlas_lesson
        WHERE {scope} GROUP BY kind ORDER BY kind"
            ),
            &[],
        )
        .await?;
    let courses = db
        .rows(
            &format!(
                "SELECT c.id,c.slug,c.title,c.description,c.position,
        c.area,count(*) count, coalesce(t.stageCount,0) stageCount FROM courses c
        JOIN atlas_lesson l ON l.courseSlug=c.slug
        LEFT JOIN atlas_track t ON t.slug=c.slug
        WHERE {scope} GROUP BY c.id ORDER BY c.position,c.title"
            ),
            &[],
        )
        .await?;

    Ok(serde_json::json!({
        "areas": areas,
        "kinds": kinds,
        "courses": courses
    }))
}
