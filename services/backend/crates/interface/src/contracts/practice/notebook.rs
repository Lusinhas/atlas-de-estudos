use serde_json::json;

use super::super::{
    common::{get, option},
    types::{array, fields, items, object, reference},
};
use crate::openapi::Contract;

pub(super) fn register(doc: &mut Contract) {
    let question = object(&["id", "title"], fields(&["id", "title"], &[], &[]));
    let group = object(
        &["skill", "title", "questions"],
        json!({
            "skill": {
                "type": "string",
                "enum": ["fracoes", "porcentagem"]
            },
            "title": {"type": "string"},
            "questions": {
                "type": "array",
                "items": question
            }
        }),
    );

    let reviews = json!({"items": {"type": "array", "items": group}});
    doc.schema("Reviews", object(&["items"], reviews));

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
                "lesson": reference("LessonDetail"),
                "questions": array("QuestionDetail")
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
    let routes = [
        (
            "/api/reviews",
            "Consultar grupos de revisão",
            "Reviews",
            vec![option("questionId")],
            &[][..],
        ),
        (
            "/api/offline",
            "Listar aulas disponíveis offline",
            "OfflineList",
            vec![],
            &[],
        ),
        (
            "/api/offline/{id}",
            "Baixar conteúdo de uma aula",
            "OfflinePacket",
            vec![],
            &["404"],
        ),
    ];

    for (path, summary, schema, parameters, errors) in routes {
        doc.operation(
            "get",
            path,
            get("Caderno", summary, schema, parameters, errors),
        );
    }
}
