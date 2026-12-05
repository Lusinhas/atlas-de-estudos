INSERT INTO institutions (id, slug, name, short_name, created_at)
VALUES ('81000000-0000-4000-8000-000000000001', 'banca-browser', 'Banca Browser',
  'BB', '2024-01-01T00:00:00.000Z');

INSERT INTO courses (id, slug, title, area, created_at)
VALUES ('82000000-0000-4000-8000-000000000001', 'matematica', 'Matemática',
  'matematica', '2024-01-01T00:00:00.000Z');

INSERT INTO modules (id, course_id, slug, title, created_at)
VALUES ('83000000-0000-4000-8000-000000000001', '82000000-0000-4000-8000-000000000001',
  'proporcoes', 'Proporções', '2024-01-01T00:00:00.000Z');

INSERT INTO exams (id, institution_id, year, title, booklet, metadata, created_at)
VALUES
  ('84000000-0000-4000-8000-000000000001', '81000000-0000-4000-8000-000000000001',
   2025, 'Caderno A de Matemática', 'A', '{}', '2025-01-01T00:00:00.000Z'),
  ('84000000-0000-4000-8000-000000000002', '81000000-0000-4000-8000-000000000001',
   2025, 'Caderno B de Matemática', 'B', '{}', '2025-01-01T00:00:00.000Z'),
  ('84000000-0000-4000-8000-000000000003', '81000000-0000-4000-8000-000000000001',
   2024, 'Caderno de edição concorrente', 'A', '{}', '2024-01-01T00:00:00.000Z');

INSERT INTO subjects (id, slug, name, area, created_at)
VALUES ('85000000-0000-4000-8000-000000000001', 'fracoes', 'Frações', 'matematica',
  '2024-01-01T00:00:00.000Z');

INSERT INTO lessons (id, source_key, module_id, slug, title, content, search_text,
  reading_minutes, published_at, created_at)
VALUES ('86000000-0000-4000-8000-000000000001', 'browser-proporcoes',
  '83000000-0000-4000-8000-000000000001', 'matematica--fracoes', 'Frações',
  '[{"type":"heading","level":2,"id":"divisao","text":"Repartição em partes iguais"},
    {"type":"paragraph","role":"body","text":"Compare grandezas proporcionais."},
    {"type":"figure","asset":{"key":"media/browser-offline.svg","alt":"Figura local da aula"}}]',
  'Compare grandezas proporcionais frações', 7, '2024-01-01T00:00:00.000Z',
  '2024-01-01T00:00:00.000Z');

INSERT INTO questions (id, source_key, exam_id, number, code, subject_id, statement,
  statement_text, context, answer, metadata, has_solution, created_at)
SELECT printf('87000000-0000-4000-8000-%012d', value), 'browser-question-'||value,
  CASE WHEN value >= 40 THEN '84000000-0000-4000-8000-000000000003'
       ELSE '84000000-0000-4000-8000-000000000002' END,
  value, 'BB-'||value,
  CASE WHEN value <= 6 THEN '85000000-0000-4000-8000-000000000001' END,
  json_array(json_object('type','paragraph','text','Enunciado da questão '||value||'.')),
  'Enunciado da questão '||value||'.',
  CASE WHEN value >= 40 THEN '[{"type":"formula","tex":"z^2","display":true}]' END,
  CASE WHEN value <= 6 THEN 'B' END,
  CASE WHEN value = 1 THEN
    '{"transcription":{"status":"verified"},"hints":["Isole a incógnita.","Substitua o valor encontrado."]}'
  ELSE '{"transcription":{"status":"verified"}}' END,
  value <= 6, '2025-01-01T00:00:00.000Z'
FROM json_each('[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,40,41]');

INSERT INTO question_choices (id, question_id, letter, content, position)
SELECT printf('88000000-0000-4000-8000-%012d', q.number*10+letter.key), q.id, letter.value,
  json_array(json_object('type','paragraph','text',
    CASE letter.key WHEN 0 THEN 'Primeira alternativa.' ELSE 'Segunda alternativa.' END)),
  letter.key
FROM questions q CROSS JOIN json_each('["A","B"]') letter
WHERE q.source_key LIKE 'browser-question-%' AND q.number <= 6;

INSERT INTO question_solutions (id, question_id, title, steps, why, parts, created_at)
SELECT printf('89000000-0000-4000-8000-%012d', number), id, 'Resolução editorial', '[]',
  'A alternativa B resolve a equação.', '[]', '2025-01-01T00:00:00.000Z'
FROM questions WHERE source_key LIKE 'browser-question-%' AND number <= 6;

INSERT INTO lesson_studies (source_key, document)
VALUES ('browser-proporcoes', '{"examples":[],"guided":null,"concept":null,"unit":null,
  "bankExamplesRevised":true,"bankExamples":[
  {"sourceKey":"browser-question-1","questionId":"87000000-0000-4000-8000-000000000001","board":"BB","year":2025,"number":1,"focus":"Frações"},
  {"sourceKey":"browser-question-2","questionId":"87000000-0000-4000-8000-000000000002","board":"BB","year":2025,"number":2,"focus":"Frações"},
  {"sourceKey":"browser-question-3","questionId":"87000000-0000-4000-8000-000000000003","board":"BB","year":2025,"number":3,"focus":"Frações"},
  {"sourceKey":"browser-question-4","questionId":"87000000-0000-4000-8000-000000000004","board":"BB","year":2025,"number":4,"focus":"Frações"},
  {"sourceKey":"browser-question-5","questionId":"87000000-0000-4000-8000-000000000005","board":"BB","year":2025,"number":5,"focus":"Frações"}],
  "assessment":[
  {"prompt":"Quanto é 1 + 1?","choices":["2","3"],"answer":"A"},
  {"prompt":"Quanto é 2 + 2?","choices":["5","4"],"answer":"B"},
  {"prompt":"Quanto é 3 + 3?","choices":["6","7"],"answer":"A"}]}');

INSERT INTO assets (id, key, bucket, mime, bytes, alt, created_at, object_key)
VALUES ('8a000000-0000-4000-8000-000000000001', 'media/browser-offline.svg',
  'atlas-rewrite-media', 'image/svg+xml', 60, 'Figura local da aula',
  '2024-01-01T00:00:00.000Z', 'stage/test-http.svg');
