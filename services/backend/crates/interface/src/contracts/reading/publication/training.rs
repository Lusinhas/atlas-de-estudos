use serde_json::json;

use crate::openapi::Contract;
use crate::openapi::types::{array, fields, items, object, optional, reference};

pub(super) fn register(doc: &mut Contract) {
    let stage = fields(&["id", "slug", "title"], &["position"], &[]);
    let mut training = fields(
        &["id", "slug", "title", "area"],
        &["position", "stageCount", "itemCount"],
        &[],
    );
    training["description"] = json!({"type": ["string", "null"]});
    training["area"] = json!({"type": ["string", "null"]});
    training["cover"] = optional("Asset");
    training["icon"] = optional("Icon");
    training["category"] = optional("Category");

    doc.schema(
        "Training",
        object(
            &[
                "id",
                "slug",
                "title",
                "stageCount",
                "itemCount",
                "icon",
                "category",
            ],
            training,
        ),
    );

    doc.schema("TrainingList", items("Training"));

    doc.schema(
        "TrainingDetail",
        object(
            &["track", "stages"],
            json!({
                "track": reference("Training"),
                "stages": array("TrainingStage")
            }),
        ),
    );
    let mut training_stage = stage;
    training_stage["description"] = json!({"type": ["string", "null"]});
    training_stage["items"] = array("TrainingItem");

    doc.schema(
        "TrainingStage",
        object(&["id", "slug", "title", "items"], training_stage),
    );

    doc.schema(
        "TrainingItem",
        object(
            &["id", "kind", "position"],
            json!({
                "id": {"type": "string"},
                "kind": {"type": "string"},
                "position": {"type": "integer"},
                "stageId": {"type": "string"},
                "note": {"type": ["string", "null"]},
                "lesson": optional("Lesson"),
                "question": optional("Question"),
                "essay": optional("Essay")
            }),
        ),
    );
}
