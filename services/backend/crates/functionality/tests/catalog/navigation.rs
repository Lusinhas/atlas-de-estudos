use atlas_functionality::services::catalog::study::courses::navigation;
use serde_json::json;

#[test]
fn lessons_follow_the_stages_and_supplements_have_their_own_neighbors() {
    let first = json!({"id": "first"});
    let second = json!({"id": "second"});
    let extra = json!({"id": "extra"});
    let course = json!({
        "stages": [
            {"id": "start", "lessons": [first]},
            {"id": "end", "lessons": [second]}
        ],
        "complements": [extra]
    });

    let start = navigation(&course, "first");

    assert_eq!(start.previous, None);
    assert_eq!(start.next, Some(second.clone()));
    assert_eq!(start.stage.unwrap()["id"], "start");

    let end = navigation(&course, "second");

    assert_eq!(end.previous, Some(first));
    assert_eq!(end.next, None);

    let supplement = navigation(&course, "extra");

    assert_eq!(supplement.previous, None);
    assert_eq!(supplement.next, None);
    assert!(supplement.stage.is_none());
}
