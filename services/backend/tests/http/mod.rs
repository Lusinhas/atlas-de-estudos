#![cfg(not(target_arch = "wasm32"))]

mod access;
mod contracts;
mod curriculum;
mod host;
mod openapi;
mod profile;
mod recovery;
mod roles;
mod sections;

#[test]
fn local_workers_serve_the_public_catalog_and_protect_editorial_updates() {
    let (fixture, site) = host::Fixture::start();
    openapi::verify(&site);
    contracts::catalog(&site);
    contracts::request_ids(&site);

    let session = contracts::login(&site);
    contracts::edit(&site, &session, &[]);
    contracts::unpublished_subject(&site, &session);
    curriculum::verify(&site, &session);
    roles::verify_sessions(&site);
    contracts::rotate(&site, &session);
    fixture.finish();
}

#[test]
fn restricted_catalog_requires_an_eligible_student() {
    let (fixture, site) = host::Fixture::restricted(false);
    access::restricted(&site);
    fixture.finish();
}

#[test]
fn email_confirmation_changes_eligibility_once() {
    let (fixture, site) = host::Fixture::restricted(true);
    access::email(&site);
    fixture.finish();
}

#[test]
fn account_names_are_optional_private_and_unique() {
    let (fixture, site) = host::Fixture::restricted(false);
    profile::verify(&site);
    fixture.finish();
}
