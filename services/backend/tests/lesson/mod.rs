mod import;
mod rules;
mod store;

use serde_json::{Value, json};

const PROMPT: &str = "Numa planta na escala 1:500, uma parede mede 3 cm. \
    Qual é o comprimento real da parede?";

fn valid() -> Value {
    json!({
        "prompt": PROMPT,
        "choices": [
            {
                "letter": "A",
                "content": "15 m"
            },
            {
                "letter": "B",
                "content": "150 m"
            }
        ],
        "answer": "A",
        "explanation": "Em 1:500, 3 cm representam 1.500 cm, ou seja, 15 m."
    })
}

fn with(key: &str, value: Value) -> Value {
    let mut check = valid();

    check[key] = value;
    check
}
