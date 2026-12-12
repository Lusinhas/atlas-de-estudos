use super::plan::Stage;

pub(super) const QUESTIONS: Stage = (
    "questions",
    &[
        "DELETE FROM training_items WHERE question_id IS NOT NULL",
        "DELETE FROM question_choices",
        "DELETE FROM question_solutions",
        "DELETE FROM simulation_versions",
        "DELETE FROM questions",
    ],
);

pub(super) const EXAMS: Stage = ("exams", &["DELETE FROM exams"]);

pub(super) const INSTITUTIONS: Stage = (
    "institutions",
    &[
        "UPDATE essay_prompts
         SET institution_id = NULL
         WHERE institution_id IS NOT NULL",
        "UPDATE essay_models
         SET institution_id = NULL
         WHERE institution_id IS NOT NULL",
        "DELETE FROM institutions",
    ],
);

pub(super) const ESSAYS: Stage = (
    "essays",
    &[
        "DELETE FROM training_items WHERE essay_prompt_id IS NOT NULL",
        "UPDATE essay_models SET prompt_id = NULL WHERE prompt_id IS NOT NULL",
        "DELETE FROM essay_prompts",
    ],
);
