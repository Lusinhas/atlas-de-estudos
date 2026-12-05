use std::result::Result as StdResult;

use worker::{Request, Result, js_sys::Date};

type Bounds = (u64, u64);

pub fn preconditions(req: &Request, etag: &str, modified: &str) -> Result<Option<u16>> {
    let headers = req.headers();
    let matches = headers.get("if-match")?;
    if let Some(tags) = matches {
        if !tag(&tags, etag, false) {
            return Ok(Some(412));
        }
    } else if headers
        .get("if-unmodified-since")?
        .is_some_and(|date| Date::parse(modified) > Date::parse(&date))
    {
        return Ok(Some(412));
    }

    if let Some(tags) = headers.get("if-none-match")? {
        return Ok(tag(&tags, etag, true).then_some(304));
    }

    Ok(headers
        .get("if-modified-since")?
        .filter(|date| Date::parse(modified) <= Date::parse(date))
        .map(|_| 304))
}

pub fn selection(
    req: &Request,
    size: u64,
    etag: &str,
    last_modified: &str,
) -> Result<Option<StdResult<Bounds, ()>>> {
    let headers = req.headers();
    if headers
        .get("if-range")?
        .is_some_and(|marker| marker != etag && marker != last_modified)
    {
        return Ok(None);
    }

    Ok(headers
        .get("range")?
        .as_deref()
        .and_then(|header| bounds(header, size)))
}

fn tag(list: &str, target: &str, weak: bool) -> bool {
    list.split(',').map(str::trim).any(|value| {
        value == "*"
            || value == target
            || (weak && value.strip_prefix("W/") == Some(target))
    })
}

fn bounds(header: &str, size: u64) -> Option<StdResult<Bounds, ()>> {
    let (start, end) = header.strip_prefix("bytes=")?.split_once('-')?;
    if (!start.is_empty() && !start.bytes().all(|b| b.is_ascii_digit()))
        || (!end.is_empty() && !end.bytes().all(|b| b.is_ascii_digit()))
        || (start.is_empty() && end.is_empty())
    {
        return None;
    }
    if size == 0 {
        return Some(Err(()));
    }

    let number = |text: &str| text.parse::<u64>().unwrap_or(u64::MAX);
    if start.is_empty() {
        let suffix = number(end);
        return Some(if suffix == 0 {
            Err(())
        } else {
            Ok((size.saturating_sub(suffix), size - 1))
        });
    }

    let start = number(start);
    let end = if end.is_empty() {
        size - 1
    } else {
        number(end).min(size - 1)
    };
    Some(if start > end {
        Err(())
    } else {
        Ok((start, end))
    })
}
