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

    let mut around = questions.clone();

    around.extend([
        query(
            "examId",
            "Caderno cuja ordem substitui os filtros.",
            json!({"type": "string"}),
        ),
        query(
            "pageSize",
            "Tamanho da página usado para calcular a página dos vizinhos.",
            json!({"type": "integer", "minimum": 1, "maximum": 100, "default": 18}),
        ),
    ]);
    questions.push(query(
        "facets",
        "Use 0 para omitir as facetas.",
        json!({"type": "string", "enum": ["0", "1"]}),
    ));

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
        "/api/questions/{id}/sequence",
        get(
            "Questões",
            "Localizar a questão e os vizinhos na lista ou no caderno",
            "QuestionSequence",
            around,
            &["400", "404"],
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
