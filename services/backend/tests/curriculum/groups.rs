use std::collections::HashMap;

use serde_json::{Value, json};

use crate::features::catalog::assign;

#[test]
fn editorial_groups_take_precedence_and_retain_crosslisted_lessons_once() {
    let stages = vec![
        json!({"slug":"one","position":12,"members":["fallback","main"]}),
        json!({"slug":"two","members":["linked","fallback"]}),
        json!({"slug":"new","members":["linked","fallback"]}),
    ];
    let lessons = vec![
        json!({"id":"fallback","slug":"fallback"}),
        json!({"id":"main","slug":"main"}),
        json!({"id":"linked","slug":"linked","courseSlug":"sibling"}),
        json!({"id":"other","slug":"other"}),
    ];
    let plan = HashMap::from([
        (
            "one".to_owned(),
            vec!["linked".into(), "missing".into(), "main".into()],
        ),
        ("two".to_owned(), vec![]),
    ]);

    let (stages, complements) = assign(stages, lessons, Some(&plan));

    assert_eq!(stages[0]["position"], 0);
    assert_eq!(ids(&stages[0]["lessons"]), vec!["linked", "main"]);
    assert_eq!(stages[0]["lessons"][0]["courseSlug"], "sibling");
    assert_eq!(ids(&stages[1]["lessons"]), Vec::<&str>::new());
    assert_eq!(ids(&stages[2]["lessons"]), vec!["fallback"]);
    assert_eq!(ids(&json!(complements)), vec!["other"]);
    assert!(stages.iter().all(|stage| stage.get("members").is_none()));
}

#[test]
fn courses_without_a_plan_keep_training_members_and_complements() {
    let stages = vec![json!({"slug":"one","position":12,"members":["b","a"]})];
    let lessons = vec![
        json!({"id":"a","slug":"alpha"}),
        json!({"id":"b","slug":"beta"}),
        json!({"id":"c","slug":"complement"}),
    ];

    let (stages, complements) = assign(stages, lessons, None);

    assert_eq!(stages[0]["position"], 12);
    assert_eq!(ids(&stages[0]["lessons"]), vec!["b", "a"]);
    assert_eq!(ids(&json!(complements)), vec!["c"]);
}

fn ids(items: &Value) -> Vec<&str> {
    items
        .as_array()
        .unwrap()
        .iter()
        .map(|item| item["id"].as_str().unwrap())
        .collect()
}
