use axum::Router;
use axum::routing::{get, patch, post};
use worker::Env;

use crate::handlers::accounts::account::{login, session};
use crate::handlers::accounts::factors::{enrollment, login as factor, manage};
use crate::handlers::accounts::management::{accounts, policies, read};
use crate::handlers::accounts::recovery::{options, request, reset};
use crate::handlers::accounts::registration::{accounts as register, verification};
use crate::handlers::accounts::site::{icon, identity};
use crate::handlers::accounts::student::{credentials, password, profile, status};

pub fn router() -> Router<Env> {
    site()
        .merge(account())
        .merge(student())
        .merge(enrollment())
        .merge(factors())
}

fn site() -> Router<Env> {
    Router::new()
        .route("/api/site", get(identity::public))
        .route("/api/site/icon/{key}", get(icon::serve))
        .route(
            "/api/admin/site",
            get(identity::read).patch(identity::update),
        )
}

fn account() -> Router<Env> {
    Router::new()
        .route("/api/admin/login", post(login::login))
        .route("/api/admin/me", get(session::me))
        .route("/api/admin/logout", post(session::logout))
        .route("/api/admin/password", post(login::password))
}

fn student() -> Router<Env> {
    Router::new()
        .route("/api/student/session", get(status::status))
        .route("/api/student/profile", patch(profile::update))
        .route("/api/student/login", post(credentials::login))
        .route("/api/student/logout", post(credentials::logout))
        .route("/api/student/password", post(password::change))
}

fn enrollment() -> Router<Env> {
    registration().merge(management()).merge(recovery())
}

fn registration() -> Router<Env> {
    Router::new()
        .route("/api/student/register", post(register::register))
        .route("/api/student/resend", post(verification::resend))
        .route("/api/student/verify", post(verification::verify))
}

fn management() -> Router<Env> {
    Router::new()
        .route(
            "/api/admin/student-settings",
            get(policies::read).patch(policies::change),
        )
        .route(
            "/api/admin/students",
            get(read::list).post(accounts::create),
        )
        .route("/api/admin/students/{id}", patch(accounts::toggle))
}

fn recovery() -> Router<Env> {
    Router::new()
        .route("/api/student/password/reset/options", post(options::show))
        .route("/api/student/password/reset/request", post(request::send))
        .route(
            "/api/student/password/reset/complete",
            post(reset::complete),
        )
}

fn factors() -> Router<Env> {
    Router::new().nest(
        "/api/student/mfa",
        Router::new()
            .route("/", get(manage::list))
            .route("/totp/start", post(enrollment::start_totp))
            .route("/totp/finish", post(enrollment::finish_totp))
            .route("/passkeys/start", post(enrollment::start_passkey))
            .route("/passkeys/finish", post(enrollment::finish_passkey))
            .route("/passkeys/confirm", post(enrollment::confirm_passkey))
            .route("/login/totp", post(factor::totp))
            .route("/login/passkeys/start", post(factor::start_passkey))
            .route("/login/passkeys/finish", post(factor::finish_passkey))
            .route("/remove", post(manage::revoke)),
    )
}
