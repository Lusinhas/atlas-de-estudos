use axum::{
    extract::{Request, State},
    response::Response,
};
use serde_json::json;

use crate::services::accounts::{access::origin, session};
use atlas_infrastructure::data::store::Db;
use atlas_interface::{
    request::json_body,
    response::{Failure, Result, reply},
};

#[worker::send]
pub(crate) async fn update(
    State(env): State<worker::Env>,
    mut req: Request,
) -> Result<Response> {
    origin::require(&req, &env)?;
    let db = Db::open(&env)?;
    let owner = session::identify(&db, &req, "full", &env).await?;
    let body = std::mem::take(req.body_mut());
    let data = json_body(Request::new(body), 1024).await?;
    let name = crate::services::accounts::policy::username::read(&data)?;

    let query = format!(
        "UPDATE student_users SET username=?3
         WHERE id=(SELECT u.id {} AND s.level='full')
           AND NOT EXISTS (
               SELECT 1 FROM student_users other
               WHERE other.username=?3 AND other.id<>student_users.id
           )
         RETURNING username",
        session::ACTIVE
    );
    if let Some(row) = db
        .one(
            &query,
            &[
                json!(owner.token_hash),
                json!(owner.email_override),
                json!(name),
            ],
        )
        .await?
    {
        return Ok(reply(200, row));
    }

    session::identify(&db, &req, "full", &env).await?;
    Err(Failure(
        409,
        "USERNAME_TAKEN",
        "Esse nome de usuário já está em uso.",
    ))
}
