use serde_json::{Value, json};

use crate::features::editor::parse_document;

#[test]
fn validated_blocks_keep_layout_activity_and_bound_media() {
    let input = json!([
        {"type":"heading","level":2,"text":"Capítulo"},
        {"type":"paragraph","role":"body","text":"Leitura principal"},
        {"type":"list","ordered":true,"items":["Um","Dois"]},
        {"type":"table","headers":["Coluna"],"rows":[["Célula"]]},
        {"type":"figure","layout":"wide","asset":{
            "key":"media/test.svg","assetId":"asset-test","alt":"Figura","caption":"Legenda"
        }},
        {"type":"subitems","activity":{"kind":"exercise","id":"practice","title":"Pratique"},
         "items":[{"label":"a","blocks":[{"type":"formula","tex":"x^2","display":true}]}]}
    ]);

    let document = parse_document(&input, false).unwrap();
    let stored: Value = serde_json::from_str(document.value.as_str().unwrap()).unwrap();

    assert_eq!(stored, input);
    assert!(document.plain.contains("Capítulo"));
    assert!(document.plain.contains("Célula"));
    assert!(document.plain.contains("x^2"));
    assert_eq!(
        document.media,
        vec![json!({"id":"asset-test","key":"media/test.svg"})]
    );
}

#[test]
fn malformed_blocks_unsafe_links_and_excessive_depth_are_rejected() {
    for input in [
        json!([{"type":"figure","asset":{}}]),
        json!([{"type":"paragraph","role":"body"}]),
        json!([{"type":"paragraph","text":"invalido","foreign":true}]),
        json!([{"type":"source","url":"javascript:alert(1)"}]),
        json!([{"type":"table","rows":[[1]]}]),
        json!([{"type":"figure","asset":{"key":"../unsafe","alt":"Figura"}}]),
    ] {
        assert!(parse_document(&input, false).is_none());
    }

    let mut nested = json!([{"type":"divider"}]);
    for _ in 0..10 {
        nested = json!([{"type":"subitems","items":[{"label":"a","blocks":nested}]}]);
    }
    assert!(parse_document(&nested, false).is_none());
}
