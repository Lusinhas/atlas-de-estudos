use serde_json::json;

use super::super::{
    Contract,
    common::get,
    types::{fields, object},
};

const KEYS: [&str; 6] = [
    "lessons",
    "questions",
    "exams",
    "simulations",
    "writing",
    "training",
];

pub(super) fn register(doc: &mut Contract) {
    let mut read = get(
        "Catálogo",
        "Consultar as seções visíveis aos estudantes",
        "Sections",
        vec![],
        &[],
    );
    read["description"] =
        json!("Informa sem sessão quais seções estão abertas aos estudantes.");
    let visible = object(&KEYS, fields(&[], &[], &KEYS));

    doc.operation("get", "/api/sections", read);
    doc.schema(
        "Sections",
        object(&["visible"], json!({ "visible": visible })),
    );
}
