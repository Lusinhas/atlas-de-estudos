use serde_json::json;

use super::super::types::{array, fields, items, object, optional, reference};
use crate::openapi::Contract;

pub(super) fn register(doc: &mut Contract) {
    doc.schema("Health", object(&["status","version","time","services"],json!({
        "status":{"type":"string","enum":["ok","degraded"]},"version":{"type":"string"},
        "time":{"type":"string","format":"date-time"},
        "services":object(&["database","storage"],json!({
            "database":{"type":"string","enum":["up","down"]},
            "storage":{"type":"string","enum":["configured","missing"]}
        }))
    })));
    doc.schema(
        "Institution",
        object(
            &["slug", "shortName"],
            fields(&["id", "slug", "name", "shortName"], &[], &[]),
        ),
    );
    doc.schema("Institutions", items("Institution"));
    let mut institution = fields(
        &["slug", "name", "shortName"],
        &["examCount", "questionCount"],
        &[],
    );
    institution["years"] = json!({"type":"array","items":{"type":"integer"}});
    doc.schema(
        "CatalogInstitution",
        object(
            &["slug", "years", "questionCount", "examCount"],
            institution,
        ),
    );
    let mut subject = fields(&["id", "slug", "name", "area"], &["questionCount"], &[]);
    subject["parentId"] = json!({"type":["string","null"]});
    doc.schema("Subject", object(&["id", "slug", "name"], subject));
    doc.schema(
        "Year",
        object(
            &["year", "count", "questionCount"],
            fields(&[], &["year", "count", "questionCount"], &[]),
        ),
    );
    doc.schema(
        "Area",
        object(
            &["area", "subjectCount", "questionCount"],
            fields(&["area"], &["subjectCount", "questionCount"], &[]),
        ),
    );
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
                "institutions":array("CatalogInstitution"),"subjects":array("Subject"),
                "years":array("Year"),"areas":array("Area"),"totals":reference("Totals")
            }),
        ),
    );
    doc.schema("Search", object(&["query","questions","lessons","strategies","essays"],json!({
        "query":{"type":"string"},"questions":array("Question"),"lessons":array("Lesson"),
        "strategies":array("Lesson"),"essays":array("Essay")
    })));
    doc.schema("Dashboard", object(
        &["counts","generatedAt","areas","recentEssays","recentLessons","recentQuestions",
          "upcomingExams","trainingTracks","dailyPlan"],
        json!({"counts":reference("Totals"),"generatedAt":{"type":"string","format":"date-time"},
            "areas":array("Area"),"recentEssays":array("Essay"),"recentLessons":array("Lesson"),
            "recentQuestions":array("Question"),"upcomingExams":array("Exam"),
            "trainingTracks":array("Training"),"dailyPlan":object(
                &["essay","lesson","questions","training"],
                json!({"essay":optional("Essay"),"lesson":optional("Lesson"),
                       "questions":array("Question"),"training":optional("Training")}))
        })));
}
