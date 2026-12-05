CREATE TABLE IF NOT EXISTS institutions (
    id TEXT NOT NULL,
    slug TEXT NOT NULL,
    name TEXT NOT NULL,
    short_name TEXT NOT NULL,
    created_at TEXT NOT NULL,
    PRIMARY KEY (id),
    UNIQUE (slug)
);

CREATE TABLE IF NOT EXISTS assets (
    id TEXT NOT NULL,
    key TEXT NOT NULL,
    source_path TEXT,
    bucket TEXT NOT NULL,
    mime TEXT NOT NULL,
    width INTEGER,
    height INTEGER,
    bytes INTEGER NOT NULL DEFAULT 0,
    alt TEXT NOT NULL DEFAULT '',
    caption TEXT,
    credit TEXT,
    blurhash TEXT,
    created_at TEXT NOT NULL,
    object_key TEXT,
    PRIMARY KEY (id),
    UNIQUE (key),
    UNIQUE (source_path)
);

CREATE TABLE IF NOT EXISTS subjects (
    id TEXT NOT NULL,
    slug TEXT NOT NULL,
    name TEXT NOT NULL,
    area TEXT NOT NULL,
    parent_id TEXT,
    position INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    PRIMARY KEY (id),
    UNIQUE (slug)
);

CREATE TABLE IF NOT EXISTS courses (
    id TEXT NOT NULL,
    slug TEXT NOT NULL,
    title TEXT NOT NULL,
    area TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    cover_asset_id TEXT,
    level TEXT NOT NULL DEFAULT 'livre',
    position INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    PRIMARY KEY (id),
    UNIQUE (slug),
    FOREIGN KEY (cover_asset_id) REFERENCES assets(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS modules (
    id TEXT NOT NULL,
    course_id TEXT NOT NULL,
    slug TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    position INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    PRIMARY KEY (id),
    UNIQUE (course_id, slug),
    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS lessons (
    id TEXT NOT NULL,
    source_key TEXT,
    module_id TEXT NOT NULL,
    slug TEXT NOT NULL,
    title TEXT NOT NULL,
    subtitle TEXT,
    content TEXT NOT NULL,
    search_text TEXT NOT NULL DEFAULT '',
    cover_asset_id TEXT,
    reading_minutes INTEGER NOT NULL DEFAULT 0,
    published_at TEXT,
    position INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    kind TEXT NOT NULL DEFAULT 'base',
    PRIMARY KEY (id),
    UNIQUE (source_key),
    UNIQUE (slug),
    FOREIGN KEY (module_id) REFERENCES modules(id) ON DELETE RESTRICT,
    FOREIGN KEY (cover_asset_id) REFERENCES assets(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS course_lessons (
    course_id TEXT NOT NULL,
    lesson_id TEXT NOT NULL,
    position INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (course_id, lesson_id),
    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE RESTRICT,
    FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS course_study_orders (
    course_slug TEXT NOT NULL,
    lessons TEXT NOT NULL,
    PRIMARY KEY (course_slug)
);

CREATE TABLE IF NOT EXISTS lesson_studies (
    source_key TEXT NOT NULL,
    document TEXT NOT NULL,
    PRIMARY KEY (source_key)
);

CREATE TABLE IF NOT EXISTS exams (
    id TEXT NOT NULL,
    source_key TEXT,
    institution_id TEXT NOT NULL,
    year INTEGER NOT NULL,
    phase TEXT NOT NULL DEFAULT '',
    booklet TEXT NOT NULL DEFAULT '',
    kind TEXT NOT NULL DEFAULT 'vestibular',
    title TEXT NOT NULL,
    source_url TEXT,
    answer_url TEXT,
    question_count INTEGER NOT NULL DEFAULT 0,
    metadata TEXT NOT NULL,
    created_at TEXT NOT NULL,
    PRIMARY KEY (id),
    UNIQUE (source_key),
    UNIQUE (institution_id, year, phase, booklet),
    FOREIGN KEY (institution_id) REFERENCES institutions(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS questions (
    id TEXT NOT NULL,
    source_key TEXT,
    exam_id TEXT NOT NULL,
    number INTEGER NOT NULL,
    code TEXT,
    subject_id TEXT,
    topic_id TEXT,
    kind TEXT NOT NULL DEFAULT 'objetiva',
    difficulty TEXT,
    statement TEXT NOT NULL,
    context TEXT,
    statement_text TEXT NOT NULL DEFAULT '',
    answer TEXT,
    source_url TEXT,
    page INTEGER,
    metadata TEXT NOT NULL,
    has_solution INTEGER NOT NULL DEFAULT false,
    created_at TEXT NOT NULL,
    PRIMARY KEY (id),
    UNIQUE (source_key),
    FOREIGN KEY (exam_id) REFERENCES exams(id) ON DELETE RESTRICT,
    FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE RESTRICT,
    FOREIGN KEY (topic_id) REFERENCES subjects(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS question_choices (
    id TEXT NOT NULL,
    question_id TEXT NOT NULL,
    letter TEXT NOT NULL,
    content TEXT NOT NULL,
    asset_id TEXT,
    position INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (id),
    UNIQUE (question_id, letter),
    FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE,
    FOREIGN KEY (asset_id) REFERENCES assets(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS question_solutions (
    id TEXT NOT NULL,
    question_id TEXT NOT NULL,
    title TEXT,
    steps TEXT NOT NULL,
    why TEXT,
    parts TEXT NOT NULL,
    source_provider TEXT,
    source_url TEXT,
    source_page INTEGER,
    author TEXT,
    kind TEXT NOT NULL DEFAULT 'editorial',
    created_at TEXT NOT NULL,
    PRIMARY KEY (id),
    UNIQUE (question_id),
    FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS essay_prompts (
    id TEXT NOT NULL,
    source_key TEXT,
    slug TEXT NOT NULL,
    institution_id TEXT,
    year INTEGER NOT NULL,
    title TEXT NOT NULL,
    theme TEXT NOT NULL,
    context TEXT NOT NULL,
    source_url TEXT,
    cover_asset_id TEXT,
    created_at TEXT NOT NULL,
    metadata TEXT NOT NULL DEFAULT '{}',
    PRIMARY KEY (id),
    UNIQUE (source_key),
    UNIQUE (slug),
    FOREIGN KEY (institution_id) REFERENCES institutions(id) ON DELETE RESTRICT,
    FOREIGN KEY (cover_asset_id) REFERENCES assets(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS essay_models (
    id TEXT NOT NULL,
    source_key TEXT,
    slug TEXT NOT NULL,
    prompt_id TEXT,
    institution_id TEXT,
    board TEXT NOT NULL DEFAULT '',
    year INTEGER NOT NULL,
    title TEXT NOT NULL,
    theme TEXT NOT NULL,
    author TEXT,
    genre TEXT,
    score TEXT,
    max_score TEXT,
    content TEXT NOT NULL,
    comments TEXT NOT NULL,
    source_url TEXT,
    criteria_url TEXT,
    created_at TEXT NOT NULL,
    PRIMARY KEY (id),
    UNIQUE (source_key),
    UNIQUE (slug),
    FOREIGN KEY (institution_id) REFERENCES institutions(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS essay_repertoires (
    id TEXT NOT NULL,
    source_key TEXT,
    slug TEXT NOT NULL,
    name TEXT NOT NULL,
    author TEXT,
    idea TEXT NOT NULL DEFAULT '',
    uses TEXT NOT NULL,
    limit_note TEXT,
    source_url TEXT,
    created_at TEXT NOT NULL,
    PRIMARY KEY (id),
    UNIQUE (source_key),
    UNIQUE (slug)
);

CREATE TABLE IF NOT EXISTS training_tracks (
    id TEXT NOT NULL,
    slug TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    area TEXT,
    cover_asset_id TEXT,
    position INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    PRIMARY KEY (id),
    UNIQUE (slug),
    FOREIGN KEY (cover_asset_id) REFERENCES assets(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS training_stages (
    id TEXT NOT NULL,
    track_id TEXT NOT NULL,
    slug TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    position INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    PRIMARY KEY (id),
    UNIQUE (track_id, slug),
    FOREIGN KEY (track_id) REFERENCES training_tracks(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS training_items (
    id TEXT NOT NULL,
    stage_id TEXT NOT NULL,
    kind TEXT NOT NULL,
    lesson_id TEXT,
    question_id TEXT,
    essay_prompt_id TEXT,
    position INTEGER NOT NULL DEFAULT 0,
    note TEXT,
    created_at TEXT NOT NULL,
    PRIMARY KEY (id),
    FOREIGN KEY (stage_id) REFERENCES training_stages(id) ON DELETE RESTRICT,
    FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE RESTRICT,
    FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE RESTRICT,
    FOREIGN KEY (essay_prompt_id) REFERENCES essay_prompts(id) ON DELETE RESTRICT
);
