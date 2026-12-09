use serde_json::{Value, json};
use worker::{D1PreparedStatement, Env};

use crate::queries::accounts::site::record::{Brand, State};
use crate::services::accounts::{access::Identity, site::plan::Plan};
use atlas_infrastructure::data::store::Db;
use atlas_interface::response::Result;

pub(crate) const CURRENT: &str = "
    SELECT 1 FROM site_identity
    WHERE id = 1
        AND name = ?1
        AND short_name = ?2
        AND icon_key IS ?3
        AND updated_at = ?4
";

pub(crate) const SAVE: &str = "
    UPDATE site_identity
    SET name = ?1,
        short_name = ?2,
        icon_key = ?3,
        updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now'),
        updated_by = ?4
    WHERE id = 1
";

pub(crate) async fn statements(
    env: &Env,
    db: &Db,
    admin: &Identity,
    current: &Brand,
    plan: Plan,
) -> Result<Vec<D1PreparedStatement>> {
    let mut statements = vec![current.guard(db)?];

    if let Some(image) = plan.image {
        statements.push(crate::queries::accounts::site::store::register(db, &image)?);
        crate::queries::accounts::site::store::put(env, image).await?;
    }

    for (field, action) in plan.edits {
        statements.push(admin.audit(db, action, "site_identity", field)?);
    }

    statements.push(plan.next.save(db, &admin.id)?);
    Ok(statements)
}

impl Brand {
    fn guard(&self, db: &Db) -> Result<D1PreparedStatement> {
        let values = [
            json!(self.state.name),
            json!(self.state.short_name),
            json!(self.state.icon),
            json!(self.updated_at),
        ];

        db.guard(CURRENT, &values)
    }
}

impl State {
    fn save(&self, db: &Db, by: &Value) -> Result<D1PreparedStatement> {
        let values = [
            json!(self.name),
            json!(self.short_name),
            json!(self.icon),
            by.clone(),
        ];

        db.sql(SAVE, &values)
    }
}
