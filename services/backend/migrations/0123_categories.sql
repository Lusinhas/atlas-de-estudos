ALTER TABLE courses ADD COLUMN icon_preset TEXT;

ALTER TABLE courses ADD COLUMN icon_asset_id TEXT
    REFERENCES assets(id) ON DELETE RESTRICT
    CHECK (icon_asset_id IS NULL OR icon_preset IS NULL);

CREATE TABLE IF NOT EXISTS areas (
    id TEXT NOT NULL,
    slug TEXT NOT NULL,
    name TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    position INTEGER NOT NULL DEFAULT 0,
    icon_preset TEXT,
    icon_asset_id TEXT,
    created_at TEXT NOT NULL,
    PRIMARY KEY (id),
    UNIQUE (slug),
    CHECK (icon_asset_id IS NULL OR icon_preset IS NULL),
    FOREIGN KEY (icon_asset_id) REFERENCES assets(id) ON DELETE RESTRICT
);

CREATE INDEX IF NOT EXISTS atlas_course_area ON courses(area);

CREATE INDEX IF NOT EXISTS atlas_subject_area ON subjects(area);

CREATE TRIGGER IF NOT EXISTS atlas_areas_insert
AFTER INSERT ON areas BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS atlas_areas_update
AFTER UPDATE ON areas BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS atlas_areas_delete
AFTER DELETE ON areas BEGIN
    UPDATE export_revision SET version = version + 1 WHERE id = 1;
END;

CREATE TRIGGER IF NOT EXISTS atlas_areas_slug
BEFORE UPDATE OF slug ON areas
WHEN NEW.slug IS NOT OLD.slug
BEGIN
    SELECT RAISE(ABORT, 'AREA_SLUG');
END;

INSERT INTO areas (id, slug, name, position, created_at)
SELECT
    area,
    area,
    CASE area
        WHEN 'humanas' THEN 'Ciências Humanas'
        WHEN 'linguagens' THEN 'Linguagens'
        WHEN 'matematica' THEN 'Matemática'
        WHEN 'natureza' THEN 'Ciências da Natureza'
        ELSE area
    END,
    CASE area
        WHEN 'humanas' THEN 1
        WHEN 'linguagens' THEN 2
        WHEN 'matematica' THEN 3
        WHEN 'natureza' THEN 4
        ELSE 5
    END,
    strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
FROM (
    SELECT area FROM courses

    UNION

    SELECT area FROM subjects
)
WHERE area <> '';

CREATE VIEW atlas_area AS
SELECT
    a.id,
    a.slug,
    a.name,
    a.description,
    a.position,
    CASE
        WHEN a.icon_preset IS NOT NULL
        THEN json_object('kind', 'preset', 'name', a.icon_preset)
        WHEN a.icon_asset_id IS NOT NULL THEN (
            SELECT json_object('kind', 'image', 'key', s.key, 'alt', s.alt)
            FROM assets s
            WHERE s.id = a.icon_asset_id
        )
    END AS icon
FROM areas a;

CREATE VIEW atlas_course AS
SELECT
    c.id,
    c.slug,
    c.title,
    c.area,
    c.description,
    c.position,
    c.cover_asset_id AS _cover,
    CASE
        WHEN c.icon_preset IS NOT NULL
        THEN json_object('kind', 'preset', 'name', c.icon_preset)
        WHEN c.icon_asset_id IS NOT NULL THEN (
            SELECT json_object('kind', 'image', 'key', s.key, 'alt', s.alt)
            FROM assets s
            WHERE s.id = c.icon_asset_id
        )
    END AS icon,
    CASE
        WHEN c.area <> '' THEN json_object(
            'slug', c.area,
            'name', coalesce(a.name, c.area),
            'icon', json(a.icon)
        )
    END AS category
FROM courses c
LEFT JOIN atlas_area a ON a.slug = c.area;

DROP VIEW atlas_lesson;

CREATE VIEW atlas_lesson AS
SELECT
    l.id,
    l.slug,
    l.title,
    l.subtitle,
    l.kind,
    l.position,
    l.reading_minutes AS readingMinutes,
    l.published_at AS publishedAt,
    l.cover_asset_id AS coverAssetId,
    (
        SELECT json_object(
            'id', id,
            'key', key,
            'url', url,
            'alt', alt,
            'width', width,
            'height', height
        )
        FROM atlas_asset
        WHERE id = l.cover_asset_id
    ) AS "@cover",
    substr(l.search_text, 1, 240) AS excerpt,
    c.slug AS courseSlug,
    json_object(
        'id', c.id,
        'slug', c.slug,
        'title', c.title,
        'area', c.area,
        'icon', json(c.icon),
        'category', json(c.category)
    ) AS "@course",
    json_object('id', m.id, 'slug', m.slug, 'title', m.title) AS "@module",
    CASE
        WHEN instr(l.slug, '--') = 0 THEN l.slug
        WHEN instr(substr(l.slug, instr(l.slug, '--') + 2), '--') > 0
        THEN substr(
            substr(l.slug, instr(l.slug, '--') + 2),
            instr(substr(l.slug, instr(l.slug, '--') + 2), '--') + 2
        )
        ELSE substr(l.slug, instr(l.slug, '--') + 2)
    END AS urlSlug,
    c.area AS _area,
    c.position AS _coursePosition,
    m.position AS _modulePosition,
    l.search_text AS _search,
    l.source_key AS _source
FROM lessons l
JOIN modules m ON m.id = l.module_id
JOIN atlas_course c ON c.id = m.course_id
WHERE l.published_at IS NOT NULL;

DROP VIEW atlas_track;

CREATE VIEW atlas_track AS
SELECT
    t.id,
    t.slug,
    t.title,
    t.description,
    t.area,
    t.position,
    (
        SELECT json_object('id', id, 'key', key, 'url', url, 'alt', alt)
        FROM atlas_asset
        WHERE id = t.cover_asset_id
    ) AS "@cover",
    (SELECT c.icon FROM atlas_course c WHERE c.slug = t.slug) AS "@icon",
    CASE
        WHEN t.area <> '' THEN json_object(
            'slug', t.area,
            'name', coalesce(a.name, t.area),
            'icon', json(a.icon)
        )
    END AS "@category",
    (SELECT count(*) FROM training_stages s WHERE s.track_id = t.id) AS stageCount,
    (
        SELECT count(*)
        FROM training_stages s
        JOIN training_items i ON i.stage_id = s.id
        WHERE s.track_id = t.id AND (i.kind <> 'lesson' OR i.note IS NOT NULL)
    ) + coalesce(
        (
            SELECT nullif(count(*), 0)
            FROM course_lessons cl
            JOIN courses c ON c.id = cl.course_id
            WHERE c.slug = t.slug
        ),
        (
            SELECT count(*)
            FROM training_stages s
            JOIN training_items i ON i.stage_id = s.id
            WHERE s.track_id = t.id AND i.kind = 'lesson' AND i.note IS NULL
        )
    ) AS itemCount
FROM training_tracks t
LEFT JOIN atlas_area a ON a.slug = t.area;
