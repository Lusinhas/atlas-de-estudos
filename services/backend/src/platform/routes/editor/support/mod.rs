use crate::features::editor::auth::Session;
use crate::platform::http::Call;

mod access;

pub(in crate::platform::routes::editor) struct Authorized<const N: usize = 0> {
    pub call: Call<N>,
    pub session: Session,
}
