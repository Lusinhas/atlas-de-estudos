use serde_json::{Value, json};
use worker::{D1Database, Result};

use super::catalog::hits;
use super::projection::Kind;
use crate::features::catalog::support::{Query, projection::attachments};
use crate::platform::database::{one, text, value};

pub async fn detail(db: &D1Database, kind: Kind, id: &str) -> Result<Option<Value>> {
    let sql = format!(
        "SELECT json_object({}) AS data FROM {}
        WHERE e.id=?1 OR e.slug=?1 OR replace(e.slug,'--','-')=?1
        ORDER BY e.id=?1 DESC,e.slug=?1 DESC LIMIT 1",
        kind.fields(true),
        kind.source()
    );
    let Some(mut item) = one(db, &sql, &[text(id)]).await? else {
        return Ok(None);
    };
    crate::features::media::rewrite_urls(&mut item);

    match kind {
        Kind::Prompt => Ok(Some(
            json!({"assets":attachments(db,&item).await?,"essay":item}),
        )),
        Kind::Model | Kind::Repertoire => Ok(Some(item)),
    }
}

pub async fn library(db: &D1Database, query: &Query) -> Result<Value> {
    let counts=value(db,"SELECT json_object('models',(SELECT count(*) FROM essay_models),
        'repertoires',(SELECT count(*) FROM essay_repertoires),'prompts',(SELECT count(*) FROM student_essay_prompts)) AS data",&[]).await?;
    Ok(
        json!({"counts":counts,"recentModels":hits(db,Kind::Model,query,6).await?,"recentRepertoires":hits(db,Kind::Repertoire,query,6).await?}),
    )
}
