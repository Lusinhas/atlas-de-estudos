use serde_json::{Value, json};

use crate::models::notebook::PAGE_BYTES;
use crate::services::notebook::records::Locker;
use atlas_interface::response::{Failure, Result};

pub(crate) fn current(after: u64, purged: u64) -> Result<()> {
    if after > 0 && after < purged {
        return Err(Failure(
            409,
            "CURSOR_EXPIRED",
            "Este aparelho ficou muito tempo sem sincronizar. \
            O caderno será recarregado da conta.",
        ));
    }

    Ok(())
}

pub(crate) fn position(cursor: Option<String>) -> Result<u64> {
    let Some(value) = cursor.filter(|value| !value.is_empty()) else {
        return Ok(0);
    };

    value
        .parse::<u64>()
        .ok()
        .filter(|_| value.len() <= 20 && value.bytes().all(|c| c.is_ascii_digit()))
        .ok_or_else(Failure::input)
}

pub(crate) fn listing(
    locker: &Locker,
    rows: &[Value],
    limit: usize,
    after: u64,
) -> Result<Value> {
    let mut records = Vec::new();
    let mut bytes = 0;
    let mut last = None;

    for row in rows.iter().take(limit) {
        let entry = locker.entry(row)?;
        bytes += entry.to_string().len();

        if !records.is_empty() && bytes > PAGE_BYTES {
            break;
        }

        last = row["seq"].as_u64();
        records.push(entry);
    }

    let more = rows.len() > records.len();
    let cursor = last.or((after > 0).then_some(after));

    Ok(json!({
        "records": records,
        "nextCursor": cursor.map(|seq| seq.to_string()),
        "hasMore": more
    }))
}

#[cfg(all(test, not(target_arch = "wasm32")))]
mod tests {
    use serde_json::{Value, json};

    use super::{listing, position};
    use crate::models::notebook::PAGE_BYTES;
    use crate::services::notebook::records::locker::tests::locker;
    use crate::services::notebook::sync::push::{
        sealed,
        tests::{change, row},
    };

    #[test]
    fn pages_follow_the_cursor_and_report_more_records() {
        let locker = locker("aluno");
        let payload = |text: &str| {
            let change = change("x", 0, Some(json!({"text": text})));

            sealed(&locker, &[change]).unwrap()[0]["payload"].clone()
        };
        let rows: Vec<_> = (1..=3)
            .map(|seq| row("x", 1, seq, payload("x"), false))
            .collect();

        let page = listing(&locker, &rows, 2, 0).unwrap();

        assert_eq!(page["records"].as_array().unwrap().len(), 2);
        assert_eq!(page["nextCursor"], "2");
        assert_eq!(page["hasMore"], true);
        assert_eq!(page["records"][0]["payload"]["text"], "x");

        let empty = listing(&locker, &[], 100, 7).unwrap();

        assert_eq!(
            empty,
            json!({"records": [], "nextCursor": "7", "hasMore": false})
        );
        assert_eq!(
            listing(&locker, &[], 100, 0).unwrap()["nextCursor"],
            Value::Null
        );
    }

    #[test]
    fn large_pages_stop_at_the_byte_budget() {
        let locker = locker("aluno");
        let text = "x".repeat(PAGE_BYTES / 2);
        let stored = sealed(&locker, &[change("x", 0, Some(json!(text)))]).unwrap();
        let rows: Vec<_> = (1..=3)
            .map(|seq| row("x", 1, seq, stored[0]["payload"].clone(), false))
            .collect();

        let page = listing(&locker, &rows, 100, 0).unwrap();

        assert_eq!(page["records"].as_array().unwrap().len(), 1);
        assert_eq!(page["nextCursor"], "1");
        assert_eq!(page["hasMore"], true);
    }

    #[test]
    fn cursors_are_decimal_positions() {
        assert_eq!(position(None).unwrap(), 0);
        assert_eq!(position(Some(String::new())).unwrap(), 0);
        assert_eq!(position(Some("18".into())).unwrap(), 18);

        for invalid in ["-1", "+1", "1.5", "abc", &"9".repeat(21)] {
            assert_eq!(
                position(Some(invalid.into())).unwrap_err().0,
                400,
                "{invalid}"
            );
        }
    }
}
