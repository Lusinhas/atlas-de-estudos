use serde_json::Value;

#[derive(Clone, Copy)]
pub(super) enum Rule {
    Text(usize),
    Choice(&'static [&'static str]),
    Slug,
    Url,
    Object,
    Toggle,
    Link(&'static str),
    Number(i64, i64),
    Document(Option<&'static str>),
}

pub(super) fn text(value: &str, limit: usize) -> Option<&str> {
    (!value.is_empty()
        && value.chars().count() <= limit
        && !value
            .chars()
            .any(|byte| byte.is_control() && !matches!(byte, '\n' | '\t')))
    .then_some(value)
}

impl Rule {
    pub(super) fn field(
        self,
        column: &str,
        value: &Value,
        optional: bool,
    ) -> Option<Value> {
        match self {
            Self::Text(_)
                if matches!(column, "phase" | "booklet" | "alt")
                    && (value.as_str() == Some("") || value.is_null()) =>
            {
                Some(Value::from(""))
            }
            _ if optional && value.is_null() && nullable(column) => Some(Value::Null),
            _ => self.validate(value),
        }
    }

    fn validate(self, value: &Value) -> Option<Value> {
        match self {
            Self::Text(limit) => text(value.as_str()?.trim(), limit).map(Value::from),
            Self::Choice(choices) => {
                let value = value.as_str()?;

                choices.contains(&value).then(|| Value::from(value))
            }
            Self::Link(_) => text(value.as_str()?, 160)
                .filter(|id| !id.chars().any(char::is_whitespace))
                .map(Value::from),
            Self::Url => {
                let url = text(value.as_str()?, 2048)?;
                let parsed = worker::Url::parse(url).ok()?;

                (matches!(parsed.scheme(), "http" | "https") && parsed.host().is_some())
                    .then(|| Value::from(url))
            }
            Self::Object => value.is_object().then(|| Value::String(value.to_string())),
            Self::Slug => {
                let value = text(value.as_str()?, 100)?;

                (!value.starts_with('-')
                    && !value.ends_with('-')
                    && value.bytes().all(|byte| {
                        byte.is_ascii_lowercase()
                            || byte.is_ascii_digit()
                            || byte == b'-'
                    }))
                .then(|| Value::from(value))
            }
            Self::Toggle => value.as_bool().map(Value::from),
            Self::Number(minimum, maximum) => value
                .as_i64()
                .filter(|number| (minimum..=maximum).contains(number))
                .map(Value::from),
            Self::Document(_) => None,
        }
    }
}

pub(super) fn revision(value: String) -> Option<String> {
    (value == "initial"
        || value.len() == 32 && value.bytes().all(|byte| byte.is_ascii_hexdigit()))
    .then_some(value)
}

pub(super) fn nullable(column: &str) -> bool {
    matches!(
        column,
        "subtitle"
            | "context"
            | "code"
            | "answer"
            | "institution_id"
            | "difficulty"
            | "subject_id"
            | "topic_id"
            | "source_url"
            | "answer_url"
            | "caption"
            | "credit"
    )
}
