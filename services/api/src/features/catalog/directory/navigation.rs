use serde_json::{Value, json};
use worker::{D1Database, Result};

use super::counts::{areas, counts};
use crate::features::catalog::{
    exams, lessons, questions, support::Query, training, writing,
};
use crate::platform::http::timestamp;

pub async fn dashboard(db: &D1Database, query: &Query) -> Result<Value> {
    let questions = questions::hits(db, query, 6).await?;
    let lessons = lessons::hits(db, query, false, 6).await?;
    let essays = writing::hits(db, writing::Kind::Prompt, query, 6).await?;
    let tracks = training::tracks(db).await?;
    let plan = json!({"lesson":lessons.first(),"questions":questions,"essay":essays.first(),"training":tracks.first()});

    Ok(
        json!({"generatedAt":timestamp(),"counts":counts(db).await?,"areas":areas(db).await?,
      "upcomingExams":exams::recent(db).await?,"recentQuestions":questions,
      "recentLessons":lessons,"recentEssays":essays,"trainingTracks":tracks,"dailyPlan":plan}),
    )
}

pub async fn search(db: &D1Database, query: &Query) -> Result<Value> {
    let limit = query
        .get("limite")
        .and_then(|n| n.parse::<u32>().ok())
        .filter(|n| (1..=20).contains(n))
        .unwrap_or(12);
    Ok(
        json!({"query":query.search(),"questions":questions::hits(db,query,limit).await?,
      "lessons":lessons::hits(db,query,false,limit).await?,
      "strategies":lessons::hits(db,query,true,limit).await?,
      "essays":writing::hits(db,writing::Kind::Prompt,query,limit).await?}),
    )
}
