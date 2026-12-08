use serde_json::{Value, json};

use super::super::sequence::located;

fn row(id: &str, position: u64) -> Value {
    json!({"id": id, "position": position, "total": 40})
}

#[test]
fn neighbours_carry_the_page_where_each_one_sits() {
    let rows = [row("a", 18), row("b", 19), row("c", 20)];
    let found = located(&rows, "b", 18).unwrap();

    assert_eq!(
        found,
        json!({
            "position": 19,
            "total": 40,
            "pageSize": 18,
            "previous": {"id": "a", "page": 1},
            "next": {"id": "c", "page": 2}
        })
    );
}

#[test]
fn the_ends_of_the_selection_have_no_neighbour_and_absent_ids_are_missing() {
    let first = located(&[row("a", 1), row("b", 2)], "a", 18).unwrap();
    let last = located(&[row("y", 39), row("z", 40)], "z", 18).unwrap();

    assert_eq!(first["previous"], Value::Null);
    assert_eq!(first["next"], json!({"id": "b", "page": 1}));
    assert_eq!(last["next"], Value::Null);
    assert_eq!(located(&[], "a", 18).unwrap_err().0, 404);
}
