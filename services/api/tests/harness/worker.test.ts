import { databaseTest as test } from "../../../../tests/inputs/bun";

import { run } from "./runner";

test("Catálogo, filtros e leitura no Worker", () => run("catalog"), 30_000);
test("Controles ASCII no caminho, busca e filtros", () => run("validation"), 30_000);
test("Cofre, concorrência e cursor no Worker", () => run("sync"), 30_000);
test("Administração, pacote e ativos no Worker", () => run("editor"), 30_000);
test(
  "Renovação, troca de senha e validade no commit",
  () => run("credentials"),
  30_000,
);
test("Listagens e facetas após edição administrativa", () => run("listing"), 30_000);
test(
  "Enunciado, alternativas e solução da mesma edição",
  () => run("consistency"),
  30_000,
);
test("Próxima questão em cada prova", () => run("exercise"), 30_000);
test(
  "Créditos entre o material de apoio e o enunciado",
  () => run("bibliography"),
  30_000,
);
test("Lista compacta de instituições", () => run("boards"), 30_000);
test(
  "Busca por banca, edição, número e tema no Worker",
  () => run("discovery"),
  30_000,
);
test("Propostas de redação e arquivo de provas no Worker", () => run("bank"), 30_000);
test(
  "Estudo por aula, ordem e compatibilidade de migrações",
  () => run("reading"),
  30_000,
);
test("Etapas curriculares, complementos e treinos", () => run("disciplines"), 30_000);
test("Estratégias, busca e biblioteca no Worker", () => run("collection"), 30_000);
test("Paginação administrativa e busca de questões", () => run("pages"), 30_000);
test(
  "Identificadores e buscas das coleções administrativas",
  () => run("identifiers"),
  30_000,
);
test("Exportação e restauração em partes no Worker", () => run("backup"), 30_000);
test("Publicação concorrente à exclusão física no R2", () => run("rotations"), 30_000);
test("Retomada e geração durante a restauração no R2", () => run("pending"), 30_000);
test("Revisão transacional de aulas por ZIP", () => run("revision"), 30_000);
test("Redações por ID canônico e slug de origem", () => run("essays"), 30_000);

test("Revisões de exemplos por duas bases editoriais", () => run("references"), 30_000);
test(
  "Aferição por aula, autorização e devolutiva no Worker",
  () => run("mastery"),
  30_000,
);
test(
  "Origens históricas adicionais por aula no Worker",
  () => run("baselines"),
  30_000,
);

test(
  "Instituições criadas no painel e vínculos reais",
  () => run("institutionsAdmin"),
  30_000,
);
test(
  "Catálogo dos pilotos, disponibilidade e aferição independente",
  () => run("pilotCatalog"),
  30_000,
);

test(
  "Cadernos conjuntos preservam vínculos e contagens",
  () => run("commonEditions"),
  30_000,
);

test(
  "Partições Fuvest formam o caderno impresso e conservam os dois links",
  () => run("printedEditions"),
  30_000,
);

test(
  "A UFPR preserva a numeração, a página e o PDF em cada versão verificada",
  () => run("printedFormats"),
  30_000,
);

test(
  "Cadernos linguísticos respeitam lacunas verificadas em ambas as versões",
  () => run("missingSlots"),
  30_000,
);

test(
  "Lote editorial acima do limite real de RPC do D1 informa 413 sem gravação parcial",
  () => run("transactionLimit"),
  30_000,
);

test(
  "As opções de fase e os enunciados refletem a ficha visível",
  () => run("facetPresentation"),
  30_000,
);

test(
  "Estudantes recebem exclusivamente transcrições verificadas",
  () => run("originalSources"),
  30_000,
);
