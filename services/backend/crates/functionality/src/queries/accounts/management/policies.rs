use serde_json::{Value, json};
use worker::D1PreparedStatement;

use atlas_infrastructure::queries::Db;
use atlas_interface::models::Result;

const GUARD: &str = "SELECT 1 FROM student_settings WHERE id=1 AND (
                (coalesce(?1,access_required)=0 AND coalesce(?3,0)=0) OR
                ((access_required=1 OR ?3=1)
                  AND (email_verification_required=1 OR coalesce(?2,0)=0)) OR
                EXISTS(SELECT 1 FROM student_users WHERE role='admin' AND disabled=0
                       AND (coalesce(?2,email_verification_required)=0 OR email_verified=1))
             ) AND (
                coalesce(?4,0)=0 OR coalesce(?3,?1,access_required)=0 OR
                EXISTS(SELECT 1 FROM student_users
                       WHERE role='admin' AND disabled=0 AND email_verified=1)
             )";

const UPDATE: &str = "UPDATE student_settings SET
             access_required=coalesce(?1,access_required),
             registration_open=coalesce(?2,registration_open),
             email_verification_required=coalesce(?3,email_verification_required)
             WHERE id=1";

pub(crate) fn guard(
    db: &Db,
    values: &[Value; 3],
    access_override: Option<bool>,
    verification: Option<bool>,
) -> Result<D1PreparedStatement> {
    let args = [
        values[0].clone(),
        values[2].clone(),
        json!(access_override),
        json!(verification),
    ];

    db.guard(GUARD, &args)
}

pub(crate) fn update(db: &Db, values: &[Value; 3]) -> Result<D1PreparedStatement> {
    db.sql(UPDATE, values)
}
