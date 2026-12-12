use atlas_functionality::{
    models::catalog::Curriculum, services::catalog::study::courses::navigation,
};
use serde_json::{Value, json};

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

#[test]
fn the_course_lists_each_module_once_and_omits_its_own_summary() {
    let own = json!({"id": "curso", "slug": "matematica"});
    let other = json!({"id": "outro", "slug": "fisica"});
    let unit = json!({"id": "unidade", "slug": "medidas", "title": "Medidas"});
    let lesson =
        |id: &str, course: &Value| json!({"id": id, "course": course, "module": unit});
    let detail = json!({
        "course": own,
        "stages": [{"id": "start", "lessons": [lesson("first", &own)]}],
        "complements": [lesson("extra", &other)]
    });

    let compact = Curriculum::compact(detail);

    assert_eq!(compact["modules"], json!([unit]));
    assert_eq!(
        compact["stages"][0]["lessons"][0],
        json!({"id": "first", "moduleId": "unidade"})
    );
    assert_eq!(
        compact["complements"][0],
        json!({"id": "extra", "course": other, "moduleId": "unidade"})
    );
}
