use std::collections::BTreeMap;

use serde_json::Value;
use utoipa::openapi::{
    ComponentsBuilder, InfoBuilder, OpenApi, OpenApiBuilder, RefOr, Schema, Server,
    path::{Operation, PathItemBuilder, PathsBuilder},
    security::{ApiKey, ApiKeyValue, SecurityScheme},
};

use super::operation;

#[derive(Default)]
pub(in crate::openapi) struct Contract {
    paths: BTreeMap<String, BTreeMap<String, Operation>>,
    schemas: BTreeMap<String, RefOr<Schema>>,
}

impl Contract {
    pub fn operation(&mut self, method: &str, path: &str, mut input: Value) {
        operation::complete(method, path, &mut input);
        let mut entry: Operation =
            serde_json::from_value(input).unwrap_or_else(|error| {
                panic!("invalid operation {method} {path}: {error}")
            });

        entry.operation_id = Some(operation::id(method, path));

        assert!(
            self.paths
                .entry(path.into())
                .or_default()
                .insert(method.into(), entry)
                .is_none(),
            "duplicated operation {method} {path}"
        );
    }

    pub fn schema(&mut self, name: &str, input: Value) {
        let schema = serde_json::from_value(input)
            .unwrap_or_else(|error| panic!("invalid schema {name}: {error}"));

        assert!(
            self.schemas.insert(name.into(), schema).is_none(),
            "duplicated schema {name}"
        );
    }

    pub fn document(self) -> OpenApi {
        let paths = self.paths.into_iter().fold(
            PathsBuilder::new(),
            |paths, (name, methods)| {
                let item = methods.into_iter().fold(
                    PathItemBuilder::new(),
                    |item, (method, op)| {
                        item.operation(operation::http_method(&method), op)
                    },
                );

                paths.path(name, item.build())
            },
        );
        let components = self
            .schemas
            .into_iter()
            .fold(ComponentsBuilder::new(), |components, (name, schema)| {
                components.schema(name, schema)
            });
        let components = components
            .security_scheme(
                "studentSession",
                SecurityScheme::ApiKey(ApiKey::Cookie(ApiKeyValue::new(
                    "atlas_student_session",
                ))),
            )
            .build();
        let info = InfoBuilder::new()
            .title("API do Atlas de Estudos")
            .version("1.0.0")
            .description(Some(
                "Referência de leitura e prática. Instalações com acesso público opcional podem aceitar consultas anônimas.",
            ));

        OpenApiBuilder::new()
            .info(info)
            .servers(Some([Server::new("/")]))
            .paths(paths)
            .components(Some(components))
            .build()
    }
}
