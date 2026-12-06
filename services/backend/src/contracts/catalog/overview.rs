use serde_json::json;

use super::super::types::{array, fields, object, optional, reference};
use crate::openapi::Contract;

pub(super) fn register(doc: &mut Contract) {
    let totals = [
        "questions",
        "exams",
        "institutions",
        "lessons",
        "essays",
        "trainingTracks",
    ];

    doc.schema("Totals", object(&totals, fields(&[], &totals, &[])));

    doc.schema(
        "Catalog",
        object(
            &["institutions", "subjects", "years", "areas", "totals"],
            json!({
                "institutions": array("CatalogInstitution"),
                "subjects": array("Subject"),
                "years": array("Year"),
                "areas": array("Area"),
                "totals": reference("Totals")
            }),
        ),
    );

    doc.schema(
        "Search",
        object(
            &["query", "questions", "lessons", "strategies", "essays"],
            json!({
                "query": {"type": "string"},
                "questions": array("Question"),
                "lessons": array("Lesson"),
                "strategies": array("Lesson"),
                "essays": array("Essay")
            }),
        ),
    );

    doc.schema(
        "Dashboard",
        object(
            &[
                "counts",
                "generatedAt",
                "areas",
                "recentEssays",
                "recentLessons",
                "recentQuestions",
                "upcomingExams",
                "trainingTracks",
                "dailyPlan",
            ],
            json!({
                "counts": reference("Totals"),
                "generatedAt": {
                    "type": "string",
                    "format": "date-time"
                },
                "areas": array("Area"),
                "recentEssays": array("Essay"),
                "recentLessons": array("Lesson"),
                "recentQuestions": array("Question"),
                "upcomingExams": array("Exam"),
                "trainingTracks": array("Training"),
                "dailyPlan": object(
                    &["essay", "lesson", "questions", "training"],
                    json!({
                        "essay": optional("Essay"),
                        "lesson": optional("Lesson"),
                        "questions": array("Question"),
                        "training": optional("Training")
                    })
                )
            }),
        ),
    );
}
