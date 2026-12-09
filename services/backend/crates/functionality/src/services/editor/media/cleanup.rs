use serde_json::{Value, json};
use worker::{Bucket, D1Database, Env, Result, wasm_bindgen::JsValue};

use crate::queries::editor::media::cleanup::{ABANDON, CLAIMED, DUE, FORGET};

pub async fn cleanup(env: &Env) -> Result<()> {
    let db = env.d1("DB")?;
    let bucket = env.bucket("MEDIA")?;
    let records = db.prepare(DUE).all().await?.results::<Value>()?;

    for row in records {
        let Some(location) = row["location"].as_str() else {
            continue;
        };

        settle(&db, &bucket, location, row["abandoned"] == json!(0)).await?;
    }

    Ok(())
}

async fn settle(
    db: &D1Database,
    bucket: &Bucket,
    location: &str,
    fresh: bool,
) -> Result<()> {
    let args = [JsValue::from_str(location)];

    if fresh {
        db.prepare(ABANDON).bind(&args)?.run().await?;

        return Ok(());
    }

    let claimed = db
        .prepare(CLAIMED)
        .bind(&args)?
        .first::<Value>(None)
        .await?;

    if claimed.is_some() {
        bucket.delete(location).await?;
    }

    db.prepare(FORGET).bind(&args)?.run().await?;

    Ok(())
}
