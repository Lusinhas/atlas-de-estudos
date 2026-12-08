use serde_json::Value;

pub mod cards;
pub mod courses;
pub mod lessons;
pub mod stages;

#[derive(Default)]
pub struct Navigation {
    pub previous: Option<Value>,
    pub next: Option<Value>,
    pub stage: Option<Value>,
}

impl Navigation {
    fn find<'a>(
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
                        atlas_infrastructure::data::store::object(
                            s,
                            &["id", "slug", "title", "position", "trackSlug"],
                        )
                    }),
                });
            }

            previous = Some(lesson);
        }

        None
    }
}
