DROP VIEW atlas_question;

CREATE VIEW atlas_question AS
SELECT q.id,q.code,q.number,q.difficulty,q.kind,q.page,q.source_url AS sourceUrl,
    substr(coalesce((
        SELECT group_concat(fragment,' ') FROM (
            SELECT trim(CASE block.value ->> '$.type'
                WHEN 'paragraph' THEN CASE WHEN coalesce(block.value ->> '$.role','')
                    <> 'note' THEN block.value ->> '$.text' END
                WHEN 'quote' THEN block.value ->> '$.text'
                WHEN 'callout' THEN block.value ->> '$.text'
                WHEN 'figure' THEN coalesce(nullif(block.value ->> '$.asset.caption',''),
                    block.value ->> '$.asset.alt')
                WHEN 'table' THEN block.value ->> '$.caption'
                WHEN 'list' THEN (SELECT group_concat(value,' ')
                    FROM json_each(block.value,'$.items') WHERE type='text')
            END, char(9,10,11,12,13,32,160)) fragment
            FROM json_tree(q.statement) block WHERE block.type='object' AND fragment<>''
            ORDER BY block.id LIMIT 4
        )
    ),nullif(trim(q.statement ->> '$[0].text'),''),'Questão ' || q.number),1,360)
        AS statementPreview,
    substr(q.statement_text,1,240) AS title,
    q.created_at AS createdAt,q.has_solution AS "#hasSolution",
    e._card AS "@exam",e."@institution" AS "@institution",
    s.card AS "@subject",t.card AS "@topic",
    q.exam_id AS _exam,e._source AS _examSource,e.year AS _year,e.phase AS _phase,
    e._board AS _board,s.area AS _area,s.slug AS _subject,t.slug AS _topic,
    q.source_key AS _source,q.metadata AS _metadata,q.statement_text AS _search,
    CASE WHEN json_valid(q.metadata) THEN q.metadata ->> '$.transcription.status' END
        = 'verified' AS _visible
FROM questions q JOIN atlas_exam e ON e.id=q.exam_id
LEFT JOIN atlas_subject s ON s.id=q.subject_id LEFT JOIN atlas_subject t ON t.id=q.topic_id;
