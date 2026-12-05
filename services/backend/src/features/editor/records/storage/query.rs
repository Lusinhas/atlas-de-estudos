use worker::{D1Database, D1PreparedStatement, Result};

use super::binding::Binding;
use super::values::{duplicate_guard, metadata, verification_guard};
use crate::features::editor::{
    auth::Session,
    records::fields::{Edit, Resource},
};

pub(super) fn statement(
    db: &D1Database,
    resource: &Resource,
    edit: Edit,
    session: &Session,
    id: &str,
    now: &str,
) -> Result<D1PreparedStatement> {
    let mut bind = Binding::default();
    let identifier = bind.push(id.into());
    let actor = bind.push(session.id.clone().into());
    let time = bind.push(now.into());
    let mut condition = format!(
        "EXISTS(SELECT 1 FROM admin_sessions s JOIN admin_users u ON u.id=s.admin_id
          WHERE s.id={actor} AND s.expires_at>{time} AND s.revoked_at IS NULL AND u.disabled=0)"
    );
    for (table, value) in &edit.references {
        let reference = bind.json(value);
        condition.push_str(&format!(
            " AND EXISTS(SELECT 1 FROM {table} WHERE id={reference})"
        ));
    }

    if !edit.media.is_empty() {
        let media = bind.push(
            serde_json::Value::Array(edit.media.clone())
                .to_string()
                .into(),
        );
        condition.push_str(&format!(
            " AND NOT EXISTS (SELECT 1 FROM json_each({media}) ref
             WHERE NOT EXISTS (SELECT 1 FROM assets a
               WHERE (ref.value->>'id' IS NULL OR a.id=ref.value->>'id')
                 AND (ref.value->>'key' IS NULL OR a.key=ref.value->>'key')))"
        ));
    }

    let mut fields = bind.fields(&edit, &time);
    let table = resource.table;
    let sql = if let Some(revision) = edit.revision {
        let revision = bind.push(revision.into());
        let name = bind.push(resource.name.into());
        condition.push_str(&format!(
            " AND id={identifier} AND coalesce((SELECT revision FROM editorial_revisions
            WHERE resource={name} AND id={identifier}),'initial')={revision}"
        ));
        if resource.transcribed() {
            fields.push((
                "metadata",
                metadata(
                    &fields,
                    edit.status.as_deref(),
                    edit.choices.is_some(),
                    &mut bind,
                ),
            ));
        }

        if resource.name == "questions"
            && edit.status.as_deref() == Some("verified")
            && edit.choices.is_none()
        {
            verification_guard(&identifier, &mut condition);
        }

        duplicate_guard(resource, &fields, &identifier, &mut condition);
        let assignments = fields
            .iter()
            .map(|(column, value)| format!("{column}={value}"))
            .collect::<Vec<_>>()
            .join(",");
        format!("UPDATE {table} SET {assignments} WHERE {condition} RETURNING id")
    } else {
        fields.extend([("id", identifier), ("created_at", time)]);
        if resource.transcribed() {
            fields.push((
                "metadata",
                "'{\"transcription\":{\"status\":\"pending\"}}'".into(),
            ));
        } else if resource.name == "exams"
            && !fields.iter().any(|(key, _)| *key == "metadata")
        {
            fields.push(("metadata", "'{}'".into()));
        }

        let (columns, values): (Vec<_>, Vec<_>) = fields.into_iter().unzip();
        format!(
            "INSERT INTO {table}({}) SELECT {} WHERE {condition} ON CONFLICT DO NOTHING RETURNING id",
            columns.join(","),
            values.join(",")
        )
    };

    db.prepare(sql).bind(&bind.values)
}
