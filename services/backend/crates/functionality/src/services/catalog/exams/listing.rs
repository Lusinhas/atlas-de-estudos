use serde_json::Value;

use atlas_infrastructure::data::store::Store;
use atlas_interface::{params::Params, response::Failure};

use super::search;
use crate::queries::catalog::{
    exams::{base, order},
    questions::pages::projected,
};

pub(crate) async fn list(
    db: &Store,
    p: &Params,
    page: (u32, u32),
) -> Result<Value, Failure> {
    let mut f = base(p);

    search::exams(db, p, &mut f).await?;

    projected(db, "atlas_exam_inventory", &f, order(p), page).await
}
