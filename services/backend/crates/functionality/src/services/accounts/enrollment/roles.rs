use serde_json::{Value, json};

use atlas_infrastructure::queries::Db;
use atlas_interface::models::{Failure, Result};
use worker::D1PreparedStatement;

pub(crate) fn create(value: &Value) -> Result<&str> {
    Ok(role(value.get("role"))?.unwrap_or("student"))
}

pub(crate) fn patch(value: &Value) -> Result<[Value; 2]> {
    let data = value.as_object().ok_or_else(Failure::input)?;

    if data.is_empty() || data.keys().any(|key| key != "disabled" && key != "role") {
        return Err(Failure::input());
    }

    let disabled = data
        .get("disabled")
        .map(|value| value.as_bool().ok_or_else(Failure::input))
        .transpose()?;
    let role = role(data.get("role"))?;

    Ok([json!(disabled), json!(role)])
}

pub(crate) fn keep_verified_admin(
    db: &Db,
    args: &[Value],
    access: Option<bool>,
    verification: Option<bool>,
) -> Result<D1PreparedStatement> {
    let mut params = args.to_vec();
    params.extend([json!(access), json!(verification)]);

    db.guard(
        "SELECT 1 FROM student_users u JOIN student_settings p ON p.id=1
         WHERE u.id=?1 AND (
            coalesce(?4,p.access_required)=0 OR
            coalesce(?5,p.email_verification_required)=0 OR u.role<>'admin'
            OR u.disabled=1 OR u.email_verified=0
            OR (coalesce(?2,u.disabled)=0 AND coalesce(?3,u.role)='admin')
            OR EXISTS(SELECT 1 FROM student_users other WHERE other.id<>u.id
                      AND other.role='admin' AND other.disabled=0 AND other.email_verified=1)
         )",
        &params,
    )
}

fn role(field: Option<&Value>) -> Result<Option<&str>> {
    field
        .map(|value| {
            value
                .as_str()
                .filter(|role| matches!(*role, "student" | "editor" | "admin"))
                .ok_or_else(Failure::input)
        })
        .transpose()
}
