use std::collections::BTreeMap;

use axum::http::Uri;
use url::form_urlencoded;

use crate::models::Failure;

#[derive(Default)]
pub struct Params(BTreeMap<String, Vec<String>>);

impl Params {
    pub fn new(raw: Option<&str>) -> Self {
        let mut result = Self::default();

        for (key, value) in form_urlencoded::parse(raw.unwrap_or("").as_bytes()) {
            result
                .0
                .entry(key.into_owned())
                .or_default()
                .push(value.into_owned());
        }

        result
    }

    pub fn one(&self, key: &str) -> Option<&str> {
        self.0.get(key)?.first().map(String::as_str)
    }

    pub fn values(&self, key: &str) -> Vec<&str> {
        self.0
            .get(key)
            .into_iter()
            .flatten()
            .flat_map(|v| v.split(','))
            .map(str::trim)
            .filter(|v| !v.is_empty())
            .collect()
    }

    pub fn number(&self, key: &str, default: u32, max: u32) -> Result<u32, Failure> {
        self.one(key).map_or(Ok(default), |v| {
            v.parse::<u32>()
                .ok()
                .filter(|n| (1..=max).contains(n))
                .ok_or_else(Failure::input)
        })
    }

    pub fn page(&self) -> Result<(u32, u32), Failure> {
        Ok((
            self.number("page", 1, 10_000)?,
            self.number("pageSize", 24, 100)?,
        ))
    }
}

pub fn page(
    uri: &Uri,
    key: &str,
    default: usize,
    max: usize,
) -> Result<usize, Failure> {
    let bound = |value: usize| u32::try_from(value).unwrap_or(u32::MAX);
    let value = Params::new(uri.query()).number(key, bound(default), bound(max))?;

    Ok(value as usize)
}
