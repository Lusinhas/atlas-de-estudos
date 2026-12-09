use atlas_functionality::{
    queries::accounts::enrollment::cleanup, queries::notebook::records,
    services::accounts::limits,
};
use atlas_infrastructure::data::store::Db;
use atlas_interface::response::Result;
use worker::Env;

pub async fn expire(env: &Env) -> Result<()> {
    let db = Db::open(env)?;

    let counters = limits::cleanup(&db).await;
    let enrollment = cleanup::cleanup(&db).await;
    let now = worker::Date::now().as_millis();
    let notebook = records::purge(&db, now).await;

    counters.and(enrollment).and(notebook)
}
