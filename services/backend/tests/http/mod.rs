#![cfg(not(target_arch = "wasm32"))]

mod contracts;
mod host;
mod openapi;

#[test]
fn local_workers_serve_the_public_catalog_and_protect_editorial_updates() {
    let (fixture, site) = host::Fixture::start();
    openapi::verify(&site);
    contracts::catalog(&site);
    contracts::request_ids(&site);

    let session = contracts::login(&site);
    contracts::edit(&site, &session);
    contracts::unpublished_subject(&site, &session);
    contracts::rotate(&site, &session);
    fixture.finish();
}
