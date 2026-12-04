INSERT INTO institutions (id, slug, name, short_name, created_at) VALUES
  ('10000000-0000-4000-8000-000000000001', 'enem', 'Exame Nacional do Ensino Médio', 'ENEM', strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  ('10000000-0000-4000-8000-000000000002', 'fuvest', 'Fundação Universitária para o Vestibular', 'FUVEST', strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  ('10000000-0000-4000-8000-000000000003', 'unicamp', 'Universidade Estadual de Campinas', 'UNICAMP', strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  ('10000000-0000-4000-8000-000000000004', 'unesp', 'Universidade Estadual Paulista “Júlio de Mesquita Filho”', 'UNESP', strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  ('10000000-0000-4000-8000-000000000005', 'unifesp', 'Universidade Federal de São Paulo', 'UNIFESP', strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  ('10000000-0000-4000-8000-000000000006', 'famema', 'Faculdade de Medicina de Marília', 'FAMEMA', strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  ('10000000-0000-4000-8000-000000000007', 'famerp', 'Faculdade de Medicina de São José do Rio Preto', 'FAMERP', strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  ('10000000-0000-4000-8000-000000000008', 'santa-casa', 'Faculdade de Ciências Médicas da Santa Casa de São Paulo', 'Santa Casa', strftime('%Y-%m-%dT%H:%M:%fZ','now'))
ON CONFLICT(slug) DO UPDATE SET name = excluded.name
WHERE institutions.name IS NOT excluded.name AND (
  institutions.name = excluded.short_name COLLATE NOCASE OR
  (institutions.slug = 'unesp' AND institutions.name IN (
    'Universidade Estadual Paulista', 'Universidade Estadual Paulista Júlio de Mesquita Filho'
  )) OR
  (institutions.slug = 'santa-casa' AND institutions.name = 'Faculdade de Ciências Médicas da Santa Casa')
);
