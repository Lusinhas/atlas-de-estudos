use serde_json::json;

use crate::openapi::Contract;
use crate::openapi::types::{array, fields, object, optional, reference};

pub(super) fn register(doc: &mut Contract) {
    doc.schema(
        "StudySupplement",
        object(
            &[],
            json!({
                "check": optional("StudyCheck"),
                "coursePosition": {"type": "integer"},
                "courseTotal": {"type": "integer"},
                "examples": array("StudyExample"),
                "bankExamples": array("StudyExample"),
                "unit": optional("StudyUnit"),
                "fractionModel": reference("StudyFraction"),
                "guided": optional("StudyGuide"),
                "formulaGuide": reference("StudyFormula"),
                "formulaRelation": reference("StudyRelation"),
                "concept": optional("StudyConcept"),
                "application": object(
                    &[],
                    fields(&["questionId", "title", "board"], &[], &[])
                )
            }),
        ),
    );
}
