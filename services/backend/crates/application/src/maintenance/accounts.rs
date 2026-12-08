use atlas_functionality::{
    accounts::{account::limits, enrollment},
    queries::notebook::records,
};
use atlas_infrastructure::data::store::Db;
use atlas_interface::response::Result;
use worker::Env;

pub async fn expire(env: &Env) -> Result<()> {
    let db = Db::open(env)?;

    let counters = limits::cleanup(&db).await;
    let enrollment = enrollment::cleanup(&db).await;
    let now = worker::Date::now().as_millis();
    let notebook = records::purge(&db, now).await;

    counters.and(enrollment).and(notebook)
}
