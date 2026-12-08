use serde_json::json;

use super::super::Memo;

#[test]
fn a_memo_answers_within_its_lifetime_and_forgets_on_clear() {
    let memo = Memo::new(10_000);

    assert_eq!(memo.get(1_000), None);

    memo.put(1_000, json!({"accessRequired": true}));

    assert_eq!(memo.get(1_000), Some(json!({"accessRequired": true})));
    assert_eq!(memo.get(10_999), Some(json!({"accessRequired": true})));
    assert_eq!(memo.get(11_000), None);
    assert_eq!(memo.get(999), None);

    memo.clear();

    assert_eq!(memo.get(1_000), None);
}
