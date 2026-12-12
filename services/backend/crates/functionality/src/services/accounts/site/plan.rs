use crate::services::accounts::site::fields::Change;
use crate::{
    queries::accounts::site::record::State, services::accounts::site::image::Image,
};

pub(crate) struct Plan {
    pub(crate) next: State,
    pub(crate) edits: Vec<(&'static str, &'static str)>,
    pub(crate) image: Option<Image>,
}

impl Change {
    pub(crate) fn plan(self, current: &State) -> Plan {
        let (icon, image) = match self.icon {
            None => (current.icon.clone(), None),
            Some(None) => (None, None),
            Some(Some(image)) => (Some(image.key.clone()), Some(image)),
        };
        let next = State {
            name: self.name.unwrap_or_else(|| current.name.clone()),
            short_name: self
                .short_name
                .unwrap_or_else(|| current.short_name.clone()),
            icon,
        };
        let image = image.filter(|_| next.icon != current.icon);

        Plan {
            edits: edits(current, &next),
            next,
            image,
        }
    }
}

fn edits(current: &State, next: &State) -> Vec<(&'static str, &'static str)> {
    let mut edits = Vec::new();

    if next.name != current.name {
        edits.push(("name", "update"));
    }

    if next.short_name != current.short_name {
        edits.push(("shortName", "update"));
    }

    if next.icon != current.icon {
        let action = if next.icon.is_some() {
            "update"
        } else {
            "restore"
        };

        edits.push(("icon", action));
    }

    edits
}
