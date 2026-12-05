use serde_json::json;

use crate::openapi::Contract;
use crate::openapi::types::{array, fields, object, reference};

pub(super) fn register(doc: &mut Contract) {
    doc.schema(
        "StudySupplement",
        object(
            &[],
            json!({
                "coursePosition": {"type": "integer"},
                "courseTotal": {"type": "integer"},
                "examples": array("StudyExample"),
                "bankExamples": array("StudyExample"),
                "unit": reference("StudyUnit"),
                "fractionModel": reference("StudyFraction"),
                "guided": reference("StudyGuide"),
                "formulaGuide": reference("StudyFormula"),
                "formulaRelation": reference("StudyRelation"),
                "concept": reference("StudyConcept"),
                "application": object(&[], fields(&["questionId", "title", "board"], &[], &[]))
            }),
        ),
    );
}
