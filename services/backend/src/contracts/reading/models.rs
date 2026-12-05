use serde_json::json;

use super::super::types::{array, fields, object, optional, page, reference};
use crate::openapi::Contract;

pub(super) fn register(doc: &mut Contract) {
    doc.schema("Asset",object(&["id","key","url"],json!({
        "id":{"type":"string"},"key":{"type":"string"},"url":{"type":"string"},
        "mime":{"type":"string"},"alt":{"type":"string"},"bytes":{"type":"integer"},
        "width":{"type":["integer","null"]},"height":{"type":["integer","null"]},
        "caption":{"type":["string","null"]},"credit":{"type":["string","null"]},
        "blurhash":{"type":["string","null"]}
    })));
    doc.schema("BlockAsset", object(&[],json!({
        "key":{"type":"string"},"assetId":{"type":["string","null"]},
        "url":{"type":"string"},"alt":{"type":"string"},
        "caption":{"type":["string","null"]},"credit":{"type":["string","null"]},
        "width":{"type":["integer","null"]},"height":{"type":["integer","null"]}
    })));
    doc.schema("Block",object(&["type"],json!({
        "type":{"type":"string","description":"Variante do bloco de conteúdo."},
        "text":{"type":"string"},"level":{"type":"integer","minimum":2,"maximum":4},
        "role":{"type":"string"},"layout":{"type":"string"},"tex":{"type":"string"},
        "caption":{"type":"string"},"display":{"type":"boolean"},"ordered":{"type":"boolean"},
        "asset":reference("BlockAsset"),"items":{"type":"array","items":{
            "anyOf":[{"type":"string"},reference("UnknownObject")]
        }},"headers":{"type":"array","items":{"type":"string"}},
        "rows":{"type":"array","items":{"type":"array","items":{"type":"string"}}}
    })));
    let mut course = fields(&["id", "slug", "title", "area"], &["position"], &[]);
    course["description"] = json!({"type":["string","null"]});
    course["cover"] = optional("Asset");
    doc.schema("Course", object(&["id", "slug", "title"], course));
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
        lesson[key] = json!({"type":["string","null"]});
    }
    lesson["cover"] = optional("Asset");
    lesson["course"] = reference("Course");
    lesson["module"] = object(
        &["id", "slug", "title"],
        fields(&["id", "slug", "title"], &[], &[]),
    );
    doc.schema("Lesson", object(&["id", "slug", "title"], lesson.clone()));
    lesson["content"] = array("Block");
    doc.schema(
        "LessonContent",
        object(&["id", "slug", "title", "content"], lesson),
    );
    doc.schema("LessonPage",page("Lesson",json!({"facets":object(&[],json!({
        "areas":array("UnknownObject"),"courses":array("Course"),"kinds":array("UnknownObject")
    }))})));
    let stage = fields(&["id", "slug", "title"], &["position"], &[]);
    doc.schema("Stage", object(&["id", "slug", "title"], stage.clone()));
    let mut course_stage = stage.clone();
    course_stage["lessons"] = array("Lesson");
    course_stage["trackSlug"] = json!({"type":"string"});
    doc.schema(
        "CourseStage",
        object(&["id", "slug", "title", "lessons"], course_stage),
    );
    doc.schema("CourseDetail",object(&["course","stages","complements"],json!({
        "course":reference("Course"),"stages":array("CourseStage"),"complements":array("Lesson")
    })));
    doc.schema("LessonDetail",object(&["lesson","study","assets","next","previous","stage"],json!({
        "lesson":reference("LessonContent"),"study":optional("StudySupplement"),"assets":array("Asset"),
        "next":optional("Lesson"),"previous":optional("Lesson"),"stage":optional("Stage")
    })));
}
