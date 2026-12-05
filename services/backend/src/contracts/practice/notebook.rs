use serde_json::json;

use super::super::{
    common::{get, option},
    types::{array, fields, items, object, reference},
};
use crate::openapi::Contract;

pub(super) fn register(doc: &mut Contract) {
    doc.schema("Reviews",object(&["items"],json!({"items":{"type":"array","items":object(
        &["skill","title","questions"], json!({
            "skill":{"type":"string","enum":["fracoes","porcentagem"]},"title":{"type":"string"},
            "questions":{"type":"array","items":object(&["id","title"],fields(&["id","title"],&[],&[]))}
        })
    )}})));
    doc.schema(
        "OfflineLesson",
        object(
            &["id", "title", "courseSlug", "urlSlug", "readingMinutes"],
            fields(
                &["id", "title", "courseSlug", "urlSlug"],
                &["readingMinutes"],
                &[],
            ),
        ),
    );
    doc.schema("OfflineList", items("OfflineLesson"));
    doc.schema(
        "OfflinePacket",
        object(
            &["lesson", "questions"],
            json!({
                "lesson":reference("LessonDetail"),"questions":array("QuestionDetail")
            }),
        ),
    );
    doc.schema(
        "SurpriseLesson",
        object(
            &["lessonId", "title", "urlSlug", "slug"],
            fields(&["lessonId", "title", "urlSlug", "slug"], &[], &[]),
        ),
    );
    doc.schema("Surprise", items("SurpriseLesson"));
}

pub(super) fn routes(doc: &mut Contract) {
    doc.operation(
        "get",
        "/api/reviews",
        get(
            "Caderno",
            "Consultar grupos de revisão",
            "Reviews",
            vec![option("questionId")],
            &[],
        ),
    );
    doc.operation(
        "get",
        "/api/offline",
        get(
            "Caderno",
            "Listar aulas disponíveis offline",
            "OfflineList",
            vec![],
            &[],
        ),
    );
    doc.operation(
        "get",
        "/api/offline/{id}",
        get(
            "Caderno",
            "Baixar conteúdo de uma aula",
            "OfflinePacket",
            vec![],
            &["404"],
        ),
    );
}
