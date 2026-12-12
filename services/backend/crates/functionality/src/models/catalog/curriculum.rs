use std::collections::HashSet;

use serde_json::{Map, Value};

#[derive(Default)]
pub struct Curriculum {
    known: HashSet<String>,
    modules: Vec<Value>,
}

impl Curriculum {
    pub fn compact(mut detail: Value) -> Value {
        let mut curriculum = Self::default();
        let course = detail["course"]["id"].clone();

        for stage in detail["stages"].as_array_mut().into_iter().flatten() {
            curriculum.lessons(&mut stage["lessons"], &course);
        }

        curriculum.lessons(&mut detail["complements"], &course);
        detail["modules"] = Value::Array(curriculum.modules);

        detail
    }

    fn lessons(&mut self, lessons: &mut Value, course: &Value) {
        let fields = lessons.as_array_mut().into_iter().flatten();

        for lesson in fields.filter_map(Value::as_object_mut) {
            self.lesson(lesson, course);
        }
    }

    fn lesson(&mut self, lesson: &mut Map<String, Value>, course: &Value) {
        if lesson.get("course").is_some_and(|own| own["id"] == *course) {
            lesson.remove("course");
        }

        let Some(module) = lesson.remove("module") else {
            return;
        };
        let id = module["id"].clone();

        if let Some(key) = id.as_str()
            && self.known.insert(key.to_owned())
        {
            self.modules.push(module);
        }

        lesson.insert("moduleId".to_owned(), id);
    }
}
