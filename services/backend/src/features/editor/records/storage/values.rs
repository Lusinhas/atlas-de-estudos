use super::binding::Binding;
use crate::features::editor::records::fields::Resource;

pub(super) fn metadata(
    fields: &[(&str, String)],
    status: Option<&str>,
    choices: bool,
    bind: &mut Binding,
) -> String {
    let mut change = fields
        .iter()
        .filter(|(column, _)| {
            matches!(
                *column,
                "statement" | "context" | "answer" | "kind" | "theme"
            )
        })
        .map(|(column, value)| format!("{column} IS NOT {value}"))
        .collect::<Vec<_>>()
        .join(" OR ");
    if choices {
        change = "1".into();
    }
    let original = "CASE WHEN json_valid(metadata) THEN CASE WHEN json_type(metadata)='object' THEN metadata ELSE '{}' END ELSE '{}' END";
    let status = status.map(|value| bind.push(value.into()));
    let unchanged = status.map_or_else(
        || "metadata".into(),
        |value| format!("json_patch(({original}),json_object('transcription',json_object('status',{value})))"),
    );
    if change.is_empty() {
        return unchanged;
    }

    format!(
        "CASE WHEN {change} THEN json_patch(({original}),'{{\"transcription\":{{\"status\":\"pending\"}}}}') ELSE {unchanged} END"
    )
}

pub(super) fn duplicate_guard(
    resource: &Resource,
    fields: &[(&str, String)],
    id: &str,
    condition: &mut String,
) {
    let identity: &[&str] = match resource.name {
        "lessons" | "essays" => &["slug"],
        "exams" => &["institution_id", "year", "phase", "booklet"],
        _ => return,
    };
    let table = resource.table;
    let identity = identity
        .iter()
        .map(|column| {
            let value = fields
                .iter()
                .find(|(field, _)| field == column)
                .map_or_else(
                    || format!("{table}.{column}"),
                    |(_, value)| value.clone(),
                );

            format!("other.{column}={value}")
        })
        .collect::<Vec<_>>()
        .join(" AND ");
    condition.push_str(&format!(" AND NOT EXISTS(SELECT 1 FROM {table} other WHERE other.id<>{id} AND {identity})"));
}

pub(super) fn verification_guard(id: &str, condition: &mut String) {
    condition.push_str(&format!(
        " AND (kind<>'objetiva' OR (
            (SELECT count(*) FROM question_choices WHERE question_id={id})>=2
            AND EXISTS(SELECT 1 FROM question_choices WHERE question_id={id} AND letter=questions.answer)
        ))"
    ));
}
