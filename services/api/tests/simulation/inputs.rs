use serde_json::json;

use crate::features::simulation::valid_submission;

#[test]
fn omissions_are_valid_but_duplicate_question_ids_are_rejected() {
    let omitted = json!({"id":"a","revision":"initial","choice":null});
    let correct = json!({"id":"b","revision":"initial","choice":"B"});
    assert!(valid_submission(json!({"answers":[omitted, correct]})));
    assert!(!valid_submission(json!({"answers":[omitted, omitted]})));
}

#[test]
fn input_bounds_apply_before_database_queries() {
    let invalid = json!({"id":"a","revision":"initial","choice":"AB"});
    assert!(!valid_submission(json!({"answers":[invalid]})));
    assert!(!valid_submission(json!({"answers":[]})));
    let many: Vec<_> = (0..61)
        .map(|i| json!({"id":i.to_string(),"revision":"initial","choice":"A"}))
        .collect();
    assert!(!valid_submission(json!({"answers":many})));
}
