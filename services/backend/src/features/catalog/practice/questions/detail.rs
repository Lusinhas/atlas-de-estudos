use serde_json::{Value, json};
use worker::{D1Database, Result};

use super::projection::{JOINS, summary};
use crate::features::catalog::support::projection::{ASSET, attachments};
use crate::platform::database::{one, text};

pub async fn detail(db: &D1Database, id: &str) -> Result<Option<Value>> {
    let choice = format!(
        "json_object('id',ch.id,'letter',ch.letter,'position',ch.position,'content',json(ch.content),
        'assetId',ch.asset_id,'asset',json((SELECT {ASSET} FROM assets a WHERE a.id=ch.asset_id)))"
    );
    let sql = format!(
        "SELECT json_set({},
      '$.statement',json(q.statement),'$.context',json(coalesce(q.context,'null')),
      '$.answer',q.answer,
      '$.metadata',json_remove(q.metadata,'$.solutionHistory'),
      '$.nextQuestionId',(SELECT n.id FROM student_questions n WHERE n.exam_id=q.exam_id
         AND (n.number,n.id)>(q.number,q.id) ORDER BY n.number,n.id LIMIT 1),
      '$.choices',json((SELECT json_group_array(json(data)) FROM (
          SELECT {choice} AS data FROM question_choices ch WHERE ch.question_id=q.id
          ORDER BY ch.position,ch.letter))),
      '$.solution',json((SELECT json_object('id',s.id,'title',s.title,'steps',json(s.steps),
          'why',s.why,'parts',json(s.parts),'sourceProvider',s.source_provider,
          'sourceUrl',s.source_url,'sourcePage',s.source_page,'author',s.author,'kind',s.kind)
          FROM question_solutions s WHERE s.question_id=q.id))
    ) AS data FROM {JOINS} WHERE q.id=?",
        summary()
    );
    let Some(mut record) = one(db, &sql, &[text(id)]).await? else {
        return Ok(None);
    };
    let hints = record["metadata"]["hints"]
        .as_array()
        .into_iter()
        .flatten()
        .filter_map(Value::as_str)
        .map(str::trim)
        .filter(|hint| !hint.is_empty())
        .take(2)
        .collect::<Vec<_>>();
    record["hints"] = json!(hints);
    if let Some(metadata) = record["metadata"].as_object_mut() {
        metadata.remove("hints");
    }
    record["assets"] = json!(attachments(db, &record).await?);
    crate::features::media::rewrite_urls(&mut record);

    Ok(Some(record))
}
