INSERT INTO institutions (id, slug, name, short_name, created_at)
VALUES ('test-school', 'escola-teste', 'Escola de Teste', 'ET', '2020-01-01');

INSERT INTO exams (id, institution_id, year, title, metadata, created_at)
VALUES
  ('test-exam-new', 'test-school', 2025, 'Prova de teste recente', '{}', '2025-01-01'),
  ('test-exam-old', 'test-school', 2023, 'Prova de teste antiga', '{}', '2023-01-01');

INSERT INTO subjects (id, slug, name, area, created_at)
VALUES ('test-math', 'matematica-teste', 'Matemática de teste', 'matematica', '2020-01-01');

INSERT INTO questions (id, exam_id, number, subject_id, difficulty, statement,
  statement_text, metadata, answer, has_solution, created_at)
VALUES
  ('test-q-new', 'test-exam-new', 1, 'test-math', 'facil', '[{"type":"figure","asset":{"url":"/api/acervo/midia/test-http.svg"}}]',
   'Propriedades de polígonos', '{"transcription":{"status":"verified"}}',
   'A', 1, '2025-01-01'),
  ('test-q-old', 'test-exam-old', 1, 'test-math', 'medio', '[]',
   'Área de círculos', '{"transcription":{"status":"verified"}}',
   'B', 0, '2023-01-01'),
  ('test-q-draft', 'test-exam-new', 2, 'test-math', 'facil', '[]',
   'Polígonos em revisão', '{"transcription":{"status":"pending"}}',
   NULL, 0, '2025-01-01');

INSERT INTO question_choices (id, question_id, letter, content, position)
VALUES ('test-choice-a', 'test-q-new', 'A', '[]', 0);

INSERT INTO question_solutions (id, question_id, title, steps, parts, created_at)
VALUES ('test-solution', 'test-q-new', 'Solução de teste', '[]', '[]', '2025-01-01');

INSERT INTO courses (id, slug, title, area, created_at)
VALUES ('test-course', 'curso-teste', 'Curso de teste', 'matematica', '2020-01-01');

INSERT INTO modules (id, course_id, slug, title, created_at)
VALUES ('test-module', 'test-course', 'modulo-teste', 'Módulo de teste', '2020-01-01');

INSERT INTO lessons (id, source_key, module_id, slug, title, content,
  published_at, created_at)
VALUES
  ('test-lesson', 'test-lesson-source', 'test-module', 'aula-teste', 'Aula de teste',
   '[]',
   '2020-01-01T00:00:00.000Z', '2020-01-01'),
  ('test-lesson-draft', NULL, 'test-module', 'rascunho-teste', 'Rascunho de teste',
   '[]', NULL, '2020-01-01');

INSERT INTO lesson_studies (source_key, document)
VALUES ('test-lesson-source', '{"assessment":[
  {"prompt":"Quanto é 1 + 1?","choices":["2","3"],"answer":"A"},
  {"prompt":"Quanto é 2 + 2?","choices":["5","4"],"answer":"B"},
  {"prompt":"Quanto é 3 + 3?","choices":["6","7"],"answer":"A"}
]}');

INSERT INTO assets (id, key, bucket, mime, bytes, created_at, object_key)
VALUES ('test-media', 'media/test-http.svg', 'atlas-rewrite-media', 'image/svg+xml',
  60, '2020-01-01', 'stage/test-http.svg');

INSERT INTO admin_users (id, username, password_hash, created_at)
VALUES ('test-admin', 'editor-teste',
  '$argon2id$v=19$m=8192,t=1,p=1$mCFNZlmiy4LKmrPTU5fugojS80qB7AP1tDGwboaEZN4$+CnHFcn0veQ43SJ/7d9PJW46Fia+oNm48H6383SU6mw',
  '2020-01-01');
