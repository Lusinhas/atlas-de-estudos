use serde_json::Value;

use atlas_infrastructure::data::store::Db;
use atlas_interface::response::{Failure, Result};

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
    let row = db
        .one(
            "SELECT mime FROM assets WHERE id=?",
            std::slice::from_ref(id),
        )
        .await?;

    accepts(row.as_ref().and_then(|found| found["mime"].as_str()))
}

fn refusal(message: &'static str) -> Failure {
    Failure(400, "INVALID_INPUT", message)
}
