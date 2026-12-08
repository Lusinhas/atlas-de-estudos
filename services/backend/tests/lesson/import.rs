use serde_json::{Value, json};

use super::{valid, with};
use crate::features::archive::{format::table, intake::Ledger};

fn observe(document: Value) -> Result<(), u16> {
    let row = json!({
        "source_key": "unidades",
        "document": document
    });

    Ledger::default()
        .observe(table("lesson_studies").unwrap(), &row)
        .map_err(|failure| failure.0)
}

fn stored(check: Value) -> Value {
    json!(json!({"unit": null, "check": check}).to_string())
}

#[test]
fn imports_apply_the_editor_rules_to_the_study_document() {
    assert_eq!(observe(stored(valid())), Ok(()));
    assert_eq!(observe(stored(Value::Null)), Ok(()));
    assert_eq!(observe(json!(json!({"unit": null}).to_string())), Ok(()));
    assert_eq!(observe(stored(with("answer", json!("C")))), Err(400));
    assert_eq!(
        observe(stored(json!({"prompt": "Sem alternativas"}))),
        Err(400)
    );
}

#[test]
fn documents_that_are_not_json_objects_keep_importing() {
    for document in [json!("texto antigo"), json!("[1, 2]"), Value::Null] {
        assert_eq!(observe(document.clone()), Ok(()), "{document}");
    }
}
