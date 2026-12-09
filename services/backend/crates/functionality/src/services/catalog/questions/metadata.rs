use serde_json::{Map, Value};

use atlas_infrastructure::data::store::field;

pub(crate) fn question(raw: &Value) -> Value {
    let mut fields = select(raw, &["annulled", "keyDisputed"], flag);
    let mut transcript =
        select(&raw["transcription"], &["annulled", "keyDisputed"], flag);
    transcript.extend(select(
        &raw["transcription"],
        &["officialAnswer", "status"],
        Value::is_string,
    ));
    strings(
        &mut transcript,
        &raw["transcription"],
        "correctAssertionCodes",
        usize::MAX,
    );

    let mut source = select(
        &raw["solutionReading"],
        &["url", "provider"],
        Value::is_string,
    );
    source.extend(select(&raw["solutionReading"], &["page"], Value::is_number));
    subobject(&mut fields, "transcription", transcript);
    subobject(&mut fields, "solutionReading", source);
    strings(&mut fields, raw, "hints", 2);

    Value::Object(fields)
}

pub(crate) fn exam(raw: &Value) -> Value {
    Value::Object(select(raw, &["totalOriginal"], |value| {
        value.is_number()
            || value
                .as_str()
                .is_some_and(|text| text.parse::<u32>().is_ok())
    }))
}

pub(crate) fn apply_variant(row: &mut Value) {
    for (target, source) in [
        ("number", "variantNumber"),
        ("code", "variantCode"),
        ("page", "variantPage"),
        ("exam", "variantExam"),
    ] {
        row[target] = field(row, source);
    }

    row["institution"] = row["exam"]["institution"].clone();
}

fn select(
    value: &Value,
    keys: &[&str],
    keep: impl Fn(&Value) -> bool,
) -> Map<String, Value> {
    keys.iter()
        .filter_map(|&key| {
            let item = value.get(key)?;
            keep(item).then(|| (key.to_owned(), item.clone()))
        })
        .collect()
}

fn subobject(object: &mut Map<String, Value>, key: &str, fields: Map<String, Value>) {
    if !fields.is_empty() {
        object.insert(key.into(), Value::Object(fields));
    }
}

fn strings(object: &mut Map<String, Value>, raw: &Value, key: &str, max: usize) {
    if let Some(items) = raw[key].as_array() {
        let public = items
            .iter()
            .filter(|item| item.as_str().is_some_and(|text| !text.trim().is_empty()))
            .take(max)
            .cloned()
            .collect();

        object.insert(key.into(), Value::Array(public));
    }
}

fn flag(value: &Value) -> bool {
    value.is_boolean() || value.is_number()
}
