use serde_json::{Value, json};
use worker::{Env, Result};

pub async fn cleanup(env: &Env) -> Result<()> {
    let db = env.d1("DB")?;
    let bucket = env.bucket("MEDIA")?;
    let records = db
        .prepare(
            "SELECT location,abandoned FROM asset_uploads
        WHERE next_check_at<=unixepoch()*1000 ORDER BY next_check_at LIMIT 40",
        )
        .all()
        .await?
        .results::<Value>()?;

    for row in records {
        let Some(location) = row["location"].as_str() else {
            continue;
        };
        let args = [worker::wasm_bindgen::JsValue::from_str(location)];

        if row["abandoned"] == json!(0) {
            db.prepare(
                "UPDATE asset_uploads SET abandoned=1,next_check_at=
                (unixepoch()+300)*1000 WHERE location=? AND abandoned=0",
            )
            .bind(&args)?
            .run()
            .await?;

            continue;
        }

        let claimed = db
            .prepare(
                "SELECT 1 AS yes FROM asset_uploads WHERE location=?1
            AND abandoned=1 AND NOT EXISTS (SELECT 1 FROM assets WHERE
            coalesce(object_key,key)=?1)",
            )
            .bind(&args)?
            .first::<Value>(None)
            .await?;

        if claimed.is_some() {
            bucket.delete(location).await?;
        }

        db.prepare("DELETE FROM asset_uploads WHERE location=? AND abandoned=1")
            .bind(&args)?
            .run()
            .await?;
    }

    Ok(())
}
