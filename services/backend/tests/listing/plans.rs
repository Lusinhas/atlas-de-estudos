use rusqlite::Connection;

use super::database;
use crate::{
    features::{
        bank::{exams::order, facets::exams::EXAMS},
        study::{
            facets::totals::COURSES,
            reading::cards::{STRATEGY_COURSE, scope},
        },
        writing::{
            facets::{ESSAYS, MODELS},
            works::Collection,
        },
    },
    transport::params::Params,
};

const BARE: [&str; 8] = [
    "SCAN exams",
    "SCAN e",
    "SCAN essay_prompts",
    "SCAN p",
    "SCAN essay_models",
    "SCAN m",
    "SCAN questions",
    "SCAN q",
];

const HIDDEN: &str = "id NOT IN (SELECT examId FROM atlas_hidden_supplement)";

fn plan(db: &Connection, sql: &str, args: &[&str]) -> Vec<String> {
    let mut statement = db.prepare(&format!("EXPLAIN QUERY PLAN {sql}")).unwrap();

    statement
        .query_map(rusqlite::params_from_iter(args), |row| row.get(3))
        .unwrap()
        .collect::<Result<_, _>>()
        .unwrap()
}

fn indexed(db: &Connection, sql: &str, index: &str) -> Vec<String> {
    let steps = plan(db, sql, &[]);

    assert!(
        steps.iter().all(|step| !BARE.contains(&step.as_str())),
        "{steps:#?}"
    );
    assert!(
        steps.iter().any(|step| step.contains(index)),
        "{index}: {steps:#?}"
    );
    steps
}

fn ordered(db: &Connection, sql: &str, index: &str) {
    let steps = indexed(db, sql, index);

    assert!(
        !steps
            .iter()
            .any(|step| step == "USE TEMP B-TREE FOR ORDER BY"),
        "{steps:#?}"
    );
}

#[test]
fn facets_read_indexes_instead_of_whole_tables() {
    let db = database();
    let courses = COURSES.replace("{scope}", scope(false));
    let steps = plan(&db, &courses, &[STRATEGY_COURSE]);

    assert!(
        steps
            .iter()
            .any(|step| step.contains("atlas_module_lessons"))
    );
    indexed(&db, EXAMS, "COVERING INDEX atlas_exam_");
    indexed(&db, ESSAYS, "INDEX atlas_essay_board_year");
    indexed(&db, MODELS, "COVERING INDEX atlas_model_board_label");
}

#[test]
fn every_sorted_list_walks_an_index() {
    let db = database();
    let exams = |query: &str| {
        let order = order(&Params::new(Some(query)));

        format!("SELECT id FROM atlas_exam_inventory WHERE {HIDDEN} ORDER BY {order}")
    };
    let writing = |collection: Collection, source: &str| {
        let order = collection.order(&Params::new(Some("sort=oldest")));

        format!("SELECT * FROM {source} ORDER BY {order} LIMIT 18")
    };

    ordered(&db, &exams(""), "COVERING INDEX atlas_exam_recent");
    ordered(
        &db,
        &exams("sort=oldest"),
        "COVERING INDEX atlas_exam_oldest",
    );
    ordered(
        &db,
        &writing(Collection::Essays, "atlas_essay WHERE _visible"),
        "INDEX atlas_essay_oldest",
    );
    ordered(
        &db,
        &writing(Collection::Models, "atlas_model"),
        "INDEX atlas_model_oldest",
    );
}
