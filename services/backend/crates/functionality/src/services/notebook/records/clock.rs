use worker::Date;

pub(crate) fn now() -> u64 {
    Date::now().as_millis()
}
