use worker::{
    D1Database, D1DatabaseSession, D1PreparedStatement, D1Result, Env,
    js_sys::Reflect,
    wasm_bindgen::{JsCast, JsValue},
};

pub(crate) const SESSION: &str = "__atlasDatabaseSession";

pub enum Link {
    Database(D1Database),
    Session(D1DatabaseSession),
}

impl Link {
    pub fn open(env: &Env) -> worker::Result<Self> {
        let session = Reflect::get(env, &JsValue::from_str(SESSION))
            .ok()
            .filter(|value| !value.is_undefined() && !value.is_null());

        match session {
            Some(value) => Ok(Self::Session(value.unchecked_into())),
            None => Ok(Self::Database(env.d1("DB")?)),
        }
    }

    pub fn prepare(&self, query: &str) -> D1PreparedStatement {
        match self {
            Self::Database(database) => database.prepare(query),
            Self::Session(session) => session.prepare(query),
        }
    }

    pub async fn batch(
        &self,
        statements: Vec<D1PreparedStatement>,
    ) -> worker::Result<Vec<D1Result>> {
        match self {
            Self::Database(database) => database.batch(statements).await,
            Self::Session(session) => session.batch(statements).await,
        }
    }
}
