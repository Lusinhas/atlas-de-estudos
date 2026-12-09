use serde_json::{Value, json};

use crate::queries::accounts::site::record::{Brand, NAME, SHORT_NAME};
use atlas_infrastructure::services::crypto::hash;

impl Brand {
    pub(crate) fn public(&self) -> Value {
        json!({
            "name": self.state.name,
            "shortName": self.state.short_name,
            "icon": self.icon(),
            "version": self.version()
        })
    }

    pub(crate) fn admin(&self) -> Value {
        let mut view = self.public();

        view["updatedAt"] = json!(self.updated_at);
        view["updatedBy"] = self.updated_by.clone();
        view["defaults"] = json!({
            "name": NAME,
            "shortName": SHORT_NAME
        });
        view
    }

    pub(crate) fn version(&self) -> String {
        let source = json!([
            self.state.name,
            self.state.short_name,
            self.state.icon,
            self.updated_at
        ]);

        hash(source.to_string().as_bytes())[..16].to_owned()
    }

    fn icon(&self) -> Value {
        let (Some(key), Some(side)) = (&self.state.icon, self.side) else {
            return Value::Null;
        };

        json!({
            "key": key,
            "url": format!("/api/site/icon/{key}"),
            "width": side,
            "height": side
        })
    }
}
