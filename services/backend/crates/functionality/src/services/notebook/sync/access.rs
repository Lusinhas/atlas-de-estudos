use axum::{extract::Request, http::HeaderValue};
use worker::Env;

use crate::services::accounts::session::{self, Identity};
use atlas_infrastructure::data::store::Db;
use atlas_interface::response::{Failure, Result};

const CLAIM: &str = "x-atlas-student";

pub(crate) async fn owner(db: &Db, req: &Request, env: &Env) -> Result<Identity> {
    let student = account(db, req, env).await?;

    claim(req, &student)?;

    Ok(student)
}

pub(crate) async fn account(db: &Db, req: &Request, env: &Env) -> Result<Identity> {
    session::identify(db, req, "full", env)
        .await
        .map_err(|error| if error.0 == 401 { required() } else { error })
}

pub(crate) fn claim(req: &Request, student: &Identity) -> Result<()> {
    let values = req
        .headers()
        .get_all(CLAIM)
        .iter()
        .map(HeaderValue::as_bytes);

    confirm(values, &student.id)
}

pub(crate) fn confirm<'a>(
    claims: impl IntoIterator<Item = &'a [u8]>,
    student: &str,
) -> Result<()> {
    if claims.into_iter().all(|claim| claim == student.as_bytes()) {
        return Ok(());
    }

    Err(Failure(
        409,
        "OWNER_MISMATCH",
        "Esta aba usa o caderno de outra conta. Recarregue a página para continuar.",
    ))
}

fn required() -> Failure {
    Failure(
        401,
        "SESSION_REQUIRED",
        "Entre na sua conta para usar o caderno.",
    )
}

#[cfg(all(test, not(target_arch = "wasm32")))]
mod tests {
    use super::confirm;

    #[test]
    fn only_the_signed_in_student_may_be_claimed() {
        let refused = |claims: &[&str]| {
            confirm(claims.iter().map(|claim| claim.as_bytes()), "aluno-1")
                .err()
                .map(|failure| (failure.0, failure.1))
        };

        assert_eq!(refused(&[]), None);
        assert_eq!(refused(&["aluno-1"]), None);
        assert_eq!(refused(&["aluno-1", "aluno-1"]), None);

        for claims in [
            &["aluno-2"][..],
            &[""],
            &["ALUNO-1"],
            &["aluno-1", "aluno-2"],
        ] {
            assert_eq!(refused(claims), Some((409, "OWNER_MISMATCH")), "{claims:?}");
        }
    }
}
