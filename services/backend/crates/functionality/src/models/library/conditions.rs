use axum::http::{HeaderMap, StatusCode};
use worker::js_sys::Date;

pub struct Conditions<'a> {
    headers: &'a HeaderMap,
    etag: &'a str,
    modified: Date,
}

impl<'a> Conditions<'a> {
    pub fn new(headers: &'a HeaderMap, etag: &'a str, uploaded: worker::Date) -> Self {
        Self {
            headers,
            etag,
            modified: uploaded.into(),
        }
    }

    pub fn modified(&self) -> String {
        self.modified.to_utc_string().into()
    }

    pub fn status(&self) -> Option<StatusCode> {
        if let Some(tag) = self.header("if-match") {
            if !self.matches(tag, false) {
                return Some(StatusCode::PRECONDITION_FAILED);
            }
        } else if self
            .header("if-unmodified-since")
            .is_some_and(|s| self.after(s))
        {
            return Some(StatusCode::PRECONDITION_FAILED);
        }

        let cached = if let Some(tag) = self.header("if-none-match") {
            self.matches(tag, true)
        } else {
            self.header("if-modified-since")
                .is_some_and(|s| self.unchanged(s))
        };
        cached.then_some(StatusCode::NOT_MODIFIED)
    }

    pub fn range(&self) -> Option<&str> {
        self.header("range").filter(|_| {
            self.header("if-range")
                .is_none_or(|value| value == self.etag || self.unchanged(value))
        })
    }

    fn header(&self, key: &str) -> Option<&str> {
        self.headers.get(key)?.to_str().ok()
    }

    fn matches(&self, list: &str, weak: bool) -> bool {
        list.split(',').map(str::trim).any(|tag| {
            tag == "*"
                || tag == self.etag
                || (weak && tag.strip_prefix("W/") == Some(self.etag))
        })
    }

    fn after(&self, date: &str) -> bool {
        self.modified.get_time().div_euclid(1000.) > Date::parse(date).div_euclid(1000.)
    }

    fn unchanged(&self, date: &str) -> bool {
        Date::parse(date).is_finite() && !self.after(date)
    }
}

pub fn interval(header: &str, size: u64) -> Option<(u64, u64)> {
    let (start, end) = header.strip_prefix("bytes=")?.split_once('-')?;
    let last = size.checked_sub(1)?;

    if start.is_empty() {
        let suffix = end.parse::<u64>().ok()?;
        return (suffix > 0).then_some((size.saturating_sub(suffix), last));
    }

    let start = start.parse::<u64>().ok()?;
    let end = if end.is_empty() {
        last
    } else {
        end.parse::<u64>().ok()?.min(last)
    };
    (start <= end).then_some((start, end))
}
