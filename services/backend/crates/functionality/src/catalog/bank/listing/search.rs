use unicode_normalization::UnicodeNormalization;

use atlas_infrastructure::data::store::{Filter, text};

pub async fn exams(
    db: &atlas_infrastructure::data::store::Store,
    params: &atlas_interface::params::Params,
    filter: &mut Filter,
) -> Result<(), atlas_interface::response::Failure> {
    let Some(term) = params.one("search").filter(|term| !term.trim().is_empty()) else {
        return Ok(());
    };
    let roster = db
        .rows("SELECT slug,name,short_name FROM institutions", &[])
        .await?;
    let mut words = normalized(term);
    let boards = names(&roster, &mut words);

    if boards.is_empty() && !matches!(words.as_slice(), [year] if is_year(year)) {
        filter.search(params, "title");

        return Ok(());
    }

    institutions(filter, &boards);

    if let Some(index) = words.iter().position(|word| is_year(word)) {
        filter.bind("year=?", &words.remove(index));
    }

    if !words.is_empty() {
        filter.bind("instr(lower(title),?)>0", &words.join(" "));
    }

    Ok(())
}

pub fn institutions(filter: &mut Filter, boards: &[&str]) {
    if !boards.is_empty() {
        filter.bind(
            "id IN (SELECT examId FROM atlas_exam_board
                WHERE board IN (SELECT value FROM json_each(?)))",
            &serde_json::to_string(boards).unwrap(),
        );
    }
}

fn names<'a>(roster: &'a [serde_json::Value], words: &mut Vec<String>) -> Vec<&'a str> {
    let mut boards = Vec::new();

    for row in roster {
        let slug = text(row, "slug");
        let aliases = [text(row, "name"), text(row, "short_name"), slug];
        let mut matched = false;

        for alias in aliases {
            matched |= remove(words, alias);
        }

        if slug == "unicamp" {
            matched |= remove(words, "comvest");
        }

        if matched {
            boards.push(slug);
        }
    }

    boards
}

fn remove(words: &mut Vec<String>, name: &str) -> bool {
    let alias = normalized(name);
    let size = words.len();

    if !alias.is_empty() {
        while let Some(start) =
            words.windows(alias.len()).position(|part| part == alias)
        {
            words.drain(start..start + alias.len());
        }
    }

    words.len() != size
}

fn normalized(value: &str) -> Vec<String> {
    value
        .nfkd()
        .filter(|&c| !unicode_normalization::char::is_combining_mark(c))
        .collect::<String>()
        .split(|c: char| !c.is_alphanumeric())
        .filter(|part| !part.is_empty())
        .map(str::to_lowercase)
        .collect()
}

fn is_year(value: &str) -> bool {
    value.len() == 4 && value.bytes().all(|byte| byte.is_ascii_digit())
}
