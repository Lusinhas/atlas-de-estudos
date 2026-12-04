INSERT INTO institutions (id, slug, name, short_name, created_at)
VALUES ('school', 'unesp', 'Universidade Estadual Paulista', 'Unesp', '2020-01-01');
INSERT INTO exams
  (id, institution_id, year, title, question_count, metadata, created_at)
VALUES ('7f48cc6f-47ba-532b-a923-064838c14295', 'school', 2027, 'Prova de cartografia', 4, '{}', '2020-01-01');
INSERT INTO questions
  (id, exam_id, source_key, number, statement, statement_text, answer, metadata,
   has_solution, created_at)
VALUES (
  '14028d21-9d06-45ae-8711-70e37034b9c5', '7f48cc6f-47ba-532b-a923-064838c14295', 'distancia', 1,
  '[{"type":"paragraph","role":"body","text":"Qual medida expressa distância?"}]',
  'Qual medida expressa distância?', 'B', '{"transcription":{"status":"verified"}}', 1, '2020-01-01'
);
WITH passages (id, number, source_key, text) AS (VALUES
  ('12aea904-5ed3-40e0-9d6d-73d7e6e7b91d', 2, 'percurso',
   'Ao comparar o percurso dos dois rios representados na carta, uma estudante ' ||
   'precisou levar em conta as curvas de cada margem. Explique a diferença entre ' ||
   'a distância percorrida pela água e a distância em linha reta entre os pontos.'),
  ('75afc53d-a416-45a3-842d-f62cbd2c72d5', 3, 'legenda', 'O que indica a legenda?')
)
INSERT INTO questions
  (id, exam_id, number, source_key, kind, statement, statement_text, metadata,
   created_at)
SELECT id, '7f48cc6f-47ba-532b-a923-064838c14295', number, source_key, 'discursiva',
  json_array(json_object('type', 'paragraph', 'role', 'body', 'text', text)),
  text, '{"transcription":{"status":"verified"}}', '2020-01-01'
FROM passages;
INSERT INTO questions
  (id, exam_id, number, source_key, kind, statement, statement_text, metadata,
   created_at)
VALUES (
  '626c1c19-ae88-4c8c-b10e-456f9e60330c', '7f48cc6f-47ba-532b-a923-064838c14295', 4, 'memoria', 'redacao',
  '[{"type":"paragraph","role":"body","text":"Mapas da memória"}]',
  'Mapas da memória', '{"transcription":{"status":"verified"}}', '2020-01-01'
);
INSERT INTO question_choices (id, question_id, letter, content, position) VALUES
  ('6341f403-d042-5385-82bf-4b7f45a12fe9', '14028d21-9d06-45ae-8711-70e37034b9c5', 'A',
   '[{"type":"paragraph","role":"body","text":"Quilograma"}]', 1),
  ('ee41b2ec-e5f3-5efa-b46f-a22f3e8cfff0', '14028d21-9d06-45ae-8711-70e37034b9c5', 'B',
   '[{"type":"paragraph","role":"body","text":"Quilômetro"}]', 2);
INSERT INTO question_solutions
  (id, question_id, title, steps, parts, created_at)
VALUES ('solution', '14028d21-9d06-45ae-8711-70e37034b9c5',
  'Unidades de comprimento',
  '[{"type":"paragraph","role":"body","text":"O quilômetro mede comprimentos."}]',
  '[]', '2020-01-01');
UPDATE questions SET has_solution=1 WHERE source_key='legenda';
INSERT INTO question_solutions (id,question_id,title,steps,parts,created_at)
VALUES ('solution-legend','75afc53d-a416-45a3-842d-f62cbd2c72d5',
  'Leitura da legenda',
  '[{"type":"paragraph","role":"body","text":"A legenda explica os símbolos do mapa."}]',
  '[]','2020-01-01');
