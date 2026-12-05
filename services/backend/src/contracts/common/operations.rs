use serde_json::{Value, json};

use super::fields::reference;

pub(in crate::openapi) fn get(
    tag: &str,
    summary: &str,
    schema: &str,
    parameters: Vec<Value>,
    errors: &[&str],
) -> Value {
    let mut reply = json!({
        "tags":[tag],"summary":summary,"parameters":parameters,"responses":{
            "200":{"description":"Consulta concluída.",
                "content":{"application/json":{"schema":reference(schema)}}}
        }
    });

    for status in errors {
        reply["responses"][status] = json!({"description": match *status {
            "400" => "Parâmetro ou corpo inválido.",
            "404" => "Material não encontrado.",
            "409" => "Material em conferência ou versão alterada.",
            "413" => "Corpo maior que o limite.",
            "415" => "É necessário enviar JSON com Content-Type application/json.",
            _ => "A solicitação não pôde ser concluída.",
        },"content":{"application/json":{"schema":reference("Error")}}});
    }

    reply
}

pub(in crate::openapi) fn json_post(
    tag: &str,
    summary: &str,
    input: &str,
    output: &str,
    limit: u32,
    errors: &[&str],
) -> Value {
    let mut operation = get(tag, summary, output, vec![], errors);
    operation["requestBody"] = json!({
        "required":true,"description":format!("Corpo limitado a {limit} bytes."),
        "content":{"application/json":{"schema":reference(input)}}
    });

    operation
}

pub(in crate::openapi) fn option(name: &str) -> Value {
    query(
        name,
        "Valor aceito como filtro da coleção.",
        json!({"type":"string"}),
    )
}

pub(in crate::openapi) fn options(names: &[&str]) -> Vec<Value> {
    names
        .iter()
        .map(|name| {
            query(
                name,
                "Aceita repetições e valores separados por vírgula.",
                json!({"type":"array","items":{"type":"string"}}),
            )
        })
        .collect()
}

pub(in crate::openapi) fn query(name: &str, description: &str, schema: Value) -> Value {
    json!({"name":name,"in":"query","required":false,"description":description,"schema":schema})
}

pub(in crate::openapi) fn list(mut parameters: Vec<Value>) -> Vec<Value> {
    parameters.extend([
        query(
            "page",
            "Página a partir de 1.",
            json!({"type":"integer","minimum":1,"maximum":10000,"default":1}),
        ),
        query(
            "pageSize",
            "Quantidade máxima por página.",
            json!({"type":"integer","minimum":1,"maximum":100,"default":24}),
        ),
    ]);

    parameters
}
