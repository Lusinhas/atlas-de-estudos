use super::census::Census;
use super::notice::{incomplete, taken, unlinked};
use super::probe::{Found, Kind, Probe};
use crate::models::editor::archive::Table;

impl Census {
    pub(super) fn verdict(&self, probes: &[Probe], found: &[Found]) -> Option<String> {
        probes
            .iter()
            .zip(found)
            .find_map(|(probe, found)| self.judge(probe, found))
    }

    fn judge(&self, probe: &Probe, found: &Found) -> Option<String> {
        let table = probe.table;
        let mut missing = probe
            .values
            .iter()
            .filter(|value| !found.contains_key(*value));

        match probe.kind {
            Kind::Present => missing
                .next()
                .map(|key| incomplete(table, self.name(table, key))),
            Kind::Unique(column) => found
                .iter()
                .find(|(value, owner)| self.claimed(table, column, value, owner))
                .map(|(value, _)| taken(table, value)),
            Kind::Link(target) => {
                missing.next().map(|value| unlinked(table, target, value))
            }
        }
    }

    fn claimed(&self, table: Table, column: &str, value: &str, owner: &str) -> bool {
        let entries = self.entries(table);
        let claimant = entries
            .iter()
            .any(|entry| entry.key != owner && entry.field(column) == Some(value));
        let renamed = entries.iter().any(|entry| {
            entry.key == owner
                && entry.field(column).is_some_and(|other| other != value)
        });

        claimant && !renamed
    }

    fn name<'a>(&'a self, table: Table, key: &'a str) -> &'a str {
        self.entries(table)
            .iter()
            .find(|entry| entry.key == key)
            .map_or(key, |entry| entry.name())
    }
}

#[cfg(all(test, not(target_arch = "wasm32")))]
mod tests {
    use rusqlite::Connection;
    use serde_json::{Value, json};

    use super::super::census::Census;
    use super::super::probe::Found;
    use crate::models::editor::archive::table;
    use crate::queries::fixture;

    const SITE: &str = "
        INSERT INTO areas(id,slug,name,position,created_at)
        VALUES ('exatas','exatas','Ciências Exatas',1,'2026');

        INSERT INTO courses(id,slug,title,area,created_at)
        VALUES ('quimica','quimica','Química','exatas','2026');

        INSERT INTO modules(id,course_id,slug,title,created_at)
        VALUES ('materia','quimica','materia','Matéria','2026');

        INSERT INTO lessons(id,module_id,slug,title,content,created_at)
        VALUES ('atomos','materia','atomos','Átomos','[]','2026');

        INSERT INTO lessons(id,module_id,slug,title,content,created_at)
        VALUES ('eletrons','materia','eletrons','Elétrons','[]','2026');
    ";

    fn site() -> Connection {
        let db = fixture::database();

        db.execute_batch(SITE).unwrap();
        db
    }

    fn lesson(id: &str, slug: &str, module: Option<&str>) -> Value {
        let mut row = json!({"id": id, "slug": slug, "title": "Aula", "content": "[]"});

        if let Some(module) = module {
            row["module_id"] = json!(module);
        }

        row
    }

    fn verdict(db: &Connection, rows: &[(&str, Value)]) -> Option<String> {
        let mut census = Census::default();

        for (name, row) in rows {
            census.observe(table(name).unwrap(), row);
        }

        let probes = census.probes();
        let found = probes
            .iter()
            .map(|probe| lookup(db, &probe.sql(), &probe.argument()))
            .collect::<Vec<_>>();

        census.verdict(&probes, &found)
    }

    fn lookup(db: &Connection, sql: &str, argument: &Value) -> Found {
        let mut statement = db.prepare(sql).unwrap();

        statement
            .query_map([argument.as_str().unwrap()], |row| {
                Ok((row.get(0)?, row.get(1)?))
            })
            .unwrap()
            .map(Result::unwrap)
            .collect()
    }

    #[test]
    fn volumes_that_fit_the_site_pass() {
        let db = site();
        let module = json!({
            "id": "estados",
            "course_id": "quimica",
            "slug": "estados",
            "title": "Estados"
        });
        let rows = [
            ("lessons", lesson("eletrons", "eletrons", None)),
            ("modules", module),
            ("lessons", lesson("fases", "fases", Some("estados"))),
            ("lessons", lesson("atomos", "atomos-2", Some("materia"))),
            ("lessons", lesson("ligacoes", "atomos", Some("materia"))),
        ];

        assert_eq!(verdict(&db, &rows), None);
    }

    #[test]
    fn updates_of_records_the_site_lacks_are_named() {
        let rows = [("lessons", lesson("novo", "arte--linha", None))];
        let message = verdict(&site(), &rows).unwrap();

        assert!(message.starts_with("O volume atualiza aulas"), "{message}");
        assert!(message.contains("«arte--linha»"), "{message}");
    }

    #[test]
    fn links_to_records_outside_the_site_and_the_volume_are_named() {
        let rows = [("lessons", lesson("fases", "fases", Some("fantasma")))];
        let message = verdict(&site(), &rows).unwrap();

        assert!(
            message.contains("aulas que dependem de etapas"),
            "{message}"
        );
        assert!(message.contains("«fantasma»"), "{message}");
    }

    #[test]
    fn addresses_owned_by_another_record_are_named() {
        let rows = [("lessons", lesson("copia", "atomos", Some("materia")))];
        let message = verdict(&site(), &rows).unwrap();

        assert!(
            message.contains("já pertence a outro registro"),
            "{message}"
        );
        assert!(message.contains("«atomos»"), "{message}");
    }
}
