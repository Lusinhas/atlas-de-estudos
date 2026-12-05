use worker::{Env, Request, Result};

pub(super) fn cookie(
    name: &str,
    value: &str,
    age: u64,
    extra: &str,
    req: &Request,
    env: &Env,
) -> Result<String> {
    let https = req.url()?.scheme() == "https"
        || env
            .var("WEB_ORIGIN")
            .ok()
            .is_some_and(|value| value.to_string().starts_with("https://"));
    let secure = if https { "; Secure" } else { "" };

    Ok(format!(
        "{name}={value}; Path=/; Max-Age={age}; SameSite=Strict{extra}{secure}"
    ))
}
