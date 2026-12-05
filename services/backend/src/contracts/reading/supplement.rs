use serde_json::json;

use super::super::types::{array, fields, object, reference};
use crate::openapi::Contract;

pub(super) fn register(doc: &mut Contract) {
    let texts = json!({"type":"array","items":{"type":"string"}});
    let pairs = json!({"type":"array","items":{
        "type":"array","minItems":2,"maxItems":2,"items":{"type":"string"}
    }});
    let mut example = fields(
        &[
            "title",
            "board",
            "prompt",
            "method",
            "answer",
            "sourceUrl",
            "support",
            "situation",
        ],
        &["year", "number"],
        &[],
    );
    example["questionId"] = json!({"type":["string","null"]});
    example["steps"] = texts.clone();
    doc.schema("StudyExample", object(&[], example));

    doc.schema("StudyUnit", object(&[],json!({
        "title":{"type":"string"},"opening":texts,"terms":pairs,
        "lessons":{"type":"array","items":object(&[],fields(&["title","slug"],&[],&[]))}
    })));
    doc.schema("StudyFraction", object(&[],json!({
        "selected":{"type":"integer"},"total":{"type":"integer"},
        "caption":{"type":"string"},"equivalent":object(&[],fields(&["caption"],&["selected","total"],&[]))
    })));
    doc.schema("StudyGuide", object(&[],json!({
        "title":{"type":"string"},"invite":{"type":"string"},"definition":{"type":"string"},
        "refs":{"type":"array","items":object(&[],fields(&["label","url"],&[],&[]))},
        "steps":{"type":"array","items":object(&[],json!({
            "label":{"type":"string"},"rows":pairs,"explanation":{"type":"string"}
        }))}
    })));
    doc.schema(
        "StudyFormula",
        object(
            &[],
            json!({
                "idea":{"type":"string"},"equations":texts,"symbols":pairs,
                "notes":texts,"example":reference("StudyExample")
            }),
        ),
    );
    doc.schema(
        "StudyRelation",
        object(
            &[],
            json!({
                "tex":{"type":"string"},"spoken":{"type":"string"},
                "terms":pairs,"interpretation":{"type":"string"}
            }),
        ),
    );
    doc.schema("StudyConcept", object(&[],json!({
        "title":{"type":"string"},"definition":{"type":"string"},
        "sections":{"type":"array","items":object(&[],fields(&["title","text"],&[],&[]))}
    })));
    doc.schema("StudySupplement",object(&[],json!({
        "coursePosition":{"type":"integer"},"courseTotal":{"type":"integer"},
        "examples":array("StudyExample"),"bankExamples":array("StudyExample"),
        "unit":reference("StudyUnit"),"fractionModel":reference("StudyFraction"),
        "guided":reference("StudyGuide"),"formulaGuide":reference("StudyFormula"),
        "formulaRelation":reference("StudyRelation"),"concept":reference("StudyConcept"),
        "application":object(&[],fields(&["questionId","title","board"],&[],&[]))
    })));
}
