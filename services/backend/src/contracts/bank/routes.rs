use serde_json::json;

use super::super::{
    Contract,
    common::{get, list, option, options, query, sort},
};

pub(super) fn register(doc: &mut Contract) {
    let mut questions = options(&[
        "institutions",
        "years",
        "areas",
        "kinds",
        "difficulties",
        "phases",
        "subjects",
        "subject",
    ]);
    questions.extend([
        option("search"),
        query(
            "hasSolution",
            "Restringe a questões com resolução.",
            json!({"type": "boolean"}),
        ),
        query(
            "sort",
            "A ordem padrão é a mais recente.",
            json!({
                "type": "string",
                "enum": ["recent", "oldest", "difficulty"]
            }),
        ),
    ]);

    doc.operation(
        "get",
        "/api/questions",
        get(
            "Questões",
            "Listar questões verificadas",
            "QuestionPage",
            list(questions),
            &["400"],
        ),
    );

    doc.operation(
        "get",
        "/api/questions/{id}",
        get(
            "Questões",
            "Ler questão no contexto de um caderno",
            "QuestionDetail",
            vec![query(
                "examId",
                "Identificador do caderno da ocorrência.",
                json!({"type": "string"}),
            )],
            &["404", "409"],
        ),
    );

    let mut exams = options(&["institutions", "years", "kinds", "phases"]);
    exams.extend([option("search"), sort()]);

    doc.operation(
        "get",
        "/api/exams",
        get(
            "Provas",
            "Encontrar provas e cadernos",
            "ExamPage",
            list(exams),
            &["400"],
        ),
    );

    doc.operation(
        "get",
        "/api/exams/{id}",
        get(
            "Provas",
            "Ler prova e suas questões",
            "ExamDetail",
            list(vec![]),
            &["400", "404"],
        ),
    );
}
