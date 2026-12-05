use serde_json::Value;

use crate::transport::{
    request::field,
    response::{Failure, Result},
};

pub(crate) fn email(data: &Value) -> Result<String> {
    let address = field(data, "email", 254)?.trim();
    let (local, domain) = address.split_once('@').ok_or_else(Failure::input)?;
    let valid_local = !local.is_empty()
        && local.len() <= 64
        && !local.starts_with('.')
        && !local.ends_with('.')
        && !local.contains("..")
        && local.bytes().all(|ch| {
            ch.is_ascii_alphanumeric() || b".!#$%&'*+-/=?^_`{|}~".contains(&ch)
        });
    let valid_domain = domain.contains('.')
        && domain.split('.').all(|label| {
            !label.is_empty()
                && label.len() <= 63
                && !label.starts_with('-')
                && !label.ends_with('-')
                && label
                    .bytes()
                    .all(|ch| ch.is_ascii_alphanumeric() || ch == b'-')
        });

    if !valid_local || !valid_domain {
        return Err(Failure::input());
    }

    Ok(address.to_ascii_lowercase())
}
