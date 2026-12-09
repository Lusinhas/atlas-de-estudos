use atlas_functionality::{queries::accounts::site::store, services::editor::media};
use worker::Env;

pub async fn sweep(env: &Env) -> bool {
    let media = media::cleanup(env).await;
    let icons = store::sweep(env).await;

    media.is_ok() && icons.is_ok()
}
