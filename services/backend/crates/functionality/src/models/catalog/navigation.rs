use serde_json::Value;

use atlas_infrastructure::data::store::object;

#[derive(Default)]
pub struct Navigation {
    pub previous: Option<Value>,
    pub next: Option<Value>,
    pub stage: Option<Value>,
}

impl Navigation {
    pub(crate) fn find<'a>(
        id: &str,
        mut entries: impl Iterator<Item = (&'a Value, Option<&'a Value>)>,
    ) -> Option<Self> {
        let mut previous: Option<&Value> = None;

        while let Some((lesson, stage)) = entries.next() {
            if lesson["id"] == id {
                return Some(Self {
                    previous: previous.cloned(),
                    next: entries.next().map(|(entry, _)| entry.clone()),
                    stage: stage.map(|s| {
                        object(s, &["id", "slug", "title", "position", "trackSlug"])
                    }),
                });
            }

            previous = Some(lesson);
        }

        None
    }
}
