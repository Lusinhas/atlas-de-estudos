use serde::Deserialize;
use worker::{Env, Result};

use crate::platform::input;

pub async fn sweep(env: &Env) -> Result<()> {
    let db = env.d1("DB")?;
    let now = input::epoch();
    let claimed = db.prepare(
        "UPDATE asset_generations SET cleanup_at=?1,cleaners=cleaners+1,
           cleanup_uncertain=CASE WHEN cleaners>0 THEN 1 ELSE cleanup_uncertain END
         WHERE sequence IN(
           SELECT g.sequence FROM asset_generations g WHERE g.retired IS NOT NULL
           AND g.cleanup_at<=?2
           AND NOT EXISTS(SELECT 1 FROM assets a WHERE coalesce(a.object_key,a.key)=g.retired)
           ORDER BY g.cleanup_at,g.sequence LIMIT 12
         ) RETURNING sequence,retired",
    ).bind(&[((now + 3_600_000) as f64).into(), (now as f64).into()])?.all().await?
        .results::<Retired>()?;
    let bucket = env.bucket("MEDIA")?;

    for row in claimed {
        bucket.delete(&row.retired).await?;
        db.prepare(
            "UPDATE asset_generations SET cleaners=max(cleaners-1,0),
             retired=CASE WHEN retired<>key OR (cleanup_uncertain=0 AND cleaners=1)
                 THEN NULL ELSE retired END WHERE sequence=?",
        )
        .bind(&[(row.sequence as f64).into()])?
        .run()
        .await?;
    }
    Ok(())
}

#[derive(Deserialize)]
struct Retired {
    sequence: u64,
    retired: String,
}
