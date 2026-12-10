#![cfg(not(target_arch = "wasm32"))]

mod access;
mod authorization;
mod contracts;
mod curriculum;
mod factors;
mod host;
mod limits;
mod notebook;
mod openapi;
mod practice;
mod profile;
mod purge;
mod recovery;
mod roles;
mod sections;
mod site;

#[test]
fn local_workers_serve_the_public_catalog_and_protect_editorial_updates() {
    let (fixture, site) = host::Fixture::start();
    openapi::verify(&site);
    practice::verify(&site);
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
fn editors_purge_a_whole_section_only_after_confirming_it() {
    let (fixture, site) = host::Fixture::start();
    let session = contracts::login(&site);

    purge::verify(&site, &session);
    fixture.finish();
}

#[test]
fn restricted_catalog_requires_an_eligible_student() {
    let (fixture, site) = host::Fixture::restricted(false);
    limits::verify(&site);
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

#[test]
fn notebooks_belong_to_signed_in_accounts_when_reading_needs_login() {
    let (fixture, site) = host::Fixture::restricted(false);
    notebook::verify(&site);
    fixture.finish();
}

#[test]
fn notebooks_belong_to_signed_in_accounts_when_reading_is_open() {
    let (fixture, site) = host::Fixture::access("0");
    notebook::open(&site);
    fixture.finish();
}
