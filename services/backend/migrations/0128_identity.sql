CREATE TABLE IF NOT EXISTS site_icons (
    key TEXT NOT NULL PRIMARY KEY,
    mime TEXT NOT NULL CHECK(mime IN ('image/png', 'image/jpeg', 'image/webp')),
    bytes INTEGER NOT NULL CHECK(bytes BETWEEN 1 AND 524288),
    width INTEGER NOT NULL CHECK(width BETWEEN 192 AND 1024),
    height INTEGER NOT NULL CHECK(height = width),
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    CHECK(NOT substr(key, 1, 64) GLOB '*[^0-9a-f]*'),
    CHECK(substr(key, 65) = CASE mime
        WHEN 'image/png' THEN '.png'
        WHEN 'image/jpeg' THEN '.jpg'
        ELSE '.webp'
    END)
);

CREATE TABLE IF NOT EXISTS site_identity (
    id INTEGER NOT NULL PRIMARY KEY CHECK(id = 1),
    name TEXT NOT NULL DEFAULT 'Atlas de Estudos'
        CHECK(length(name) BETWEEN 1 AND 60),
    short_name TEXT NOT NULL DEFAULT 'Atlas'
        CHECK(length(short_name) BETWEEN 1 AND 20),
    icon_key TEXT REFERENCES site_icons(key) ON DELETE RESTRICT,
    updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    updated_by TEXT
);

INSERT OR IGNORE INTO site_identity (id) VALUES (1);
