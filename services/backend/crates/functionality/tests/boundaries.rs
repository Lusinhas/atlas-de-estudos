use atlas_functionality::{
    models::{catalog::Collection, library::conditions::interval},
    queries::catalog::questions::cards,
};
use atlas_interface::models::params::{Params, page};
use axum::http::Uri;

#[test]
fn media_slices_respect_the_object_boundary() {
    for (header, expected) in [
        ("bytes=0-3", Some((0, 3))),
        ("bytes=-3", Some((7, 9))),
        ("bytes=8-999", Some((8, 9))),
        ("bytes=9-", Some((9, 9))),
        ("bytes=-50", Some((0, 9))),
        ("bytes=10-", None),
        ("bytes=-0", None),
        ("bytes=4-2", None),
        ("bytes=1-2,6-8", None),
        ("items=2-4", None),
    ] {
        assert_eq!(interval(header, 10), expected, "{header}");
    }

    assert_eq!(interval("bytes=0-", 0), None);
}

#[test]
fn catalog_filters_accept_repeated_and_delimited_values() {
    let p = Params::new(Some(
        "subjects=medidas%2C+razoes&subjects=fracoes&page=10000&pageSize=100",
    ));

    assert_eq!(p.values("subjects"), ["medidas", "razoes", "fracoes"]);
    assert!(matches!(p.page(), Ok((10_000, 100))));
}

#[test]
fn pagination_rejects_values_outside_its_contract() {
    assert!(matches!(Params::default().page(), Ok((1, 24))));

    for raw in [
        "page=0",
        "page=10001",
        "pageSize=101",
        "pageSize=-1",
        "pageSize=2.5",
    ] {
        assert!(Params::new(Some(raw)).page().is_err(), "{raw}");
    }

    let uri = |raw: &str| format!("/api?{raw}").parse::<Uri>().unwrap();

    assert_eq!(page(&uri("x=1"), "limit", 100, 100).unwrap(), 100);
    assert_eq!(page(&uri("limit=7"), "limit", 100, 100).unwrap(), 7);

    for raw in ["limit=0", "limit=101", "limit=a", "limit=5000000000"] {
        assert!(page(&uri(raw), "limit", 100, 100).is_err(), "{raw}");
    }
}

#[test]
fn writing_lists_bind_each_selected_year_and_institution() {
    let query = Params::new(Some("institutions=unicamp&years=2023&years=2024"));

    for collection in [Collection::Essays, Collection::Models] {
        let selection = collection.select(&query);

        assert_eq!(
            selection.bindings(),
            [r#"["2023","2024"]"#, r#"["unicamp"]"#]
        );
    }
}

#[test]
fn both_question_subject_parameters_select_from_one_set() {
    let query = Params::new(Some("subjects=filosofia&subject=matematica"));
    let selection = cards::selection(&query);

    let set = r#"["filosofia","matematica"]"#;

    assert_eq!(selection.bindings(), [set, set]);
}
