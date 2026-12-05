use serde_json::json;

pub async fn questions(
    db: &crate::platform::store::Store,
) -> Result<serde_json::Value, crate::platform::http::Error> {
    let mut result = json!({});

    for (key, columns, group, order) in [
        ("areas", "_area area,_area value", "_area", "_area"),
        (
            "difficulties",
            "difficulty,difficulty value",
            "difficulty",
            "difficulty",
        ),
        (
            "institutions",
            "_board slug,json_extract(\"@institution\",'$.name') name,
            json_extract(\"@institution\",'$.shortName') shortName",
            "_board",
            "shortName",
        ),
        ("kinds", "kind", "kind", "kind"),
        ("phases", "_phase value", "_phase", "_phase"),
        (
            "subjects",
            "_subject slug,_area area,json_extract(\"@subject\",'$.id') id,
            json_extract(\"@subject\",'$.name') name",
            "_subject",
            "_subject",
        ),
        (
            "years",
            "_year year,count(*) questionCount",
            "_year",
            "_year DESC",
        ),
    ] {
        let sql = format!(
            "SELECT {columns},count(*) count FROM atlas_question WHERE _visible
             AND {group} IS NOT NULL AND {group} <> '' GROUP BY {group}
             ORDER BY {order}"
        );

        result[key] = json!(db.rows(&sql, &[]).await?);
    }

    Ok(result)
}
