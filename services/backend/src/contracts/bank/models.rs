use serde_json::json;

use super::super::types::{array, fields, nullable, object, optional, page, reference};
use crate::openapi::Contract;

pub(super) fn register(doc: &mut Contract) {
    let mut exam = fields(
        &["id", "title", "phase", "booklet", "kind"],
        &["year", "questionCount"],
        &[],
    );
    for key in ["sourceUrl", "answerUrl"] {
        exam[key] = json!({"type":["string","null"]});
    }
    exam["totalOriginal"] = json!({"type":["integer","null"]});
    exam["institution"] = reference("Institution");
    exam["metadata"] =
        object(&[], json!({"totalOriginal":{"type":["integer","string"]}}));
    doc.schema(
        "Exam",
        object(&["id", "title", "year", "institution"], exam),
    );
    doc.schema("ExamPage", page("Exam", json!(null)));
    doc.schema(
        "ExamDetail",
        object(
            &["exam", "questions"],
            json!({
                "exam":reference("Exam"),"questions":page("Question",json!(null))
            }),
        ),
    );

    let mut question = fields(
        &["id", "kind", "title", "statementPreview", "createdAt"],
        &["number"],
        &["hasSolution"],
    );
    for key in ["code", "difficulty", "sourceUrl"] {
        question[key] = json!({"type":["string","null"]});
    }
    question["page"] = json!({"type":["integer","null"]});
    for key in ["subject", "topic"] {
        question[key] = optional("Subject");
    }
    question["exam"] = reference("Exam");
    question["institution"] = reference("Institution");
    let required = ["id", "number", "kind", "exam"];
    doc.schema("Question", object(&required, question.clone()));

    let facets = json!({"type":"array","items":{"type":"object","properties":{
        "value":{"type":"string"},"slug":{"type":"string"},"count":{"type":"integer"},
        "name":{"type":"string"},"shortName":{"type":"string"},"year":{"type":"integer"},
        "questionCount":{"type":"integer"},"area":{"type":"string"}}}});
    doc.schema("QuestionPage",page("Question",json!({"facets":object(&[],
        json!({"areas":facets,"difficulties":facets,"institutions":facets,"kinds":facets,
          "phases":facets,"subjects":facets,"years":facets}))})));
    doc.schema("Choice",object(&["id","letter","content"],json!({
        "id":{"type":"string"},"letter":{"type":"string"},"content":array("Block"),
        "assetId":{"type":["string","null"]},"asset":optional("Asset"),
        "position":{"type":"integer"}
    })));
    doc.schema("Solution",object(&["id","steps","parts"],json!({
        "id":{"type":"string"},"title":{"type":["string","null"]},"steps":array("Block"),
        "parts":{"type":"array","items":object(&[],json!({
            "label":{"type":"string"},"title":{"type":["string","null"]},"blocks":array("Block")
        }))},"why":{"type":["string","null"]},"sourceUrl":{"type":["string","null"]},
        "sourceProvider":{"type":["string","null"]},"sourcePage":{"type":["integer","null"]},
        "author":{"type":["string","null"]},"kind":{"type":"string"}
    })));
    let metadata = object(
        &[],
        json!({
            "annulled":{"type":["boolean","number"]},"keyDisputed":{"type":["boolean","number"]},
            "transcription":object(&[],json!({
                "status":{"type":"string"},"officialAnswer":{"type":"string"},
                "annulled":{"type":["boolean","number"]},"keyDisputed":{"type":["boolean","number"]},
                "correctAssertionCodes":{"type":"array","items":{"type":"string"}}
            })),
            "solutionReading":object(&[],fields(&["url","provider"],&["page"],&[])),
            "hints":{"type":"array","maxItems":2,"items":{"type":"string"}}
        }),
    );
    question.as_object_mut().unwrap().extend(json!({
        "statement":array("Block"),"context":nullable(array("Block")),"metadata":metadata,
        "answer":{"type":["string","null"]},"nextQuestionId":{"type":["string","null"]},
        "choices":array("Choice"),"solution":optional("Solution"),"assets":array("Asset"),
        "hints":{"type":"array","maxItems":2,"items":{"type":"string"}}
    }).as_object().unwrap().clone());
    doc.schema("QuestionDetail", object(&required, question));
}
