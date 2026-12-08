use super::{Dependency, Incident, RequestId, incident::enabled};
use serde_json::{json, to_value};

#[test]
fn unexpected_api_errors_only_include_the_server_identifier_category_and_status() {
    let id = RequestId("5e3f7062-8f76-4ed3-babc-72cec31de061".into());

    for status in [0, 200, 302, 404, 429, 499, 600] {
        assert!(Incident::api(status, &id).is_none());
    }

    for status in [500, 503, 599] {
        let event = Incident::api(status, &id).unwrap();
        assert_eq!(
            to_value(event).unwrap(),
            json!({
                "category": "api",
                "status": status,
                "requestId": id.as_str()
            })
        );
    }
}

#[test]
fn maintenance_errors_contain_only_the_fixed_category_and_status() {
    assert_eq!(
        to_value(Incident::maintenance()).unwrap(),
        json!({
            "category": "maintenance",
            "status": 500
        })
    );
}

#[test]
fn monitoring_requires_an_explicit_opt_in() {
    for flag in [
        None,
        Some(""),
        Some("0"),
        Some("true"),
        Some(" 1"),
        Some("01"),
    ] {
        assert!(!enabled(flag));
    }

    assert!(enabled(Some("1")));
}

#[test]
fn health_errors_name_only_the_dependency_that_failed() {
    let id = RequestId("5e3f7062-8f76-4ed3-babc-72cec31de061".into());

    for (dependency, name) in [
        (Dependency::Database, "database"),
        (Dependency::Storage, "storage"),
        (Dependency::DatabaseAndStorage, "databaseAndStorage"),
    ] {
        assert_eq!(
            to_value(Incident::health(dependency, &id)).unwrap(),
            json!({
                "category": "health",
                "status": 503,
                "requestId": id.as_str(),
                "dependency": name
            })
        );
    }
}

#[test]
fn incidents_never_record_request_addresses_or_parameters() {
    let id = RequestId("5e3f7062-8f76-4ed3-babc-72cec31de061".into());
    let allowed = ["category", "status", "requestId", "dependency"];
    let events = [
        Incident::api(500, &id).unwrap(),
        Incident::health(Dependency::DatabaseAndStorage, &id),
        Incident::maintenance(),
    ];

    for event in events {
        let payload = to_value(event).unwrap();
        let text = payload.to_string();

        for key in payload.as_object().unwrap().keys() {
            assert!(allowed.contains(&key.as_str()), "{key}");
        }

        assert!(!text.contains('/') && !text.contains('?'), "{text}");
    }
}
