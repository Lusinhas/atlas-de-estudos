use serde_json::{Value, json};
use std::collections::{BTreeMap, BTreeSet};

use super::volume::{Placement, text};
use crate::models::editor::archive::Table;
use crate::models::editor::integrity::required;
use crate::queries::editor::lookup::{COURSES, INBOXES, LESSONS, MODULES, ORDERS};

pub const SHARED: &str = "aulas-importadas";

#[derive(Clone, Copy)]
pub enum Step {
    Lessons,
    Modules,
    Orders,
    Courses,
    Inboxes,
}

pub struct Survey<'a> {
    lessons: &'a [Value],
    fields: &'static [&'static str],
    stored: BTreeSet<String>,
    modules: BTreeSet<String>,
    orders: BTreeMap<String, String>,
    pub(super) courses: BTreeMap<String, String>,
    pub(super) inboxes: BTreeMap<String, String>,
}

impl Step {
    pub const ALL: [Self; 5] = [
        Self::Lessons,
        Self::Modules,
        Self::Orders,
        Self::Courses,
        Self::Inboxes,
    ];

    pub fn sql(self) -> &'static str {
        match self {
            Self::Lessons => LESSONS,
            Self::Modules => MODULES,
            Self::Orders => ORDERS,
            Self::Courses => COURSES,
            Self::Inboxes => INBOXES,
        }
    }
}

impl<'a> Survey<'a> {
    pub fn new(facts: &Placement, table: Table, lessons: &'a [Value]) -> Self {
        Self {
            lessons,
            fields: required(table),
            stored: BTreeSet::new(),
            modules: facts.modules.clone(),
            orders: facts.orders.clone(),
            courses: facts.courses.clone(),
            inboxes: BTreeMap::new(),
        }
    }

    pub fn ask(&self, step: Step) -> Value {
        let list: BTreeSet<&str> = match step {
            Step::Lessons => self
                .candidates()
                .filter_map(|row| text(row, "id"))
                .collect(),
            Step::Modules => self
                .stages()
                .filter(|id| !self.modules.contains(*id))
                .collect(),
            Step::Orders => self
                .needy()
                .filter(|slug| !self.orders.contains_key(*slug))
                .collect(),
            Step::Courses => self
                .destinations()
                .filter(|slug| !self.courses.contains_key(*slug))
                .collect(),
            Step::Inboxes => self
                .destinations()
                .filter_map(|slug| self.courses.get(slug))
                .map(String::as_str)
                .collect(),
        };

        json!(list)
    }

    pub fn learn(&mut self, step: Step, found: BTreeMap<String, Value>) {
        let found = found
            .into_iter()
            .filter_map(|(key, value)| Some((key, value.as_str()?.to_owned())));

        match step {
            Step::Lessons => self.stored.extend(found.map(|(key, _)| key)),
            Step::Modules => self.modules.extend(found.map(|(key, _)| key)),
            Step::Orders => keep(&mut self.orders, found),
            Step::Courses => keep(&mut self.courses, found),
            Step::Inboxes => keep(&mut self.inboxes, found),
        }
    }

    pub(super) fn homeless(&self) -> impl Iterator<Item = &'a Value> {
        self.candidates()
            .filter(|row| text(row, "id").is_some_and(|id| !self.stored.contains(id)))
    }

    pub(super) fn orphaned(&self) -> impl Iterator<Item = &'a Value> {
        self.lessons.iter().filter(|row| {
            text(row, "module_id").is_some_and(|id| !self.modules.contains(id))
        })
    }

    pub(super) fn destination(&self, row: &Value) -> &str {
        text(row, "slug")
            .and_then(|slug| self.orders.get(slug))
            .map_or(SHARED, String::as_str)
    }

    fn candidates(&self) -> impl Iterator<Item = &'a Value> {
        self.lessons.iter().filter(|row| {
            let filled =
                |column: &&str| *column == "module_id" || !row[*column].is_null();

            text(row, "module_id").is_none() && self.fields.iter().all(filled)
        })
    }

    fn stages(&self) -> impl Iterator<Item = &'a str> {
        self.lessons.iter().filter_map(|row| text(row, "module_id"))
    }

    fn needy(&self) -> impl Iterator<Item = &'a str> {
        self.homeless()
            .chain(self.orphaned())
            .filter_map(|row| text(row, "slug"))
    }

    fn destinations(&self) -> impl Iterator<Item = &str> {
        self.homeless()
            .chain(self.orphaned())
            .map(|row| self.destination(row))
    }
}

fn keep(
    map: &mut BTreeMap<String, String>,
    found: impl Iterator<Item = (String, String)>,
) {
    for (key, value) in found {
        map.entry(key).or_insert(value);
    }
}
