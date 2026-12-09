use super::table::{Table, entry};

pub const TABLES: &[Table] = &[
    entry!("institutions", "id slug name short_name created_at", "id"),
    entry!(
        "assets",
        "id key source_path bucket mime width height bytes alt caption credit blurhash created_at",
        "id"
    ),
    entry!(
        "areas",
        "id slug name description position icon_preset icon_asset_id created_at",
        "id"
    ),
    entry!(
        "subjects",
        "id slug name area parent_id position created_at",
        "id"
    ),
    entry!(
        "courses",
        "id slug title area description cover_asset_id level position created_at icon_preset icon_asset_id",
        "id"
    ),
    entry!("course_study_orders", "course_slug lessons", "course_slug"),
    entry!(
        "modules",
        "id course_id slug title description position created_at",
        "id"
    ),
    entry!(
        "exams",
        "id source_key institution_id year phase booklet kind title source_url answer_url question_count metadata created_at",
        "id"
    ),
    entry!(
        "questions",
        "id source_key exam_id number code subject_id topic_id kind difficulty statement context statement_text answer source_url page metadata has_solution created_at",
        "id"
    ),
    entry!(
        "question_choices",
        "id question_id letter content asset_id position",
        "id"
    ),
    entry!(
        "question_solutions",
        "id question_id title steps why parts source_provider source_url source_page author kind created_at",
        "id"
    ),
    entry!(
        "lessons",
        "id source_key module_id slug title subtitle content search_text cover_asset_id reading_minutes published_at position created_at kind",
        "id"
    ),
    entry!(
        "course_lessons",
        "course_id lesson_id position",
        "course_id,lesson_id"
    ),
    entry!("lesson_studies", "source_key document", "source_key"),
    entry!(
        "essay_prompts",
        "id source_key slug institution_id year title theme context source_url cover_asset_id created_at metadata",
        "id"
    ),
    entry!(
        "essay_models",
        "id source_key slug prompt_id institution_id board year title theme author genre score max_score content comments source_url criteria_url created_at",
        "id"
    ),
    entry!(
        "essay_repertoires",
        "id source_key slug name author idea uses limit_note source_url created_at",
        "id"
    ),
    entry!(
        "training_tracks",
        "id slug title description area cover_asset_id position created_at",
        "id"
    ),
    entry!(
        "training_stages",
        "id track_id slug title description position created_at",
        "id"
    ),
    entry!(
        "training_items",
        "id stage_id kind lesson_id question_id essay_prompt_id position note created_at",
        "id"
    ),
];
