use serde_json::{Value, json};
use std::collections::BTreeMap;

use super::survey::{SHARED, Survey};
use super::volume::text;
use atlas_infrastructure::services::crypto::hash;

const INBOX: &str = "aulas-importadas";
const TITLE: &str = "Aulas importadas";
const AREA: &str = "importadas";

#[derive(Default)]
pub struct Plan {
    pub homes: BTreeMap<String, String>,
    pub courses: Vec<Value>,
    pub modules: Vec<Value>,
}

impl Survey<'_> {
    pub fn plan(mut self) -> Plan {
        let mut plan = Plan::default();
        let homeless = self
            .homeless()
            .filter_map(|row| Some((text(row, "id")?, self.destination(row))))
            .map(|(id, slug)| (id.to_owned(), slug.to_owned()))
            .collect::<Vec<_>>();

        for (lesson, slug) in homeless {
            let course = self.course(&slug, &mut plan);
            let module = self.inbox(&course, &mut plan);

            plan.homes.insert(lesson, module);
        }

        for (module, slug) in self.stand_ins() {
            let course = self.course(&slug, &mut plan);

            plan.modules.push(stand_in(&module, &course));
        }

        plan
    }

    fn stand_ins(&self) -> BTreeMap<String, String> {
        let mut chosen = BTreeMap::<String, String>::new();

        for row in self.orphaned() {
            let Some(module) = text(row, "module_id") else {
                continue;
            };
            let course = self.destination(row);
            let entry = chosen
                .entry(module.to_owned())
                .or_insert_with(|| course.to_owned());

            if *entry == SHARED {
                *entry = course.to_owned();
            }
        }

        chosen
    }

    fn course(&mut self, slug: &str, plan: &mut Plan) -> String {
        if let Some(id) = self.courses.get(slug) {
            return id.clone();
        }

        let id = hash(format!("courses:{slug}").as_bytes());
        let title = if slug == SHARED { TITLE } else { slug };

        plan.courses.push(json!({
            "id": id,
            "slug": slug,
            "title": title,
            "area": AREA
        }));
        self.courses.insert(slug.to_owned(), id.clone());
        id
    }

    fn inbox(&mut self, course: &str, plan: &mut Plan) -> String {
        if let Some(id) = self.inboxes.get(course) {
            return id.clone();
        }

        let id = hash(format!("modules:{course}:{INBOX}").as_bytes());

        plan.modules.push(json!({
            "id": id,
            "courseId": course,
            "slug": INBOX,
            "title": TITLE
        }));
        self.inboxes.insert(course.to_owned(), id.clone());
        id
    }
}

fn stand_in(module: &str, course: &str) -> Value {
    let code = &hash(format!("modules:{module}").as_bytes())[..8];

    json!({
        "id": module,
        "courseId": course,
        "slug": format!("etapa-{code}"),
        "title": format!("Etapa importada {code}")
    })
}
