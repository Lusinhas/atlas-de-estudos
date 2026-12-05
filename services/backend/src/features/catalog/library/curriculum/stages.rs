use std::collections::{HashMap, HashSet};

use serde_json::{Value, json};

use super::plan::Stages;

pub(super) const QUERY: &str = "
    SELECT json_object('id',s.id,'slug',s.slug,'title',s.title,
      'description',s.description,'position',s.position,'trackSlug',t.slug,
      'members',json((SELECT json_group_array(item.lesson_id ORDER BY item.position,item.id)
        FROM training_items item WHERE item.stage_id=s.id AND item.kind='lesson'
        AND item.lesson_id IS NOT NULL AND (item.note IS NULL OR item.note='')))) AS data
    FROM training_stages s JOIN training_tracks t ON t.id=s.track_id
    WHERE t.slug=? ORDER BY s.position,s.id";

pub(crate) fn assign(
    mut stages: Vec<Value>,
    lessons: Vec<Value>,
    plan: Option<&Stages>,
) -> (Vec<Value>, Vec<Value>) {
    let by_slug = index(&lessons, "slug");
    let by_id = index(&lessons, "id");
    let mut assigned = HashSet::new();

    for (position, stage) in stages.iter_mut().enumerate() {
        if plan.is_some() {
            stage["position"] = json!(position);
        }

        let published: Vec<_> = members(stage, plan, &by_slug, &by_id)
            .filter(|lesson| {
                lesson["id"]
                    .as_str()
                    .is_some_and(|id| assigned.insert(id.to_owned()))
            })
            .collect();

        stage["lessons"] = json!(published);
    }

    let complements = lessons
        .into_iter()
        .filter(|lesson| {
            lesson["id"]
                .as_str()
                .is_some_and(|id| !assigned.contains(id))
        })
        .collect();

    (stages, complements)
}

fn index<'a>(lessons: &'a [Value], field: &str) -> HashMap<&'a str, &'a Value> {
    lessons
        .iter()
        .filter_map(|lesson| Some((lesson[field].as_str()?, lesson)))
        .collect()
}

fn members<'a>(
    stage: &mut Value,
    plan: Option<&Stages>,
    slugs: &HashMap<&str, &'a Value>,
    ids: &HashMap<&str, &'a Value>,
) -> std::vec::IntoIter<&'a Value> {
    let fallback = stage
        .as_object_mut()
        .and_then(|object| object.remove("members"));
    let authored = stage["slug"].as_str().and_then(|slug| plan?.get(slug));
    let members: Vec<_> = match authored {
        Some(slugs_in_order) => slugs_in_order
            .iter()
            .filter_map(|slug| slugs.get(slug.as_str()).copied())
            .collect(),
        None => fallback
            .as_ref()
            .and_then(Value::as_array)
            .into_iter()
            .flatten()
            .filter_map(Value::as_str)
            .filter_map(|id| ids.get(id).copied())
            .collect(),
    };

    members.into_iter()
}
