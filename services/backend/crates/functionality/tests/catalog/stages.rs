use atlas_functionality::services::catalog::study::stages::arrange;
use serde_json::{Value, json};

#[test]
fn stages_follow_the_course_order_and_keep_unassigned_lessons() {
    let mut stages = [
        json!({ "id": "start", "description": "Etapa até Medidas." }),
        json!({ "id": "split", "description": "Etapa até Ângulos e razões." }),
        json!({ "id": "finish", "description": "Leituras da etapa final" }),
    ];
    let mut rows = vec![
        card("medidas", "Medidas", &["start"]),
        card("angulos-e-razoes", "Ângulos no plano", &["split"]),
        card("razoes", "Razões", &[]),
        card("infinito", "Infinito", &["finish"]),
        card("anexo", "Anexo", &[]),
    ];

    rows[4]["sequence"] = Value::Null;

    let rest = arrange(&mut stages, rows);
    let titles = |stage: &Value| -> Vec<String> {
        stage["lessons"]
            .as_array()
            .unwrap()
            .iter()
            .map(|lesson| lesson["title"].as_str().unwrap().to_owned())
            .collect()
    };

    assert_eq!(titles(&stages[0]), ["Medidas"]);
    assert_eq!(titles(&stages[1]), ["Ângulos no plano", "Razões"]);
    assert_eq!(titles(&stages[2]), ["Infinito"]);
    assert_eq!(rest.len(), 1);
    assert_eq!(rest[0]["title"], "Anexo");
    assert!(rest[0].get("sequence").is_none());
    assert!(stages[0]["lessons"][0].get("stageIds").is_none());
}

fn card(slug: &str, title: &str, stages: &[&str]) -> Value {
    json!({
        "urlSlug": slug,
        "title": title,
        "sequence": 0,
        "module": { "id": "module" },
        "stageIds": stages
    })
}
