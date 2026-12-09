use atlas_functionality::services::catalog::practice::scoring::score;
use atlas_infrastructure::queries::decode;
use serde_json::Value;
use serde_json::json;

#[test]
fn grading_preserves_order_and_excludes_changed_material() {
    let answers = [
        json!({
            "id": "third",
            "revision": "r1",
            "choice": "B"
        }),
        json!({
            "id": "second",
            "revision": "old",
            "choice": "C"
        }),
        json!({
            "id": "first",
            "revision": "r2",
            "choice": null
        }),
        json!({
            "id": "last",
            "revision": "r3",
            "choice": "A"
        }),
    ];
    let records = [
        json!({
            "id": "first",
            "revision": "r2",
            "answer": "A"
        }),
        json!({
            "id": "second",
            "revision": "new",
            "answer": "C"
        }),
        json!({
            "id": "third",
            "revision": "r1",
            "answer": "B"
        }),
        json!({
            "id": "last",
            "revision": "r3",
            "answer": "D"
        }),
    ];
    let report = score(&answers, &records);

    assert_eq!(report["items"][0]["id"], "third");
    assert_eq!(report["items"][1]["answer"], Value::Null);

    for key in ["correct", "incorrect", "omitted", "changed"] {
        assert_eq!(report[key], 1);
    }
}

#[test]
fn json_projection_omits_internal_columns_and_restores_nested_data() {
    let row = json!({
        "id": "p",
        "@choices": "[1,2]",
        "#reviewed": 1,
        "@cover": null,
        "_secret": "internal"
    });

    assert_eq!(
        decode(row),
        json!({
            "id": "p",
            "choices": [1, 2],
            "reviewed": true,
            "cover": null
        })
    );
}
