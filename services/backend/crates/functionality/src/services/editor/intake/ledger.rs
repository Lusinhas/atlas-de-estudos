use serde_json::{Value, json};
use std::collections::{BTreeMap, BTreeSet};

use crate::models::editor::archive::Table;
use crate::services::editor::content::{check, icon};
use atlas_interface::models::Result;

#[derive(Default)]
pub struct Ledger {
    images: BTreeMap<String, Value>,
    declared: BTreeSet<String>,
    referenced: BTreeSet<String>,
    pending: BTreeSet<String>,
}

impl Ledger {
    pub fn observe(&mut self, table: Table, row: &Value) -> Result<()> {
        match table.name {
            "assets" => self.image(row),
            "areas" => self.declared.extend(text(row, "slug")),
            "courses" | "subjects" => self.referenced.extend(text(row, "area")),
            "lesson_studies" => check::document(&row["document"])?,
            _ => {}
        }

        if matches!(table.name, "areas" | "courses") {
            return self.icon(row);
        }

        Ok(())
    }

    pub fn pending(&self) -> Value {
        json!(self.pending)
    }

    pub fn candidates(&self) -> Value {
        json!(self.missing().collect::<Vec<_>>())
    }

    pub fn verify(&self, found: &BTreeMap<String, Value>) -> Result<()> {
        for id in &self.pending {
            icon::accepts(found.get(id).and_then(Value::as_str))?;
        }

        Ok(())
    }

    pub fn provisional(&self, existing: &BTreeSet<String>) -> Vec<String> {
        self.missing()
            .filter(|slug| !existing.contains(*slug))
            .cloned()
            .collect()
    }

    fn missing(&self) -> impl Iterator<Item = &String> {
        self.referenced.difference(&self.declared)
    }

    fn image(&mut self, row: &Value) {
        if let Some(id) = row["id"].as_str() {
            self.images.insert(id.to_owned(), row["mime"].clone());
        }
    }

    fn icon(&mut self, row: &Value) -> Result<()> {
        icon::preset(&row["icon_preset"])?;
        icon::exclusive(&row["icon_preset"], &row["icon_asset_id"])?;

        let Some(id) = row["icon_asset_id"].as_str() else {
            return Ok(());
        };

        match self.images.get(id) {
            Some(mime) => icon::accepts(mime.as_str()),
            None => {
                self.pending.insert(id.to_owned());
                Ok(())
            }
        }
    }
}

fn text(row: &Value, key: &str) -> Option<String> {
    row[key]
        .as_str()
        .filter(|value| !value.is_empty())
        .map(str::to_owned)
}

#[cfg(all(test, not(target_arch = "wasm32")))]
mod tests {
    use serde_json::{Value, json};
    use std::collections::{BTreeMap, BTreeSet};

    use super::Ledger;
    use crate::models::editor::archive::table;
    use crate::queries::editor::archive::restore::provision;
    use crate::queries::editor::archive::restore::tests::{database, run};
    use crate::services::editor::content::check::tests::{valid, with};

    fn observe(document: Value) -> Result<(), u16> {
        let row = json!({
            "source_key": "unidades",
            "document": document
        });

        Ledger::default()
            .observe(table("lesson_studies").unwrap(), &row)
            .map_err(|failure| failure.0)
    }

    fn stored(check: Value) -> Value {
        json!(json!({"unit": null, "check": check}).to_string())
    }

    #[test]
    fn imports_apply_the_editor_rules_to_the_study_document() {
        assert_eq!(observe(stored(valid())), Ok(()));
        assert_eq!(observe(stored(Value::Null)), Ok(()));
        assert_eq!(observe(json!(json!({"unit": null}).to_string())), Ok(()));
        assert_eq!(observe(stored(with("answer", json!("C")))), Err(400));
        assert_eq!(
            observe(stored(json!({"prompt": "Sem alternativas"}))),
            Err(400)
        );
    }

    #[test]
    fn documents_that_are_not_json_objects_keep_importing() {
        for document in [json!("texto antigo"), json!("[1, 2]"), Value::Null] {
            assert_eq!(observe(document.clone()), Ok(()), "{document}");
        }
    }

    fn observed() -> Ledger {
        let mut ledger = Ledger::default();

        for (name, row) in [
            ("assets", json!({"id": "png", "mime": "image/png"})),
            ("assets", json!({"id": "svg", "mime": "image/svg+xml"})),
            (
                "areas",
                json!({"slug": "exatas", "icon_preset": "calculator"}),
            ),
            ("courses", json!({"area": "exatas", "icon_asset_id": "png"})),
            (
                "courses",
                json!({"area": "humanas", "icon_asset_id": "acervo"}),
            ),
            ("subjects", json!({"area": "biologicas"})),
            ("subjects", json!({"area": ""})),
        ] {
            ledger.observe(table(name).unwrap(), &row).unwrap();
        }

        ledger
    }

    #[test]
    fn imports_refuse_the_icons_an_editor_would_refuse() {
        let mut ledger = observed();
        let courses = table("courses").unwrap();
        let both = json!({"icon_preset": "flask", "icon_asset_id": "png"});

        for row in [
            json!({"icon_asset_id": "svg"}),
            json!({"icon_preset": "dragao"}),
            both,
        ] {
            assert_eq!(ledger.observe(courses, &row).unwrap_err().0, 400);
        }

        let gif = BTreeMap::from([("acervo".to_owned(), json!("image/gif"))]);
        let webp = BTreeMap::from([("acervo".to_owned(), json!("image/webp"))]);

        assert_eq!(ledger.pending(), json!(["acervo"]));
        assert!(ledger.verify(&BTreeMap::new()).is_err());
        assert!(ledger.verify(&gif).is_err());
        assert!(ledger.verify(&webp).is_ok());
    }

    #[test]
    fn imports_create_missing_categories_with_provisional_names() {
        let ledger = observed();
        let db = database();
        let existing = BTreeSet::from(["humanas".to_owned()]);

        assert_eq!(ledger.candidates(), json!(["biologicas", "humanas"]));
        db.execute_batch(
            "INSERT INTO areas(id,slug,name,position,created_at)
             VALUES ('humanas','humanas','Ciências Humanas',4,'2026')",
        )
        .unwrap();

        let created = ledger.provisional(&existing);
        let commands = created
            .iter()
            .map(|slug| provision(slug, "2026-12-07"))
            .collect::<Vec<_>>();

        assert_eq!(created, ["biologicas"]);
        run(&db, &commands);
        run(&db, &commands);

        let areas = "SELECT group_concat(slug||':'||name||':'||position, ' ')
            FROM (SELECT * FROM areas ORDER BY position)";
        let listed: String = db.query_row(areas, [], |row| row.get(0)).unwrap();

        assert_eq!(listed, "humanas:Ciências Humanas:4 biologicas:biologicas:5");

        let id = "SELECT id FROM areas WHERE slug = 'biologicas'";
        let created: String = db.query_row(id, [], |row| row.get(0)).unwrap();

        assert_eq!(created, "biologicas");
    }

    #[test]
    fn packages_without_categories_or_icons_need_no_lookup() {
        let mut ledger = Ledger::default();
        let row = json!({"slug": "quimica", "area": "exatas"});

        ledger.observe(table("courses").unwrap(), &row).unwrap();
        assert_eq!(ledger.pending(), json!([]));
        assert_eq!(ledger.candidates(), json!(["exatas"]));
        assert!(ledger.verify(&BTreeMap::<String, Value>::new()).is_ok());
    }
}
