use serde_json::json;

use super::super::types::{array, fields, object, optional, page, reference};
use crate::openapi::Contract;

pub(super) fn register(doc: &mut Contract) {
    let mut essay =
        fields(&["id", "slug", "urlSlug", "title", "theme"], &["year"], &[]);
    for key in ["sourceUrl", "coverAssetId"] {
        essay[key] = json!({"type": ["string", "null"]});
    }
    essay["institution"] = optional("Institution");
    essay["cover"] = optional("Asset");

    doc.schema(
        "Essay",
        object(&["id", "slug", "title", "theme", "year"], essay.clone()),
    );
    essay["context"] = array("Block");

    doc.schema(
        "EssayContent",
        object(&["id", "slug", "title", "context"], essay),
    );

    doc.schema(
        "EssayPage",
        page("Essay", json!({"facets": reference("EssayFacets")})),
    );

    doc.schema(
        "EssayDetail",
        object(
            &["essay", "assets"],
            json!({
                "essay": reference("EssayContent"),
                "assets": array("Asset")
            }),
        ),
    );
    let mut model = fields(
        &["id", "slug", "urlSlug", "title", "theme", "board"],
        &["year"],
        &[],
    );
    for key in ["genre", "author", "sourceUrl", "criteriaUrl"] {
        model[key] = json!({"type": ["string", "null"]});
    }

    for key in ["score", "maxScore"] {
        model[key] = json!({"type": ["number", "null"]});
    }

    doc.schema(
        "Model",
        object(&["id", "slug", "title", "year"], model.clone()),
    );
    model["content"] = array("Block");
    model["comments"] = array("Block");

    doc.schema(
        "ModelDetail",
        object(&["id", "slug", "title", "content", "comments"], model),
    );

    doc.schema(
        "ModelPage",
        page("Model", json!({"facets": reference("ModelFacets")})),
    );

    doc.schema(
        "Repertoire",
        object(
            &["id", "slug", "name", "idea"],
            json!({
                "id": {"type": "string"},
                "slug": {"type": "string"},
                "name": {"type": "string"},
                "title": {"type": "string"},
                "idea": {"type": "string"},
                "author": {"type": ["string", "null"]},
                "uses": {
                    "type": "array",
                    "items": {"type": "string"}
                },
                "limits": {"type": ["string", "null"]},
                "sourceUrl": {"type": ["string", "null"]}
            }),
        ),
    );

    doc.schema("RepertoirePage", page("Repertoire", json!(null)));

    doc.schema(
        "EssayLibrary",
        object(
            &["counts", "recentModels", "recentRepertoires"],
            json!({
                "counts": object(
                    &["models", "prompts", "repertoires"],
                    fields(&[], &["models", "prompts", "repertoires"], &[])
                ),
                "recentModels": array("Model"),
                "recentRepertoires": array("Repertoire")
            }),
        ),
    );
}
