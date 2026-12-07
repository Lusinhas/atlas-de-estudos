CREATE TABLE IF NOT EXISTS site_sections (
    section TEXT NOT NULL PRIMARY KEY CHECK(section IN (
        'lessons',
        'questions',
        'exams',
        'simulations',
        'writing',
        'training'
    )),
    visible INTEGER NOT NULL DEFAULT 1 CHECK(visible IN (0,1)),
    updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);

INSERT OR IGNORE INTO site_sections (section) VALUES
    ('lessons'),
    ('questions'),
    ('exams'),
    ('simulations'),
    ('writing'),
    ('training');
