use serde::Serialize;

use atlas_interface::models::RequestId;
use worker::{Env, web_sys::console};

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Incident<'a> {
    category: Category,
    status: u16,
    #[serde(skip_serializing_if = "Option::is_none")]
    request_id: Option<&'a RequestId>,
    #[serde(skip_serializing_if = "Option::is_none")]
    dependency: Option<Dependency>,
}

#[derive(Serialize)]
#[serde(rename_all = "lowercase")]
enum Category {
    Api,
    Health,
    Maintenance,
}

#[derive(Clone, Copy, Serialize)]
#[serde(rename_all = "camelCase")]
pub enum Dependency {
    Database,
    Storage,
    DatabaseAndStorage,
}

impl<'a> Incident<'a> {
    pub fn api(status: u16, id: &'a RequestId) -> Option<Self> {
        (500..600).contains(&status).then_some(Self {
            category: Category::Api,
            status,
            request_id: Some(id),
            dependency: None,
        })
    }

    pub fn health(dependency: Dependency, id: &'a RequestId) -> Self {
        Self {
            category: Category::Health,
            status: 503,
            request_id: Some(id),
            dependency: Some(dependency),
        }
    }

    pub fn maintenance() -> Self {
        Self {
            category: Category::Maintenance,
            status: 500,
            request_id: None,
            dependency: None,
        }
    }

    pub fn emit(&self, env: &Env) {
        let flag = env
            .var("ATLAS_MONITORING")
            .ok()
            .map(|value| value.to_string());

        if !enabled(flag.as_deref()) {
            return;
        }

        if let Ok(object) = serde_wasm_bindgen::to_value(self) {
            console::error_1(&object);
        }
    }
}

pub(super) fn enabled(flag: Option<&str>) -> bool {
    flag == Some("1")
}

#[cfg(test)]
mod tests {
    use atlas_interface::models::RequestId;
    use serde_json::{json, to_value};

    use super::{Dependency, Incident, enabled};

    #[test]
    fn unexpected_api_errors_only_include_the_server_identifier_category_and_status() {
        let id = RequestId::from("5e3f7062-8f76-4ed3-babc-72cec31de061");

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
        let id = RequestId::from("5e3f7062-8f76-4ed3-babc-72cec31de061");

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
        let id = RequestId::from("5e3f7062-8f76-4ed3-babc-72cec31de061");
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
}
