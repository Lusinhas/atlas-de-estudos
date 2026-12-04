INSERT INTO courses (id, slug, title, area, created_at)
VALUES ('2eadde8e-35d3-517f-b2f2-3dc4cdfb7e34', 'territorio', 'Território', 'humanas', '2020-01-01');
INSERT INTO modules (id, course_id, slug, title, created_at)
VALUES ('01f9fe06-1da7-5acc-b66b-08ef747a3d49', '2eadde8e-35d3-517f-b2f2-3dc4cdfb7e34', 'cartas', 'Leitura de cartas', '2020-01-01');
INSERT INTO lessons
  (id, module_id, slug, source_key, title, content, search_text,
   published_at, created_at)
VALUES (
  '42181f1a-8f9e-4ea2-a150-a7e2b3f95782', '01f9fe06-1da7-5acc-b66b-08ef747a3d49', 'escala', 'escala',
  'Escala dos mapas',
  '[{"type":"paragraph","role":"body","text":"A régua mede a distância no mapa."},
    {"type":"figure","asset":{"assetId":"scale","alt":"Escala de exemplo"}},
    {"type":"heading","level":3,"text":"Primeiro olhar"},
    {"type":"paragraph","role":"body","text":"Duas cartas mostram o mesmo rio."},
    {"type":"list","ordered":true,"items":["Leia a legenda.","Meça o rio."]},
    {"type":"heading","level":4,"text":"Escala gráfica"},
    {"type":"paragraph","role":"body","text":"Cada barra representa uma medida."},
    {"type":"heading","level":2,"text":"Exemplo resolvido"},
    {"type":"paragraph","role":"body","text":"Cada centímetro representa um metro."},
    {"type":"heading","level":2,"text":"Sua vez"},
    {"type":"paragraph","role":"question","text":"Quanto valem dois centímetros?"},
    {"type":"callout","tone":"success","title":"Resposta","text":"Dois metros."},
    {"type":"source","provider":"Escola","text":"Guia de escalas",
     "url":"https://example.org/escalas"},
    {"type":"source","provider":"Escola","text":"Atlas de medidas",
     "url":"https://example.org/medidas"}]',
  'Escala dos mapas', '2020-01-01', '2020-01-01'
);
INSERT INTO course_lessons (course_id, lesson_id)
VALUES ('2eadde8e-35d3-517f-b2f2-3dc4cdfb7e34', '42181f1a-8f9e-4ea2-a150-a7e2b3f95782');
INSERT INTO training_tracks (id, slug, title, created_at)
VALUES ('track', 'cartografia', 'Treino de cartografia', '2020-01-01');
INSERT INTO training_stages (id, track_id, slug, title, created_at)
VALUES ('stage', 'track', 'inicio', 'Primeira leitura', '2020-01-01');
INSERT INTO training_items (id, stage_id, kind, lesson_id, created_at)
VALUES (
  'item', 'stage', 'lesson', '42181f1a-8f9e-4ea2-a150-a7e2b3f95782', '2020-01-01'
);
INSERT INTO assets (id, key, bucket, mime, bytes, created_at)
VALUES ('scale', 'media/escala.svg', 'study', 'image/svg+xml', 102, '2020-01-01');
INSERT INTO training_tracks (id, slug, title, created_at)
VALUES ('territory', 'territorio', 'Treinos de território', '2020-01-01');
INSERT INTO training_stages (id, track_id, slug, title, created_at)
VALUES ('5c009d42-b0fc-5c53-98e1-e57f4cd23e34', 'territory', 'ler-um-mapa', 'Ler um mapa', '2020-01-01');
INSERT INTO training_items (id, stage_id, kind, lesson_id, note, created_at)
VALUES
  ('read', '5c009d42-b0fc-5c53-98e1-e57f4cd23e34', 'lesson', '42181f1a-8f9e-4ea2-a150-a7e2b3f95782',
   NULL, '2020-01-01'),
  ('exercise', '5c009d42-b0fc-5c53-98e1-e57f4cd23e34', 'lesson', '42181f1a-8f9e-4ea2-a150-a7e2b3f95782',
   'Exercício do Atlas', '2020-01-01');
INSERT INTO courses (id, slug, title, area, created_at)
VALUES ('strategies', 'estrategias-de-prova', 'Estratégias de prova', 'humanas',
        '2020-01-01');
INSERT INTO modules (id, course_id, slug, title, created_at)
VALUES ('strategy', 'strategies', 'leitura', 'Leitura de prova', '2020-01-01');
INSERT INTO lessons
  (id, module_id, slug, source_key, title, kind, content, search_text,
   published_at, created_at)
VALUES (
  '43b9696c-836c-4f3a-938e-7b46ae953800', 'strategy', 'ler-o-comando',
  'ler-o-comando', 'Ler o comando', 'strategy',
  '[{"type":"paragraph","role":"body","text":"Identifique o que a banca pede."}]',
  'Ler o comando', '2020-01-01', '2020-01-01'
);
INSERT INTO course_lessons (course_id, lesson_id)
VALUES ('strategies', '43b9696c-836c-4f3a-938e-7b46ae953800');
INSERT INTO modules (id, course_id, slug, title, position, created_at)
SELECT 'c13ffc27-3cf5-46b6-a675-85935a23a8a1', id, 'relevo', 'Leitura do relevo', 2, '2020-01-01'
FROM courses WHERE slug='territorio';
INSERT INTO lessons
  (id, module_id, slug, source_key, title, kind, content, search_text,
   published_at, created_at, position)
VALUES (
  'd74a78df-3556-48df-a895-21a515894752', 'c13ffc27-3cf5-46b6-a675-85935a23a8a1',
  'curvas-de-nivel', 'territorio--curvas-de-nivel', 'Curvas de nível', 'base',
  '[{"type":"paragraph","role":"body","text":"Uma curva une pontos de mesma altitude."}]',
  'Curvas de nível', '2020-01-01', '2020-01-01', 1
);
INSERT INTO course_lessons (course_id, lesson_id, position)
VALUES ('2eadde8e-35d3-517f-b2f2-3dc4cdfb7e34','d74a78df-3556-48df-a895-21a515894752',1);
INSERT INTO training_items (id, stage_id, position, kind, lesson_id, created_at)
VALUES ('curves', '5c009d42-b0fc-5c53-98e1-e57f4cd23e34', 2, 'lesson',
        'd74a78df-3556-48df-a895-21a515894752', '2020-01-01');
