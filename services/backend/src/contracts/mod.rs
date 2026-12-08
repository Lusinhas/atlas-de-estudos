use utoipa::openapi::OpenApi;

use self::common::Contract;

mod bank;
mod catalog;
mod common;
mod media;
mod practice;
mod reading;
mod site;
mod types;
mod writing;

pub fn document() -> OpenApi {
    let mut contract = Contract::default();
    types::register(&mut contract);
    catalog::register(&mut contract);
    bank::register(&mut contract);
    media::register(&mut contract);
    practice::register(&mut contract);
    reading::register(&mut contract);
    site::register(&mut contract);
    writing::register(&mut contract);

    contract.document()
}
