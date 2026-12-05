mod account;
mod archive;
mod editor;
mod platform;
mod vault;

pub use editor::media::cleanup;

pub fn router() -> axum::Router<worker::Env> {
    account::routes()
        .merge(editor::routes())
        .merge(vault::routes())
        .merge(archive::routes())
}

#[cfg(test)]
#[path = "../tests/native/mod.rs"]
mod tests;
