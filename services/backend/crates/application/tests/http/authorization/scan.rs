use std::collections::BTreeSet;
use std::path::Path;

pub(crate) fn declared() -> BTreeSet<(String, String)> {
    let mut found = BTreeSet::new();

    for file in sources(Path::new("../functionality/src")) {
        let text = std::fs::read_to_string(&file).unwrap();

        for (start, _) in text.match_indices(".route(") {
            let call = call(&text[start + ".route(".len()..]);
            let Some(path) =
                literal(call).filter(|path| path.starts_with("/api/admin"))
            else {
                continue;
            };

            for method in methods(call) {
                found.insert((method, path.to_owned()));
            }
        }
    }

    found
}

pub(crate) fn collections() -> BTreeSet<String> {
    let catalog = std::fs::read_to_string(
        "../functionality/src/models/editor/records/section.rs",
    )
    .unwrap();

    catalog
        .split("section!(")
        .skip(1)
        .filter_map(literal)
        .map(str::to_owned)
        .collect()
}

fn sources(dir: &Path) -> Vec<std::path::PathBuf> {
    let mut files = Vec::new();

    for entry in std::fs::read_dir(dir).unwrap() {
        let path = entry.unwrap().path();

        if path.is_dir() {
            files.extend(sources(&path));
        } else if path.extension().is_some_and(|ext| ext == "rs") {
            files.push(path);
        }
    }

    files
}

fn call(text: &str) -> &str {
    let mut depth = 1;

    for (index, ch) in text.char_indices() {
        depth += match ch {
            '(' => 1,
            ')' => -1,
            _ => 0,
        };

        if depth == 0 {
            return &text[..index];
        }
    }

    text
}

fn literal(text: &str) -> Option<&str> {
    let text = text.trim_start();
    let rest = text.strip_prefix('"')?;

    rest.split('"').next()
}

fn methods(call: &str) -> Vec<String> {
    ["get", "post", "put", "patch", "delete"]
        .iter()
        .filter(|method| {
            call.match_indices(&format!("{method}(")).any(|(at, _)| {
                at == 0 || !call.as_bytes()[at - 1].is_ascii_alphanumeric()
            })
        })
        .map(|method| method.to_ascii_uppercase())
        .collect()
}
