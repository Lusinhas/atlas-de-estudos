use atlas_functionality::{accounts::site, services::editor::media};
use worker::Env;

pub async fn sweep(env: &Env) -> bool {
    let media = media::cleanup(env).await;
    let icons = site::sweep(env).await;

    media.is_ok() && icons.is_ok()
}
