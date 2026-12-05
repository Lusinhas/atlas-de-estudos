use serde_json::json;

use super::super::{
    Contract,
    common::{get, json_post, options, query},
};

pub(super) fn register(doc: &mut Contract) {
    let mut filters = options(&["institution", "subject"]);
    filters.push(query(
        "count",
        "Número máximo de questões sorteadas.",
        json!({
            "type": "integer",
            "minimum": 1,
            "maximum": 60,
            "default": 10
        }),
    ));

    doc.operation(
        "get",
        "/api/simulations",
        get(
            "Simulados",
            "Sortear questões elegíveis",
            "SimulationDraw",
            filters,
            &["400"],
        ),
    );

    doc.operation(
        "get",
        "/api/simulations/{id}",
        get(
            "Simulados",
            "Abrir questão sem revelar o gabarito",
            "SimulationItem",
            vec![],
            &["404"],
        ),
    );

    doc.operation(
        "post",
        "/api/simulations",
        json_post(
            "Simulados",
            "Corrigir questões nas revisões sorteadas",
            "SimulationSubmission",
            "SimulationResult",
            20000,
            &["400", "413", "415"],
        ),
    );

    doc.operation(
        "get",
        "/api/assessments/{id}",
        get(
            "Aferições",
            "Ler formulário de aferição",
            "Assessment",
            vec![],
            &["404", "409"],
        ),
    );

    doc.operation(
        "post",
        "/api/assessments/{id}",
        json_post(
            "Aferições",
            "Corrigir respostas da versão apresentada",
            "AssessmentSubmission",
            "AssessmentResult",
            4096,
            &["400", "404", "409", "413", "415"],
        ),
    );

    super::notebook::routes(doc);
}
