use serde_json::Value;

use crate::queries::editor::content::icon::mime;
use atlas_infrastructure::queries::Db;
use atlas_interface::models::{Failure, Result};

pub const PRESETS: [&str; 26] = [
    "book",
    "clipboard",
    "notebook",
    "papers",
    "stack",
    "cap",
    "calculator",
    "pencil",
    "stopwatch",
    "target",
    "padlock",
    "magnifier",
    "gear",
    "laptop",
    "phone",
    "bubble",
    "globe",
    "flask",
    "magnet",
    "bulb",
    "plant",
    "ball",
    "palette",
    "temple",
    "scales",
    "signpost",
];

const IMAGES: [&str; 3] = ["image/png", "image/jpeg", "image/webp"];

pub fn preset(value: &Value) -> Result<()> {
    if value.is_null() || value.as_str().is_some_and(|name| PRESETS.contains(&name)) {
        return Ok(());
    }

    Err(refusal("Escolha um dos ícones predefinidos."))
}

pub fn exclusive(preset: &Value, asset: &Value) -> Result<()> {
    if preset.is_null() || asset.is_null() {
        return Ok(());
    }

    Err(refusal(
        "Use um ícone predefinido ou uma imagem própria, não os dois.",
    ))
}

pub fn accepts(mime: Option<&str>) -> Result<()> {
    match mime {
        None => Err(refusal("A imagem do ícone não foi encontrada.")),
        Some(kind) if IMAGES.contains(&kind) => Ok(()),
        Some(_) => Err(refusal("O ícone precisa ser uma imagem PNG, JPEG ou WebP.")),
    }
}

pub async fn image(db: &Db, id: &Value) -> Result<()> {
    let row = mime(db, id).await?;

    accepts(row.as_ref().and_then(|found| found["mime"].as_str()))
}

fn refusal(message: &'static str) -> Failure {
    Failure(400, "INVALID_INPUT", message)
}

#[cfg(all(test, not(target_arch = "wasm32")))]
mod tests {
    use serde_json::{Value, json};

    use super::{PRESETS, accepts, exclusive, preset};
    use atlas_interface::routes::documentation::DOCUMENT;

    #[test]
    fn preset_keys_stay_pinned_to_the_three_dimensional_catalog() {
        assert_eq!(
            PRESETS,
            [
                "book",
                "clipboard",
                "notebook",
                "papers",
                "stack",
                "cap",
                "calculator",
                "pencil",
                "stopwatch",
                "target",
                "padlock",
                "magnifier",
                "gear",
                "laptop",
                "phone",
                "bubble",
                "globe",
                "flask",
                "magnet",
                "bulb",
                "plant",
                "ball",
                "palette",
                "temple",
                "scales",
                "signpost",
            ]
        );
    }

    #[test]
    fn public_contract_lists_the_same_preset_keys() {
        let document: Value = serde_json::from_str(DOCUMENT).unwrap();
        let variants = &document["components"]["schemas"]["Icon"]["oneOf"];
        let names = &variants[0]["properties"]["name"]["enum"];

        assert_eq!(names, &json!(PRESETS));
        assert_eq!(variants[1]["properties"]["kind"]["enum"], json!(["image"]));
    }

    #[test]
    fn presets_accept_known_keys_and_the_absence_of_an_icon() {
        for value in [json!("flask"), json!("signpost"), Value::Null] {
            assert!(preset(&value).is_ok());
        }

        for value in [json!("Flask"), json!("dragao"), json!(""), json!(3)] {
            let refusal = preset(&value).unwrap_err();

            assert_eq!(refusal.0, 400);
            assert_eq!(refusal.2, "Escolha um dos ícones predefinidos.");
        }
    }

    #[test]
    fn a_record_keeps_at_most_one_icon() {
        assert!(exclusive(&json!("flask"), &Value::Null).is_ok());
        assert!(exclusive(&Value::Null, &json!("imagem")).is_ok());
        assert!(exclusive(&Value::Null, &Value::Null).is_ok());

        let refusal = exclusive(&json!("flask"), &json!("imagem")).unwrap_err();
        assert_eq!(refusal.0, 400);
        assert_eq!(refusal.1, "INVALID_INPUT");
    }

    #[test]
    fn custom_icons_accept_only_raster_images() {
        for mime in ["image/png", "image/jpeg", "image/webp"] {
            assert!(accepts(Some(mime)).is_ok());
        }

        let missing = accepts(None).unwrap_err();
        assert_eq!(missing.2, "A imagem do ícone não foi encontrada.");

        for mime in ["image/svg+xml", "image/gif", "application/pdf"] {
            let refusal = accepts(Some(mime)).unwrap_err();
            assert_eq!(
                refusal.2,
                "O ícone precisa ser uma imagem PNG, JPEG ou WebP."
            );
        }
    }
}
