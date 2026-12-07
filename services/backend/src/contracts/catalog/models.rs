use serde_json::json;

use super::super::types::{fields, items, object, optional};
use crate::openapi::Contract;

pub(super) fn register(doc: &mut Contract) {
    doc.schema(
        "Health",
        object(
            &["status", "version", "time", "services"],
            json!({
                "status": {
                    "type": "string",
                    "enum": ["ok", "degraded"]
                },
                "version": {"type": "string"},
                "time": {
                    "type": "string",
                    "format": "date-time"
                },
                "services": object(
                    &["database", "storage"],
                    json!({
                        "database": {
                            "type": "string",
                            "enum": ["up", "down"]
                        },
                        "storage": {
                            "type": "string",
                            "enum": ["configured", "missing", "down"]
                        }
                    })
                )
            }),
        ),
    );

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
    institution["years"] = json!({
        "type": "array",
        "items": {"type": "integer"}
    });

    doc.schema(
        "CatalogInstitution",
        object(
            &["slug", "years", "questionCount", "examCount"],
            institution,
        ),
    );
    let mut subject = fields(&["id", "slug", "name", "area"], &["questionCount"], &[]);
    subject["parentId"] = json!({"type": ["string", "null"]});
    subject["category"] = optional("Category");

    doc.schema("Subject", object(&["id", "slug", "name"], subject));

    doc.schema(
        "Year",
        object(
            &["year", "count", "questionCount"],
            fields(&[], &["year", "count", "questionCount"], &[]),
        ),
    );

    let mut area = fields(
        &["area", "slug", "name"],
        &["subjectCount", "questionCount"],
        &[],
    );
    area["icon"] = optional("Icon");

    doc.schema(
        "Area",
        object(
            &[
                "area",
                "slug",
                "name",
                "icon",
                "subjectCount",
                "questionCount",
            ],
            area,
        ),
    );
}
