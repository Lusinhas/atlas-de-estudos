INSERT INTO essay_prompts
  (id, slug, institution_id, year, title, theme, context, metadata, created_at)
VALUES (
  '211523d0-8587-47fc-ab9a-d312d4f69a0b', 'memoria', 'school', 2020,
  'Mapas da memória', 'Memória e território',
  '[
    {"type":"heading","level":3,"text":"Texto I"},
    {"type":"heading","level":3,"text":"O mapa do bairro"},
    {"type":"quote","text":"A praça guarda a memória do bairro."},
    {"type":"source","text":"Caderno de cartografia."},
    {"type":"heading","level":3,"text":"Texto II"},
    {"type":"heading","level":3,"text":"A praça em duas épocas"},
    {"type":"paragraph","role":"body","text":"Os mapas mostram o crescimento da praça."},
    {"type":"figure","asset":{"assetId":"scale","alt":"Mapa da praça"}},
    {"type":"source","text":"Arquivo municipal."},
    {"type":"paragraph","role":"body","text":"Com base no texto, escreva sobre o tema:"},
    {"type":"heading","level":3,"text":"Quem desenha os mapas da memória?"}
  ]',
  '{"transcription":{"status":"verified"}}', '2020-01-01'
);
INSERT INTO essay_models
  (id, slug, prompt_id, institution_id, board, year, title, theme,
   content, comments, created_at)
VALUES (
  'model', 'atlas--afetivo', '211523d0-8587-47fc-ab9a-d312d4f69a0b', 'school',
  'Unesp', 2020,
  'Atlas afetivo', 'Memória e território',
  '[{"type":"paragraph","role":"body","text":"A praça guarda histórias da cidade."}]',
  '["O exemplo sustenta o argumento."]', '2020-01-01'
);
INSERT INTO essay_repertoires
  (id, slug, name, author, idea, uses, created_at)
VALUES (
  'guide', 'leitura-urbana', 'Leitura urbana', 'Observatório de Cartografia',
  'Uma mesma praça pode reunir memórias diferentes.',
  '[{"trecho":"Relacione a circulação à memória coletiva."}]', '2020-01-01'
);
