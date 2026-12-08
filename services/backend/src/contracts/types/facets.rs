use serde_json::{Value, json};

use super::{array, fields, object};
use crate::openapi::Contract;

pub(super) fn register(doc: &mut Contract) {
    doc.schema(
        "BoardFacet",
        facet(&["slug", "name", "shortName"], &["count"]),
    );
    doc.schema("YearFacet", facet(&[], &["year", "count"]));
    doc.schema("ValueFacet", facet(&["value"], &["count"]));
    doc.schema("KindFacet", facet(&["kind"], &["count"]));

    doc.schema(
        "ExamFacets",
        object(
            &["institutions", "years", "phases", "kinds"],
            json!({
                "institutions": array("BoardFacet"),
                "years": array("YearFacet"),
                "phases": array("ValueFacet"),
                "kinds": array("KindFacet")
            }),
        ),
    );

    doc.schema(
        "EssayFacets",
        object(
            &["institutions", "years"],
            json!({
                "institutions": array("BoardFacet"),
                "years": array("YearFacet")
            }),
        ),
    );

    doc.schema(
        "ModelFacets",
        object(
            &["boards", "institutions", "years"],
            json!({
                "boards": array("ValueFacet"),
                "institutions": array("BoardFacet"),
                "years": array("YearFacet")
            }),
        ),
    );
}

fn facet(strings: &[&str], integers: &[&str]) -> Value {
    object(
        &[strings, integers].concat(),
        fields(strings, integers, &[]),
    )
}
