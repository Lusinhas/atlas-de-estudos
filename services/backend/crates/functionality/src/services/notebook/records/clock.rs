pub(crate) fn now() -> u64 {
    worker::Date::now().as_millis()
}
