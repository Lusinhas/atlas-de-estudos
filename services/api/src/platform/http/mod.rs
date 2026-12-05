use worker::js_sys::Date;

pub(crate) use bridge::valid_parameter;
pub(crate) use response::reply;
pub use response::{not_found, problem};
pub use routes::router;

mod bridge;
mod policy;
mod response;
mod routes;

pub(crate) fn timestamp() -> String {
    Date::new_0().to_iso_string().into()
}
