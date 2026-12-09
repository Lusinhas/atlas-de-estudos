use serde_json::json;

use super::super::common::{get, list, option, options, sort};
use super::super::types::{fields, object, page, reference};
use crate::openapi::Contract;

pub(super) fn register(doc: &mut Contract) {
    let mut exam = fields(
        &["id", "title", "phase", "booklet", "kind"],
        &["year", "questionCount"],
        &[],
    );
    for key in ["sourceUrl", "answerUrl"] {
        exam[key] = json!({"type": ["string", "null"]});
    }
    exam["totalOriginal"] = json!({"type": ["integer", "null"]});
    exam["institution"] = reference("Institution");
    exam["metadata"] = object(
        &[],
        json!({"totalOriginal": {"type": ["integer", "string"]}}),
    );

    doc.schema(
        "Exam",
        object(&["id", "title", "year", "institution"], exam),
    );

    doc.schema(
        "ExamPage",
        page("Exam", json!({"facets": reference("ExamFacets")})),
    );

    doc.schema(
        "ExamDetail",
        object(
            &["exam", "questions"],
            json!({
                "exam": reference("Exam"),
                "questions": page("Question", json!(null))
            }),
        ),
    );
}

pub(super) fn routes(doc: &mut Contract) {
    let mut exams = options(&["institutions", "years", "kinds", "phases"]);
    exams.extend([option("search"), sort()]);

    doc.operation(
        "get",
        "/api/exams",
        get(
            "Provas",
            "Encontrar provas e cadernos",
            "ExamPage",
            list(exams),
            &["400"],
        ),
    );

    doc.operation(
        "get",
        "/api/exams/{id}",
        get(
            "Provas",
            "Ler prova e suas questões",
            "ExamDetail",
            list(vec![]),
            &["400", "404"],
        ),
    );
}
