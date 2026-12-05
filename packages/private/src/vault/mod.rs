mod device;
pub(crate) mod sync;

pub fn routes() -> axum::Router<worker::Env> {
    device::routes().merge(sync::routes())
}
