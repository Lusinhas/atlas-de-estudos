INSERT INTO institutions (id, slug, name, short_name, created_at)
VALUES ('sim-school', 'escola-simulado', 'Escola Simulado', 'SIM', '2020-01-01');

INSERT INTO exams (id, institution_id, year, title, metadata, created_at)
VALUES ('sim-exam', 'sim-school', 2025, 'Prova de teste', '{}', '2025-01-01');

INSERT INTO questions (id, source_key, exam_id, number, statement, statement_text,
  metadata, answer, created_at)
VALUES
  ('sim-free', 'sim-free-src', 'sim-exam', 1, '[]', 'Questão de simulado',
   '{"transcription":{"status":"verified"}}', 'A', '2025-01-01'),
  ('sim-reserved', 'sim-reserved-src', 'sim-exam', 2, '[]', 'Questão de aferição',
   '{"transcription":{"status":"verified"}}', 'B', '2025-01-01'),
  ('sim-annulled', NULL, 'sim-exam', 3, '[]', 'Questão anulada',
   '{"annulled":true,"transcription":{"status":"verified"}}', 'A', '2025-01-01'),
  ('sim-transcription-annulled', NULL, 'sim-exam', 4, '[]', 'Anulação conferida',
   '{"transcription":{"status":"verified","annulled":true}}', 'A', '2025-01-01'),
  ('sim-disputed', NULL, 'sim-exam', 5, '[]', 'Questão contestada',
   '{"keyDisputed":true,"transcription":{"status":"verified"}}', 'A', '2025-01-01'),
  ('sim-transcription-disputed', NULL, 'sim-exam', 6, '[]', 'Contestação conferida',
   '{"transcription":{"status":"verified","keyDisputed":true}}', 'A', '2025-01-01');

INSERT INTO question_choices (id, question_id, letter, content, position)
VALUES
  ('sim-choice-a', 'sim-free', 'A', '[{"type":"paragraph","text":"2"}]', 0),
  ('sim-choice-b', 'sim-free', 'B', '[{"type":"paragraph","text":"3"}]', 1),
  ('sim-res-choice-a', 'sim-reserved', 'A', '[{"type":"paragraph","text":"2"}]', 0),
  ('sim-res-choice-b', 'sim-reserved', 'B', '[{"type":"paragraph","text":"3"}]', 1);

INSERT INTO question_choices (id, question_id, letter, content, position)
SELECT q.id||'-'||letter.value, q.id, letter.value, '[]', CAST(letter.key AS INTEGER)
FROM questions q CROSS JOIN json_each('["A","B"]') letter
WHERE q.exam_id='sim-exam' AND q.number BETWEEN 3 AND 6;

INSERT INTO lessons (id, source_key, module_id, slug, title, content, published_at, created_at)
VALUES ('sim-lesson', 'sim-lesson-src', 'test-module', 'aula-simulado', 'Aula Simulado',
  '[]', '2020-01-01T00:00:00.000Z', '2020-01-01');

INSERT INTO lesson_studies (source_key, document)
VALUES ('sim-lesson-src', '{"assessment":[
  {"sourceKey":"sim-reserved-src"},
  {"prompt":"Indique o número par.","choices":["4","5"],"answer":"A"},
  {"prompt":"Indique o número ímpar.","choices":["6","7"],"answer":"B"}
]}');
