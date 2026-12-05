use serde_json::{Map, Value, from_slice};

use super::super::super::format::{Entries, SECTIONS, Section};

pub type SectionRows = Vec<(Section, Vec<Map<String, Value>>)>;

pub enum ManifestError {
    Invalid,
    LegacyLessonEdits,
}

pub fn sections(entries: &Entries) -> Result<SectionRows, ManifestError> {
    let manifest: Value = entries
        .get("manifest.json")
        .and_then(|bytes| from_slice(bytes).ok())
        .ok_or(ManifestError::Invalid)?;
    if manifest.get("lessonEdits").is_some() {
        return Err(ManifestError::LegacyLessonEdits);
    }

    read_sections(&manifest, entries).ok_or(ManifestError::Invalid)
}

fn read_sections(manifest: &Value, entries: &Entries) -> Option<SectionRows> {
    if manifest["format"].as_str() != Some("atlas-package")
        || manifest["version"].as_u64() != Some(1)
    {
        return None;
    }

    let files = manifest.get("files").and_then(Value::as_object);
    let volume = manifest.get("volume");
    if let Some(volume) = volume {
        let section = Section::find(volume["section"].as_str()?)?;
        if volume["number"].as_u64()? == 0
            || volume["revision"].as_str()?.trim().is_empty()
        {
            return None;
        }

        if files
            .is_some_and(|files| files.len() != 1 || !files.contains_key(section.name))
        {
            return None;
        }

        let path = format!("content/{}.json", section.name);
        let rows = from_slice(entries.get(&path)?).ok()?;
        return Some(vec![(section, rows)]);
    }

    if files.is_some_and(|files| files.keys().any(|key| Section::find(key).is_none())) {
        return None;
    }

    let mut result = Vec::new();
    for section in SECTIONS {
        if let Some(path) = files
            .and_then(|files| files.get(section.name))
            .and_then(Value::as_str)
        {
            if path != format!("content/{}.json", section.name) {
                return None;
            }
            result.push((*section, from_slice(entries.get(path)?).ok()?));
        } else if let Some(rows) = manifest.get(section.name) {
            result.push((*section, serde_json::from_value(rows.clone()).ok()?));
        }
    }

    (!result.is_empty()).then_some(result)
}
