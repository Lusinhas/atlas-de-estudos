use serde_json::json;

use crate::openapi::Contract;
use crate::openapi::types::{array, fields, object, optional, reference};

pub(super) fn register(doc: &mut Contract) {
    let mut course = fields(&["id", "slug", "title", "area"], &["position"], &[]);
    course["description"] = json!({"type": ["string", "null"]});
    course["cover"] = optional("Asset");
    course["icon"] = optional("Icon");
    course["category"] = optional("Category");
    course["readingMinutes"] = json!({
        "type": "integer",
        "description": "Soma dos minutos de leitura das aulas publicadas do curso."
    });

    doc.schema(
        "Course",
        object(&["id", "slug", "title", "icon", "category"], course),
    );
    let stage = fields(&["id", "slug", "title"], &["position"], &[]);

    doc.schema("Stage", object(&["id", "slug", "title"], stage.clone()));
    let mut course_stage = stage.clone();
    course_stage["lessons"] = array("Lesson");
    course_stage["trackSlug"] = json!({"type": "string"});

    doc.schema(
        "CourseStage",
        object(&["id", "slug", "title", "lessons"], course_stage),
    );

    doc.schema(
        "CourseDetail",
        object(
            &["course", "stages", "complements"],
            json!({
                "course": reference("Course"),
                "stages": array("CourseStage"),
                "complements": array("Lesson")
            }),
        ),
    );
}
