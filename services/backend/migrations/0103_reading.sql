CREATE INDEX IF NOT EXISTS atlas_question_order ON questions(exam_id,number,id);
CREATE INDEX IF NOT EXISTS atlas_module_lessons ON lessons(module_id,position);
CREATE INDEX IF NOT EXISTS atlas_stage_order ON training_stages(track_id,position);
CREATE INDEX IF NOT EXISTS atlas_stage_items ON training_items(stage_id,position);
CREATE INDEX IF NOT EXISTS atlas_item_lesson ON training_items(lesson_id);
CREATE INDEX IF NOT EXISTS atlas_question_solution ON question_solutions(question_id);
CREATE INDEX IF NOT EXISTS atlas_sync_sequence ON vault_records(vault_id,server_updated_at,record_id,collection);

CREATE VIEW IF NOT EXISTS atlas_asset AS
SELECT id, key, source_path AS sourcePath, mime, width, height, bytes, alt,
    caption, credit, blurhash, '/api/assets/' || key AS url
FROM assets;

CREATE VIEW IF NOT EXISTS atlas_institution AS
SELECT i.*, json_object('id',id,'slug',slug,'name',name,'shortName',short_name) AS card
FROM institutions i;

CREATE VIEW IF NOT EXISTS atlas_subject AS
SELECT s.*, json_object('id',id,'slug',slug,'name',name,'area',area) AS card
FROM subjects s;

CREATE VIEW IF NOT EXISTS atlas_booklet AS
SELECT e.*, CASE
    WHEN phase='Etapa única' THEN 'Fase única'
    WHEN phase IN ('Regular','Vestibular Indígena') THEN ''
    WHEN phase='2ª fase' AND booklet LIKE '1º dia%' THEN '1º dia'
    WHEN phase='2ª fase' AND booklet LIKE '2º dia%' THEN '2º dia'
    ELSE phase END AS label
FROM exams e;

CREATE VIEW IF NOT EXISTS atlas_exam AS
SELECT e.id,e.title,e.year,e.label AS phase,e.booklet,e.kind,e.source_url AS sourceUrl,
    e.answer_url AS answerUrl,nullif(e.question_count,0) AS totalOriginal,
    i.card AS "@institution", i.slug AS _board,e.source_key AS _source,
    e.metadata AS _metadata,
    json_object('id',e.id,'title',e.title,'year',e.year,'phase',e.label,
        'booklet',e.booklet,'kind',e.kind,'institution',json(i.card)) AS _card
FROM atlas_booklet e JOIN atlas_institution i ON i.id=e.institution_id;

CREATE VIEW IF NOT EXISTS atlas_question AS
SELECT q.id,q.code,q.number,q.difficulty,q.kind,q.page,q.source_url AS sourceUrl,
    substr(coalesce((SELECT group_concat(fragment,' ') FROM (
        SELECT CASE json_extract(block.value,'$.type')
            WHEN 'list' THEN (
                SELECT group_concat(value,' ') FROM json_each(block.value,'$.items')
            )
            WHEN 'subitems' THEN (
                SELECT group_concat(atom,' ') FROM json_tree(block.value,'$.items')
                WHERE key IN ('text','alt') AND type='text'
            )
            WHEN 'table' THEN (
                SELECT group_concat(atom,' ') FROM json_tree(block.value)
                WHERE type='text' AND typeof(key)='integer'
            )
            ELSE coalesce(json_extract(block.value,'$.text'),
                json_extract(block.value,'$.asset.alt'))
        END AS fragment
        FROM json_each(q.statement) block
        WHERE json_extract(block.value,'$.type')<>'source'
        ORDER BY block.key)),q.statement_text),1,360) AS statementPreview,
    substr(q.statement_text,1,240) AS title,
    q.created_at AS createdAt,q.has_solution AS "#hasSolution",
    e._card AS "@exam",e."@institution" AS "@institution",
    s.card AS "@subject",t.card AS "@topic",
    q.exam_id AS _exam,e._source AS _examSource,e.year AS _year,e.phase AS _phase,
    e._board AS _board,s.area AS _area,s.slug AS _subject,t.slug AS _topic,
    q.source_key AS _source,q.metadata AS _metadata,q.statement_text AS _search,
    coalesce(json_extract(q.metadata,'$.transcription.status'),'')='verified' AS _visible
FROM questions q JOIN atlas_exam e ON e.id=q.exam_id
LEFT JOIN atlas_subject s ON s.id=q.subject_id LEFT JOIN atlas_subject t ON t.id=q.topic_id;

CREATE VIEW IF NOT EXISTS atlas_lesson AS
SELECT l.id,l.slug,l.title,l.subtitle,l.kind,l.position,l.reading_minutes AS readingMinutes,
    l.published_at AS publishedAt,l.cover_asset_id AS coverAssetId,
    (SELECT json_object('id',id,'key',key,'url',url,'alt',alt,'width',width,'height',height)
        FROM atlas_asset WHERE id=l.cover_asset_id) AS "@cover",
    substr(l.search_text,1,240) AS excerpt,c.slug AS courseSlug,
    json_object('id',c.id,'slug',c.slug,'title',c.title,'area',c.area) AS "@course",
    json_object('id',m.id,'slug',m.slug,'title',m.title) AS "@module",
    CASE WHEN instr(l.slug,'--')=0 THEN l.slug
        WHEN instr(substr(l.slug,instr(l.slug,'--')+2),'--')>0
        THEN substr(substr(l.slug,instr(l.slug,'--')+2),
            instr(substr(l.slug,instr(l.slug,'--')+2),'--')+2)
        ELSE substr(l.slug,instr(l.slug,'--')+2) END AS urlSlug,
    c.area AS _area,c.position AS _coursePosition,m.position AS _modulePosition,
    l.search_text AS _search,l.source_key AS _source
FROM lessons l JOIN modules m ON m.id=l.module_id JOIN courses c ON c.id=m.course_id
WHERE l.published_at IS NOT NULL;

CREATE VIEW IF NOT EXISTS atlas_track AS
SELECT t.id,t.slug,t.title,t.description,t.area,t.position,
    (SELECT json_object('id',id,'key',key,'url',url,'alt',alt) FROM atlas_asset
        WHERE id=t.cover_asset_id) AS "@cover",
    (SELECT count(*) FROM training_stages s WHERE s.track_id=t.id) AS stageCount,
    (SELECT count(*) FROM training_stages s JOIN training_items i ON i.stage_id=s.id
        WHERE s.track_id=t.id AND (i.kind<>'lesson' OR i.note IS NOT NULL))
        + coalesce((SELECT nullif(count(*),0) FROM course_lessons cl JOIN courses c
            ON c.id=cl.course_id WHERE c.slug=t.slug),
            (SELECT count(*) FROM training_stages s JOIN training_items i ON i.stage_id=s.id
            WHERE s.track_id=t.id AND i.kind='lesson' AND i.note IS NULL)) AS itemCount
FROM training_tracks t;

CREATE VIEW IF NOT EXISTS atlas_essay AS
SELECT p.id,p.slug,p.slug AS urlSlug,p.title,p.theme,p.year,p.source_url AS sourceUrl,
    p.cover_asset_id AS coverAssetId,i.card AS "@institution",
    (SELECT json_object('id',id,'key',key,'url',url,'alt',alt) FROM atlas_asset
        WHERE id=p.cover_asset_id) AS "@cover",
    coalesce(json_extract(p.metadata,'$.transcription.status'),'')='verified' AS _visible
FROM essay_prompts p LEFT JOIN atlas_institution i ON i.id=p.institution_id;

CREATE VIEW IF NOT EXISTS atlas_model AS
SELECT id,slug,replace(slug,'--','-') AS urlSlug,title,theme,year,board,genre,author,
    CAST(score AS REAL) AS score,CAST(max_score AS REAL) AS maxScore,source_url AS sourceUrl,criteria_url AS criteriaUrl
FROM essay_models;

CREATE VIEW IF NOT EXISTS atlas_repertoire AS
SELECT id,slug,name,name AS title,author,idea,uses AS "@uses",limit_note AS limits,
    source_url AS sourceUrl
FROM essay_repertoires;
