mod health;
mod response;
mod validation;

pub(super) use health::health;
pub(super) use response::{output, published};
pub(crate) use validation::context;

macro_rules! read {
    ($db:ident, $query:ident, $page:ident, $size:ident, [$($key:ident),*], $body:expr) => {
        axum::routing::get(
            move |axum::extract::State(env): axum::extract::State<worker::Env>,
             axum::extract::RawQuery(raw): axum::extract::RawQuery,
             params: Option<axum::extract::Path<Vec<String>>>| {
                worker::send::SendFuture::new(async move {
                    use crate::platform::{http, routes::support::context};

                    let params = params.map(|path| path.0).unwrap_or_default();
                    let [$( $key ),*] = params.as_slice() else {
                        return http::reply(http::not_found());
                    };

                    if !params.iter().all(|segment| http::valid_parameter(segment)) {
                        return http::reply(http::not_found());
                    }

                    let result = async {
                        let ($db, $query, $page, $size) = match context(&env, raw)? {
                            Ok(context) => context,
                            Err(response) => return Ok(response),
                        };
                        $body
                    }
                    .await;

                    http::reply(result)
                })
            },
        )
    };
}
