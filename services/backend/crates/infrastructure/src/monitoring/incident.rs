use serde::Serialize;

use atlas_interface::RequestId;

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

    pub fn emit(&self, env: &worker::Env) {
        let flag = env
            .var("ATLAS_MONITORING")
            .ok()
            .map(|value| value.to_string());

        if !enabled(flag.as_deref()) {
            return;
        }

        if let Ok(object) = serde_wasm_bindgen::to_value(self) {
            worker::web_sys::console::error_1(&object);
        }
    }
}

pub(super) fn enabled(flag: Option<&str>) -> bool {
    flag == Some("1")
}
