use serde_json::json;

use crate::openapi::Contract;
use crate::openapi::types::{array, fields, object, optional, page, reference};

pub(super) fn register(doc: &mut Contract) {
    let mut lesson = fields(
        &[
            "id",
            "slug",
            "urlSlug",
            "title",
            "kind",
            "publishedAt",
            "excerpt",
            "courseSlug",
        ],
        &["position", "readingMinutes"],
        &[],
    );
    for key in ["subtitle", "coverAssetId"] {
        lesson[key] = json!({"type": ["string", "null"]});
    }
    lesson["cover"] = optional("Asset");
    lesson["course"] = reference("Course");
    lesson["module"] = object(
        &["id", "slug", "title"],
        fields(&["id", "slug", "title"], &[], &[]),
    );

    doc.schema("Lesson", object(&["id", "slug", "title"], lesson.clone()));
    let mut listed = lesson.clone();

    if let Some(fields) = listed.as_object_mut() {
        fields.remove("module");
        fields.insert("moduleId".to_owned(), json!({"type": "string"}));
    }

    doc.schema(
        "CourseLesson",
        object(&["id", "slug", "title", "moduleId"], listed),
    );
    lesson["content"] = array("Block");

    doc.schema(
        "LessonContent",
        object(&["id", "slug", "title", "content"], lesson),
    );

    doc.schema(
        "LessonPage",
        page(
            "Lesson",
            json!({
                "facets": object(
                    &[],
                    json!({
                        "areas": array("AreaFacet"),
                        "courses": array("Course"),
                        "kinds": array("UnknownObject")
                    })
                )
            }),
        ),
    );
    doc.schema(
        "LessonDetail",
        object(
            &["lesson", "study", "assets", "next", "previous", "stage"],
            json!({
                "lesson": reference("LessonContent"),
                "study": optional("StudySupplement"),
                "assets": array("Asset"),
                "next": optional("Lesson"),
                "previous": optional("Lesson"),
                "stage": optional("Stage")
            }),
        ),
    );
}
