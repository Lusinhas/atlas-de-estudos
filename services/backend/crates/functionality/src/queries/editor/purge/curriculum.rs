use super::plan::Stage;

pub(super) const LESSONS: Stage = (
    "lessons",
    &[
        "DELETE FROM training_items WHERE lesson_id IS NOT NULL",
        "DELETE FROM course_lessons",
        "DELETE FROM lesson_studies",
        "DELETE FROM lessons",
    ],
);

pub(super) const MODULES: Stage = ("modules", &["DELETE FROM modules"]);

pub(super) const COURSES: Stage = (
    "courses",
    &["DELETE FROM course_study_orders", "DELETE FROM courses"],
);

pub(super) const AREAS: Stage = (
    "areas",
    &[
        "UPDATE questions
         SET subject_id = NULL, topic_id = NULL
         WHERE subject_id IS NOT NULL OR topic_id IS NOT NULL",
        "DELETE FROM subjects",
        "UPDATE training_tracks SET area = NULL WHERE area IS NOT NULL",
        "DELETE FROM areas",
    ],
);
