use worker::js_sys::Date;

pub(crate) use request::{Call, Params, valid_parameter};
pub(crate) use response::{HttpResult, reply, respond};
pub use response::{not_found, problem};
pub use routes::router;

mod policy;
mod request;
mod response;
mod routes;

pub(crate) fn timestamp() -> String {
    Date::new_0().to_iso_string().into()
}
