use crate::models::editor::archive::Table;

pub fn label(table: Table) -> &'static str {
    match table.name {
        "institutions" => "instituições",
        "assets" => "arquivos",
        "areas" => "categorias",
        "subjects" => "assuntos",
        "courses" => "disciplinas",
        "course_study_orders" => "ordens de estudo",
        "modules" => "etapas",
        "exams" => "provas",
        "questions" => "questões",
        "question_choices" => "alternativas",
        "question_solutions" => "resoluções",
        "lessons" => "aulas",
        "course_lessons" => "aulas das disciplinas",
        "lesson_studies" => "estudos das aulas",
        "essay_prompts" => "propostas de redação",
        "essay_models" => "modelos de redação",
        "essay_repertoires" => "repertórios",
        "training_tracks" => "treinos",
        "training_stages" => "etapas de treino",
        _ => "atividades de treino",
    }
}
