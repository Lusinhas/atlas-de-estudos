use crate::openapi::{
    Contract,
    common::{get, list, option, options},
};

pub(super) fn register(doc: &mut Contract) {
    for (base, label) in [
        ("/api/lessons", "Aulas"),
        ("/api/strategies", "Estratégias"),
    ] {
        let mut filters = options(&["course", "areas", "kinds"]);
        filters.push(option("search"));
        doc.operation(
            "get",
            base,
            get(
                label,
                "Listar materiais publicados",
                "LessonPage",
                list(filters),
                &["400"],
            ),
        );
        for (suffix, summary) in [
            ("/{id}", "Abrir por identificador ou slug"),
            ("/{course}/{slug}", "Abrir pelo endereço no curso"),
        ] {
            doc.operation(
                "get",
                &format!("{base}{suffix}"),
                get(label, summary, "LessonDetail", vec![], &["404"]),
            );
        }
    }

    for (path, summary, schema, errors) in [
        (
            "/api/courses/{slug}",
            "Ler a grade de um curso",
            "CourseDetail",
            &["404"][..],
        ),
        (
            "/api/training",
            "Listar trilhas e seus totais",
            "TrainingList",
            &[],
        ),
        (
            "/api/training/{id}",
            "Consultar etapas de uma trilha",
            "TrainingDetail",
            &["404"],
        ),
        (
            "/api/surprise-training/{course}",
            "Selecionar itens de treino surpresa",
            "Surprise",
            &[],
        ),
    ] {
        doc.operation("get", path, get("Estudo", summary, schema, vec![], errors));
    }
}
