# Guia do backend para agentes

Use a árvore para localizar a fronteira que governa a mudança. As rotas públicas e seus limites estão na [especificação](../../SPEC.md). A [arquitetura](../../ARCHITECTURE.md) mostra como o Worker Rust recebe as requisições do frontend e acessa D1 e R2.

## Por onde seguir

| Tarefa | Percurso no código |
| --- | --- |
| Localizar uma rota ou alterar seu envelope | Comece em `src/application/routing.rs`, encontre o roteador da funcionalidade e confira parâmetros e respostas em `src/transport/`. |
| Alterar a leitura pública | Siga a funcionalidade que forma o resultado e depois a visão D1 em `migrations/`. O banco de questões fica em `bank/`, cursos e treinos em `study/`, redação em `writing/` e descoberta em `library/`. |
| Trabalhar no caderno ou nas atividades | Use `notebook/` para revisões e pacotes offline, `practice/` para versões e respostas de aferições e simulados, e `vault/` para credenciais, aparelhos e registros cifrados. |
| Alterar uma gravação editorial | Rastreie a sessão em `account/`, o recurso e sua revisão em `editor/records/`, os campos em `editor/fields/` e o lote D1 em `editor/mutation/`. Para alternativas e resoluções da questão, siga `editor/question/`. |
| Alterar mídia ou transferência do acervo | Use `media/` para a entrega pública, `editor/media/` para o ciclo de vida dos objetos e `archive/` para o manifesto, o planejamento de volumes e a restauração. |
| Conferir uma mudança | Use os testes de domínio para regras puras, os testes de banco para migrações e projeções SQL, e a suíte HTTP para percorrer Worker, transporte, armazenamento e autorização juntos. |

## Árvore de arquivos

<details>
<summary>Configuração e build</summary>

- [Cargo.lock](../../services/backend/Cargo.lock) — Fixa as revisões das dependências Rust para reproduzir a compilação com `--locked`.
- [Cargo.toml](../../services/backend/Cargo.toml) — Define a crate `atlas-api`, os alvos dos testes nativos e as dependências de Axum, Workers, D1 e SQLite de teste.
- [deny.toml](../../services/backend/deny.toml) — Define as regras de licenças, avisos de segurança, origens e versões aceitas no grafo Cargo.
- [rust-toolchain.toml](../../services/backend/rust-toolchain.toml) — Seleciona a toolchain e os componentes usados para compilar em WebAssembly e verificar o Rust.
- [rustfmt.toml](../../services/backend/rustfmt.toml) — Define as regras de formatação do código Rust do serviço.
- [wrangler.jsonc](../../services/backend/wrangler.jsonc) — Configura o Worker do backend, os bindings `DB` e `MEDIA`, o diretório de migrações e os cronogramas de limpeza de mídia e de contadores de login.

</details>

<details>
<summary>Migrações D1</summary>

- `migrations/`
  - [0100_catalog.sql](../../services/backend/migrations/0100_catalog.sql) — Instala as tabelas de instituições, assuntos, mídia, cursos, aulas, provas, questões, redações e treinos.
  - [0101_operations.sql](../../services/backend/migrations/0101_operations.sql) — Cria sessões, limites de login, auditoria, cofres, registros cifrados, revisões editoriais e controle de objetos de mídia.
  - [0102_revisions.sql](../../services/backend/migrations/0102_revisions.sql) — Inicializa as revisões de exportação e mídia e liga alterações do acervo aos gatilhos de atualização.
  - [0103_reading.sql](../../services/backend/migrations/0103_reading.sql) — Cria índices de leitura e visões de projeção para cartões, aulas publicadas, provas, redações e mídias.
  - [0104_membership.sql](../../services/backend/migrations/0104_membership.sql) — Deriva `atlas_membership` com numeração, código e gabarito por ocorrência da questão nos cadernos.
  - [0105_practice.sql](../../services/backend/migrations/0105_practice.sql) — Expõe as primeiras visões de questões para sorteio e de aulas com conjunto offline disponível.
  - [0106_search.sql](../../services/backend/migrations/0106_search.sql) — Popula os índices FTS de aula, questão e redação e cria os gatilhos que os mantêm sincronizados.
  - [0107_handoff.sql](../../services/backend/migrations/0107_handoff.sql) — Retira gatilhos legados de revisão para evitar duplicação ao abrir bancos já usados em instalações anteriores.
  - [0108_grading.sql](../../services/backend/migrations/0108_grading.sql) — Deriva revisões de gabarito e ajusta a seleção para excluir respostas contestadas ou anuladas.
  - [0109_indexes.sql](../../services/backend/migrations/0109_indexes.sql) — Cria índices parciais de publicações verificadas e `atlas_verified_question` para totais e filtros.
  - [0110_editions.sql](../../services/backend/migrations/0110_editions.sql) — Reconcilia cadernos complementares, provas compartilhadas e bancas associadas nas visões de listagem e detalhe.
  - [0111_previews.sql](../../services/backend/migrations/0111_previews.sql) — Gera a prévia de questão com até quatro fragmentos legíveis do enunciado e prioridade para legendas.
  - [0112_indexing.sql](../../services/backend/migrations/0112_indexing.sql) — Restringe a atualização dos índices FTS a alterações nos campos que realmente alimentam a busca.
  - [0113_phases.sql](../../services/backend/migrations/0113_phases.sql) — Unifica o rótulo de fase usado na navegação de questões, preservando os dias do caderno na apresentação.
  - [0114_login_retention.sql](../../services/backend/migrations/0114_login_retention.sql) — Indexa a janela dos contadores efêmeros para podar registros expirados em lotes.
  - [0115_students.sql](../../services/backend/migrations/0115_students.sql) — Cria políticas, contas, sessões e códigos de confirmação. Invalida códigos consumidos e sessões de contas desabilitadas.
  - [0116_mfa.sql](../../services/backend/migrations/0116_mfa.sql) — Persiste fatores confirmados, desafios de uso único, passos TOTP já usados e tentativas por aluno.
  - [0117_roles.sql](../../services/backend/migrations/0117_roles.sql) — Atribui cargos às contas, protege o último administrador elegível e revoga sessões após a troca de cargo.
  - [0118_password_reset.sql](../../services/backend/migrations/0118_password_reset.sql) — Guarda hashes de links temporários e revoga sessões e desafios na troca de senha.
  - [0119_remember_login.sql](../../services/backend/migrations/0119_remember_login.sql) — Guarda a escolha de persistência do cookie durante a segunda etapa.
  - [0120_recovery_factors.sql](../../services/backend/migrations/0120_recovery_factors.sql) — Vincula desafios WebAuthn ao link de redefinição e invalida recuperações abertas quando os fatores da conta mudam.
  - [0121_catalog_reads.sql](../../services/backend/migrations/0121_catalog_reads.sql) — Indexa as leituras de provas, questões e redações e separa as ocorrências adicionais do vínculo principal de cada questão.
  - [0122_usernames.sql](../../services/backend/migrations/0122_usernames.sql) — Acrescenta a identificação opcional de estudante, sua validação e o índice único sem distinção de caixa.

</details>

<details>
<summary>Aplicação, infraestrutura e transporte</summary>

- `src/`
  - [lib.rs](../../services/backend/src/lib.rs) — Expõe aplicação, domínios, infraestrutura e transporte, e registra os testes que usam funções internas da crate.
  - `application/`
    - [events.rs](../../services/backend/src/application/events.rs) — Recebe eventos HTTP, despacha o roteador e executa as limpezas agendadas de mídia e contadores, com registro restrito de falhas.
    - [mod.rs](../../services/backend/src/application/mod.rs) — Conecta os eventos do Worker e disponibiliza o construtor do roteador da aplicação.
    - [routing.rs](../../services/backend/src/application/routing.rs) — Combina roteadores de domínio, estado do Worker, resposta de rota ausente e middleware HTTP.
  - `contracts/`
    - [mod.rs](../../services/backend/src/contracts/mod.rs) — Reúne os contratos públicos permitidos e registra seus esquemas antes de construir a especificação.
    - `generator/` — Criação e conferência do documento na compilação da API.
      - [mod.rs](../../services/backend/src/contracts/generator/mod.rs) — Executa o Utoipa durante o build do Cargo e grava o JSON incorporado ao Worker.
      - [verify.rs](../../services/backend/src/contracts/generator/verify.rs) — Confere as operações permitidas e exige que os esquemas sejam públicos e alcançáveis a partir das rotas.
    - `bank/`
      - [mod.rs](../../services/backend/src/contracts/bank/mod.rs) — Agrega operações e modelos do banco de questões e de provas.
      - [exams.rs](../../services/backend/src/contracts/bank/exams.rs) — Especifica a listagem de provas e a leitura de um caderno com suas questões.
      - [questions.rs](../../services/backend/src/contracts/bank/questions.rs) — Define o cartão e o detalhe público de uma questão.
      - [components.rs](../../services/backend/src/contracts/bank/components.rs) — Descreve filtros, alternativas e partes da resolução.
      - [routes.rs](../../services/backend/src/contracts/bank/routes.rs) — Documenta os filtros, a paginação e a leitura de questões por ocorrência em caderno.
    - `catalog/`
      - [mod.rs](../../services/backend/src/contracts/catalog/mod.rs) — Registra os modelos e operações de descoberta do acervo.
      - [models.rs](../../services/backend/src/contracts/catalog/models.rs) — Define saúde, instituições, assuntos, anos e áreas.
      - [overview.rs](../../services/backend/src/contracts/catalog/overview.rs) — Define o inventário, os totais, a busca e o painel público.
      - [routes.rs](../../services/backend/src/contracts/catalog/routes.rs) — Registra saúde, inventário, instituições, busca e painel com os parâmetros aceitos.
    - `common/`
      - [mod.rs](../../services/backend/src/contracts/common/mod.rs) — Expõe a montagem Utoipa e os auxiliares de campos e operações às famílias de contratos.
      - `document/`
        - [mod.rs](../../services/backend/src/contracts/common/document/mod.rs) — Expõe a montagem do documento e os esquemas de campos reutilizáveis.
        - [contract.rs](../../services/backend/src/contracts/common/document/contract.rs) — Constrói info, componentes, segurança por cookie e itens da especificação usando os modelos do Utoipa.
        - [fields.rs](../../services/backend/src/contracts/common/document/fields.rs) — Cria referências locais, arrays tipados e objetos com campos obrigatórios.
        - [operation.rs](../../services/backend/src/contracts/common/document/operation.rs) — Acrescenta parâmetros de caminho, segurança e respostas HTTP comuns à operação publicada.
      - `operations/`
        - [mod.rs](../../services/backend/src/contracts/common/operations/mod.rs) — Expõe os formatos compartilhados de requisição e parâmetros.
        - [parameters.rs](../../services/backend/src/contracts/common/operations/parameters.rs) — Define consulta, filtros e paginação da coleção.
        - [requests.rs](../../services/backend/src/contracts/common/operations/requests.rs) — Compõe as operações de leitura e envio de JSON e suas respostas.
    - `media/`
      - [mod.rs](../../services/backend/src/contracts/media/mod.rs) — Conecta a documentação da mídia e da própria referência OpenAPI ao documento público.
      - [routes.rs](../../services/backend/src/contracts/media/routes.rs) — Descreve a chave com barras, os intervalos, as requisições condicionais e a variante HEAD sem corpo.
    - `practice/`
      - [assessment.rs](../../services/backend/src/contracts/practice/assessment.rs) — Detalha versão e escolhas da aferição, questões vinculadas e a devolutiva da correção.
      - [mod.rs](../../services/backend/src/contracts/practice/mod.rs) — Combina contratos públicos de simulado, aferição e leitura offline e revisões.
      - [notebook.rs](../../services/backend/src/contracts/practice/notebook.rs) — Registra revisão e leitura offline e descreve os pacotes e as aulas de treino surpresa.
      - [routes.rs](../../services/backend/src/contracts/practice/routes.rs) — Expõe os métodos de sorteio, leitura e correção com limites de corpo e quantidade.
      - [simulation.rs](../../services/backend/src/contracts/practice/simulation.rs) — Define itens sorteados, respostas com revisão e resultados de tentativa do simulado.
    - `reading/`
      - [mod.rs](../../services/backend/src/contracts/reading/mod.rs) — Reúne a especificação de cursos, aulas, suplementos e trilhas públicas.
      - `publication/`
        - [mod.rs](../../services/backend/src/contracts/reading/publication/mod.rs) — Agrega as rotas e os esquemas de leitura e treinamento.
        - [documents.rs](../../services/backend/src/contracts/reading/publication/documents.rs) — Define os blocos de conteúdo e as referências de mídia.
        - [models.rs](../../services/backend/src/contracts/reading/publication/models.rs) — Define aula, curso, etapa e vizinhos da leitura.
        - [routes.rs](../../services/backend/src/contracts/reading/publication/routes.rs) — Documenta catálogos de aulas e estratégias, endereços de leitura, cursos, trilhas e treino surpresa.
        - [training.rs](../../services/backend/src/contracts/reading/publication/training.rs) — Descreve os totais de uma trilha, suas etapas e as referências a aulas, questões e redações.
      - `supplement/`
        - [mod.rs](../../services/backend/src/contracts/reading/supplement/mod.rs) — Agrega os esquemas dos recursos complementares da aula.
        - [examples.rs](../../services/backend/src/contracts/reading/supplement/examples.rs) — Descreve os exemplos, o plano da unidade e os modelos de frações.
        - [guides.rs](../../services/backend/src/contracts/reading/supplement/guides.rs) — Define os guias, as fórmulas e as explicações de conceitos.
        - [summary.rs](../../services/backend/src/contracts/reading/supplement/summary.rs) — Compõe o documento que reúne os suplementos de uma aula.
    - `types/`
      - [mod.rs](../../services/backend/src/contracts/types/mod.rs) — Registra os esquemas públicos do envelope de erro e do próprio documento OpenAPI.
      - [records.rs](../../services/backend/src/contracts/types/records.rs) — Reúne esquemas reutilizáveis de campos, paginação e referências opcionais.
    - `writing/`
      - [mod.rs](../../services/backend/src/contracts/writing/mod.rs) — Liga rotas e modelos públicos do catálogo de redação.
      - [models.rs](../../services/backend/src/contracts/writing/models.rs) — Define propostas, modelos, repertórios, textos de apoio e totais da biblioteca.
      - [routes.rs](../../services/backend/src/contracts/writing/routes.rs) — Documenta filtros de redação, leitura de cada coleção e a consulta da biblioteca.
  - `platform/`
    - [mod.rs](../../services/backend/src/platform/mod.rs) — Expõe persistência e liga os módulos de criptografia, monitoramento e compatibilidade HTTP.
    - `crypto/`
      - [entropy.rs](../../services/backend/src/platform/crypto/entropy.rs) — Obtém aleatoriedade do runtime apropriado e gera identificadores e tokens opacos.
      - [mod.rs](../../services/backend/src/platform/crypto/mod.rs) — Disponibiliza geração de valores aleatórios, SHA-256 e comparação em tempo constante para autenticação.
    - `monitoring/`
      - [incident.rs](../../services/backend/src/platform/monitoring/incident.rs) — Formata eventos de falha e manutenção com campos permitidos e exige ativação explícita da emissão.
      - [mod.rs](../../services/backend/src/platform/monitoring/mod.rs) — Define o identificador de requisição controlado pelo servidor e apresenta os eventos permitidos.
    - `store/`
      - [commands.rs](../../services/backend/src/platform/store/commands.rs) — Executa comandos e lotes parametrizados com guardas transacionais, usados em gravações e autenticação.
      - [database.rs](../../services/backend/src/platform/store/database.rs) — Executa leituras, lotes de leitura e paginação por meio do binding D1.
      - [filters.rs](../../services/backend/src/platform/store/filters.rs) — Acumula predicados e valores vinculados para montar filtros de buscas e listagens.
      - [mod.rs](../../services/backend/src/platform/store/mod.rs) — Apresenta as abstrações D1 de consulta, comandos, filtros e projeção ao código de domínio.
      - [records.rs](../../services/backend/src/platform/store/records.rs) — Decodifica projeções SQL, restaura valores JSON e omite colunas marcadas como internas.
  - `transport/`
    - [mod.rs](../../services/backend/src/transport/mod.rs) — Define o ponto de acesso aos utilitários comuns de requisição, parâmetros e resposta HTTP.
    - `documentation/`
      - [mod.rs](../../services/backend/src/transport/documentation/mod.rs) — Exporta a rota da referência compilada para o roteador da aplicação.
      - [route.rs](../../services/backend/src/transport/documentation/route.rs) — Entrega o JSON OpenAPI incorporado no Worker sem gerar ou buscar o documento a cada requisição.
    - `request/`
      - [body.rs](../../services/backend/src/transport/request/body.rs) — Lê campos, cabeçalhos, identificadores, JSON e multipart com validação e limites de tamanho.
      - [mod.rs](../../services/backend/src/transport/request/mod.rs) — Expõe os validadores de requisição e separa o tratamento de corpo dos parâmetros de consulta.
      - [params.rs](../../services/backend/src/transport/request/params.rs) — Interpreta filtros repetidos e listas, valida inteiros e aplica a paginação pública.
    - `response/`
      - [envelope.rs](../../services/backend/src/transport/response/envelope.rs) — Padroniza respostas de falha, identifica a requisição e aplica cabeçalhos de cache e tipo de conteúdo.
      - [error.rs](../../services/backend/src/transport/response/error.rs) — Converte falhas de leitura, material ausente ou em conferência em respostas HTTP públicas.
      - [mod.rs](../../services/backend/src/transport/response/mod.rs) — Disponibiliza o middleware, o envelope comum e os tipos de erro para rotas de leitura e gravação.
      - [status.rs](../../services/backend/src/transport/response/status.rs) — Define falhas de sessão, entrada, conflito e tamanho e monta respostas JSON das mutações.

</details>

<details>
<summary>Domínios da API</summary>

- `src/`
  - `features/`
    - [mod.rs](../../services/backend/src/features/mod.rs) — Registra os domínios do backend e expõe o roteador comum para os consumidores da crate.
    - `account/`
      - [mod.rs](../../services/backend/src/features/account/mod.rs) — Registra login, sessão atual, saída e troca de senha, e revoga a sessão na saída protegida.
      - `access/`
        - [identity.rs](../../services/backend/src/features/account/access/identity.rs) — Representa a identidade editorial, monta o resumo de sessão e prepara auditoria condicionada a sessão ainda ativa.
        - [mod.rs](../../services/backend/src/features/account/access/mod.rs) — Valida os cookies de sessão e, em mutações, exige origem válida e o token CSRF vinculado à sessão.
        - [origin.rs](../../services/backend/src/features/account/access/origin.rs) — Compara a origem HTTP com `WEB_ORIGIN` ou com a origem do endereço recebido na operação.
      - `password/`
        - [hash.rs](../../services/backend/src/features/account/password/hash.rs) — Confere credenciais existentes com Argon2 e cria hashes com salt aleatório para novas senhas aprovadas.
        - [mod.rs](../../services/backend/src/features/account/password/mod.rs) — Expõe a verificação de credenciais e o tipo para estabelecer uma nova senha.
        - [policy.rs](../../services/backend/src/features/account/password/policy.rs) — Valida localmente comprimento, valores previsíveis e coincidência com a identificação ao estabelecer senhas.
      - `signin/`
        - [limits.rs](../../services/backend/src/features/account/signin/limits.rs) — Calcula identificadores por janela, reaproveita tentativas ativas do contador anterior e poda contadores expirados.
        - [login.rs](../../services/backend/src/features/account/signin/login.rs) — Aplica o limite de tentativas, verifica o hash da conta e coordena login e troca de senha.
        - [mod.rs](../../services/backend/src/features/account/signin/mod.rs) — Declara os módulos de credenciais, login e emissão de cookies usados pelas rotas de conta.
        - [session.rs](../../services/backend/src/features/account/signin/session.rs) — Emite sessões com expiração e cookies. Na troca de senha, revalida a sessão, registra a ação e revoga as sessões anteriores no mesmo lote.
    - `archive/`
      - [mod.rs](../../services/backend/src/features/archive/mod.rs) — Registra exportação por plano e volume e importação do acervo na área editorial.
      - `catalog/`
        - [mod.rs](../../services/backend/src/features/archive/catalog/mod.rs) — Expõe seletores da lista de tabelas transferíveis e carrega a projeção usada em cada seção.
        - [projection.rs](../../services/backend/src/features/archive/catalog/projection.rs) — Especifica a ordenação e a serialização das linhas transferíveis, incluindo alternativas e resoluções de questões.
        - [schema.rs](../../services/backend/src/features/archive/catalog/schema.rs) — Enumera nominalmente tabelas, chaves e colunas aceitas nos arquivos de transferência do acervo.
      - `format/`
        - [mod.rs](../../services/backend/src/features/archive/format/mod.rs) — Apresenta o contrato comum de tabelas, manifestos, volumes e rotinas TAR.GZ ao módulo de armazenamento.
        - [package.rs](../../services/backend/src/features/archive/format/package.rs) — Monta o TAR.GZ com manifesto, registros e mídia, contabilizando cabeçalhos e preenchimento de cada entrada.
        - [part.rs](../../services/backend/src/features/archive/format/part.rs) — Calcula as divisões por quantidade e tamanho e descreve cada volume para download.
        - [receipt.rs](../../services/backend/src/features/archive/format/receipt.rs) — Define o manifesto, a versão, os arquivos de conteúdo e a identificação do volume no pacote.
        - [unpack.rs](../../services/backend/src/features/archive/format/unpack.rs) — Descompacta arquivos sob limites de tamanho e entradas e valida caminhos e duplicatas antes de ler o manifesto.
      - `restore/`
        - [children.rs](../../services/backend/src/features/archive/restore/children.rs) — Restaura alternativas e resolução pertencentes a uma questão importada.
        - [mod.rs](../../services/backend/src/features/archive/restore/mod.rs) — Reúne a normalização de linhas, as mutações e a restauração de filhos para o importador.
        - [mutation.rs](../../services/backend/src/features/archive/restore/mutation.rs) — Gera as inserções condicionais ou atualizações das tabelas permitidas no volume de importação.
        - [normalize.rs](../../services/backend/src/features/archive/restore/normalize.rs) — Converte chaves importadas para o esquema persistido e aplica valores históricos compatíveis e IDs estáveis.
      - `store/`
        - [download.rs](../../services/backend/src/features/archive/store/download.rs) — Valida revisão e faixa do volume, lê linhas e objetos R2 correspondentes e entrega o TAR.GZ para download.
        - [import.rs](../../services/backend/src/features/archive/store/import.rs) — Valida sessão e arquivo enviado, interpreta as seções do manifesto e registra a restauração em lote com auditoria.
        - [media.rs](../../services/backend/src/features/archive/store/media.rs) — Escreve mídia importada em local provisório e condiciona a publicação ao journal e à revisão do objeto anterior.
        - [mod.rs](../../services/backend/src/features/archive/store/mod.rs) — Conecta as operações de transferência e confere a revisão comum ao plano e ao download.
        - [plan.rs](../../services/backend/src/features/archive/store/plan.rs) — Percorre as seções escolhidas, ordena os volumes e soma os registros de cada seção.
    - `bank/`
      - [mod.rs](../../services/backend/src/features/bank/mod.rs) — Registra as rotas públicas de listagem e detalhe de questões e provas.
      - `listing/`
        - [cards.rs](../../services/backend/src/features/bank/listing/cards.rs) — Filtra questões verificadas, conta os resultados e seleciona a página antes de montar os cartões.
        - [exams.rs](../../services/backend/src/features/bank/listing/exams.rs) — Lista provas e lê a edição e os membros do caderno no mesmo lote, aplicando os números e códigos da edição.
        - [facets.rs](../../services/backend/src/features/bank/listing/facets.rs) — Agrupa as questões verificadas antes de consultar bancas, assuntos e fases para montar os filtros do banco.
        - [mod.rs](../../services/backend/src/features/bank/listing/mod.rs) — Reúne cartões, provas, filtros agregados e busca sob a interface de listagem do banco.
        - [search.rs](../../services/backend/src/features/bank/listing/search.rs) — Reconhece bancas e anos na busca de provas e vincula os filtros ao inventário de edições.
      - `metadata/`
        - [mod.rs](../../services/backend/src/features/bank/metadata/mod.rs) — Disponibiliza ao banco os dois contratos de projeção pública de metadados.
        - [projection.rs](../../services/backend/src/features/bank/metadata/projection.rs) — Limita os metadados públicos a dicas, avisos e chaves de gabarito, fonte da resolução e contagem original da prova.
      - `reading/`
        - [content.rs](../../services/backend/src/features/bank/reading/content.rs) — Monta o detalhe publicado no caderno selecionado com enunciado, variantes, alternativas, resolução, mídias e sucessor.
        - [mod.rs](../../services/backend/src/features/bank/reading/mod.rs) — Separa o carregamento de conteúdo de questão dos pontos de entrada HTTP do leitor.
        - [questions.rs](../../services/backend/src/features/bank/reading/questions.rs) — Interpreta parâmetros de lista e detalhe, inclusive o caderno, e oferece o leitor de questões elegíveis à correção.
    - `editor/`
      - [mod.rs](../../services/backend/src/features/editor/mod.rs) — Combina rotas de registros e envio editorial de mídia, mantendo campos e mutações no domínio.
      - `fields/`
        - [catalog.rs](../../services/backend/src/features/editor/fields/catalog.rs) — Define recursos editoriais aceitos, campos de escrita obrigatórios e coluna pesquisável de cada seção.
        - [encoding.rs](../../services/backend/src/features/editor/fields/encoding.rs) — Converte chaves persistidas para JSON do editor, restaura documentos e extrai texto para indexação.
        - [mod.rs](../../services/backend/src/features/editor/fields/mod.rs) — Expõe seleção de seção, conversão de campos, validação e guardas de vínculo para leituras e gravações.
        - [relation.rs](../../services/backend/src/features/editor/fields/relation.rs) — Verifica vínculos de dados em gravações e bloqueia exclusões que deixariam referências quebradas.
        - [validate.rs](../../services/backend/src/features/editor/fields/validate.rs) — Valida o corpo editorial por seção, exigindo tipos e campos essenciais antes de montar a operação.
      - `media/`
        - [cleanup.rs](../../services/backend/src/features/editor/media/cleanup.rs) — Identifica estágios vencidos, verifica referências ao objeto e remove do R2 apenas localizações abandonadas.
        - [journal.rs](../../services/backend/src/features/editor/media/journal.rs) — Reserva chaves físicas provisórias e marca ativos retirados para a coleta posterior.
        - [mod.rs](../../services/backend/src/features/editor/media/mod.rs) — Reúne envio, reserva, retirada e limpeza de mídia e compartilha a validação de chave com a importação.
        - [source.rs](../../services/backend/src/features/editor/media/source.rs) — Valida chaves públicas de mídia e identifica formatos de imagem pelos bytes enviados.
        - [upload.rs](../../services/backend/src/features/editor/media/upload.rs) — Recebe imagem com sessão e CSRF, escreve bytes no R2 e publica o registro no D1 com auditoria.
      - `mutation/`
        - [mod.rs](../../services/backend/src/features/editor/mutation/mod.rs) — Expõe as operações de criação, edição e remoção de registros.
        - [remove.rs](../../services/backend/src/features/editor/mutation/remove.rs) — Confere revisão e integridade referencial antes de excluir a linha, seus filhos e a revisão editorial.
        - [save.rs](../../services/backend/src/features/editor/mutation/save.rs) — Coordena criação e atualização protegidas, validação de campos e recibo de auditoria.
        - [statements.rs](../../services/backend/src/features/editor/mutation/statements.rs) — Constrói instruções parametrizadas de inserção ou atualização com os campos permitidos.
      - `question/`
        - [mod.rs](../../services/backend/src/features/editor/question/mod.rs) — Valida as alterações da questão e acrescenta as gravações ao lote editorial.
        - [choices.rs](../../services/backend/src/features/editor/question/choices.rs) — Identifica edições nas alternativas e valida quantidade, letras distintas e conteúdo.
        - [solution.rs](../../services/backend/src/features/editor/question/solution.rs) — Compara os dois formatos da resolução com o registro anterior e rejeita edições incompatíveis.
        - [persist.rs](../../services/backend/src/features/editor/question/persist.rs) — Monta as substituições de alternativas e resolução com os vínculos de mídia e o indicador de resolução.
      - `records/`
        - [mod.rs](../../services/backend/src/features/editor/records/mod.rs) — Registra os métodos permitidos por recurso editorial e a rota de revisão de dicas.
        - [history.rs](../../services/backend/src/features/editor/records/history.rs) — Pagina o histórico de alterações para usuários com permissão administrativa.
        - [listing.rs](../../services/backend/src/features/editor/records/listing.rs) — Pagina os registros editoriais e associa as informações de curso, unidade, instituição e prova aos itens da página.
        - [read.rs](../../services/backend/src/features/editor/records/read.rs) — Consulta os detalhes de edição com vínculos, revisão e material de apoio.
        - [review.rs](../../services/backend/src/features/editor/records/review.rs) — Calcula e confere revisão editorial, trata a transcrição e aplica alterações de dicas com controle de concorrência.
    - `enrollment/`
      - [mod.rs](../../services/backend/src/features/enrollment/mod.rs) — Combina cadastro e confirmação de estudantes com os controles editoriais de acesso.
      - `admin/`
        - [accounts.rs](../../services/backend/src/features/enrollment/admin/accounts.rs) — Cadastra e altera a disponibilidade de contas com sessão editorial e auditoria.
        - [mod.rs](../../services/backend/src/features/enrollment/admin/mod.rs) — Registra rotas de política e gestão de contas.
        - [policies.rs](../../services/backend/src/features/enrollment/admin/policies.rs) — Expõe as preferências salvas e bloqueia alterações das opções definidas pelo ambiente. Exige um administrador elegível para restringir o acervo e valida o transporte antes de ativar a confirmação.
        - [read.rs](../../services/backend/src/features/enrollment/admin/read.rs) — Lista contas e projeta os campos administrativos sem credenciais.
        - [roles.rs](../../services/backend/src/features/enrollment/admin/roles.rs) — Valida cargos e alterações parciais nas contas geridas pelo administrador.
      - `delivery/`
        - [email.rs](../../services/backend/src/features/enrollment/delivery/email.rs) — Valida remetente e domínio e envia links de confirmação e recuperação pelo binding de e-mail do Worker.
        - [mod.rs](../../services/backend/src/features/enrollment/delivery/mod.rs) — Bloqueia a criação se a política exigir confirmação e faltar configuração. Falhas de entrega preservam a conta pendente para reenvio.
        - [settings.rs](../../services/backend/src/features/enrollment/delivery/settings.rs) — Confere o endereço do remetente e a origem HTTPS usada pelos links de confirmação e recuperação.
        - [token.rs](../../services/backend/src/features/enrollment/delivery/token.rs) — Emite códigos aleatórios, conserva apenas o hash e confere permissões antes de preparar o envio.
      - `public/`
        - [accounts.rs](../../services/backend/src/features/enrollment/public/accounts.rs) — Confere origem, limites e política de cadastro, incluindo a abertura pelo ambiente, antes de aceitar a solicitação sem expor contas existentes.
        - [mod.rs](../../services/backend/src/features/enrollment/public/mod.rs) — Registra cadastro, confirmação e reenvio.
        - [verification.rs](../../services/backend/src/features/enrollment/public/verification.rs) — Limita tentativas, aceita reenvio sem revelar a existência da conta e confirma códigos válidos.
      - `recovery/`
        - [mod.rs](../../services/backend/src/features/enrollment/recovery/mod.rs) — Registra a solicitação, a descoberta do fator obrigatório e a conclusão da redefinição.
        - [options.rs](../../services/backend/src/features/enrollment/recovery/options.rs) — Informa o método de verificação para um link válido e emite opções WebAuthn quando a conta só usa passkey.
        - [request.rs](../../services/backend/src/features/enrollment/recovery/request.rs) — Solicita envio em segundo plano, limita tentativas e preserva a privacidade do cadastro.
        - [reset.rs](../../services/backend/src/features/enrollment/recovery/reset.rs) — Grava a senha e a prova do fator no mesmo lote D1 e depende do link ativo até a conclusão.
        - [state.rs](../../services/backend/src/features/enrollment/recovery/state.rs) — Resolve a conta pelo hash do link, prioriza TOTP e retesta o estado da conta e dos fatores antes da troca.
    - `factors/`
      - [mod.rs](../../services/backend/src/features/factors/mod.rs) — Agrupa a configuração e a segunda etapa de login e expõe os métodos ativos ao serviço de sessões.
      - `ceremony/`
        - [mod.rs](../../services/backend/src/features/factors/ceremony/mod.rs) — Constrói o verificador Rust com a origem esperada e verificação de usuário obrigatória.
        - [assertion.rs](../../services/backend/src/features/factors/ceremony/assertion.rs) — Valida a assinatura e atualiza o contador e o estado de backup de credenciais atuais ou antigas.
        - [options.rs](../../services/backend/src/features/factors/ceremony/options.rs) — Gera os desafios e as opções de cadastro, confirmação, login e recuperação.
        - [registration.rs](../../services/backend/src/features/factors/ceremony/registration.rs) — Valida a atestação e extrai a chave pública COSE e o identificador da credencial.
        - [response.rs](../../services/backend/src/features/factors/ceremony/response.rs) — Lê o envelope WebAuthn do navegador e converte os campos base64url.
      - `http/`
        - [mod.rs](../../services/backend/src/features/factors/http/mod.rs) — Registra as rotas de configuração e verificação de fatores e protege a remoção com reautenticação.
        - [enrollment.rs](../../services/backend/src/features/factors/http/enrollment.rs) — Exige senha e, quando já há um fator ativo, uma verificação recente antes de cadastrar outro.
        - [login.rs](../../services/backend/src/features/factors/http/login.rs) — Aceita a verificação de uma sessão pendente por TOTP ou passkey e solicita a promoção da sessão.
        - [origin.rs](../../services/backend/src/features/factors/http/origin.rs) — Valida a origem explícita, delimita a exceção de loopback local e deriva o identificador WebAuthn.
      - `passkey/`
        - [mod.rs](../../services/backend/src/features/factors/passkey/mod.rs) — Seleciona as credenciais de um aluno para as cerimônias de cadastro e login.
        - [enrollment.rs](../../services/backend/src/features/factors/passkey/enrollment.rs) — Confere a criação da passkey e grava a credencial somente depois de validar uma asserção assinada de posse.
        - [login.rs](../../services/backend/src/features/factors/passkey/login.rs) — Verifica um desafio de login e atualiza o contador da credencial com controle de concorrência.
      - `recovery/`
        - [mod.rs](../../services/backend/src/features/factors/recovery/mod.rs) — Expõe os preparos e provas de recuperação sem criar uma sessão de login.
        - [challenge.rs](../../services/backend/src/features/factors/recovery/challenge.rs) — Vincula as opções WebAuthn à origem, ao estudante e ao link ativo e limita a validade do desafio.
        - [passkey.rs](../../services/backend/src/features/factors/recovery/passkey.rs) — Verifica a asserção ligada ao desafio de recuperação e prepara a conferência e atualização do contador no lote da troca.
        - [totp.rs](../../services/backend/src/features/factors/recovery/totp.rs) — Valida o código antes de preparar o consumo do passo TOTP que a recuperação compartilha com o login.
      - `store/`
        - [mod.rs](../../services/backend/src/features/factors/store/mod.rs) — Agrupa as transações de desafios, tentativas e registros de fatores.
        - [attempts.rs](../../services/backend/src/features/factors/store/attempts.rs) — Limita as tentativas por aluno em uma janela fixa, inclusive quando há várias sessões.
        - [challenge.rs](../../services/backend/src/features/factors/store/challenge.rs) — Vincula desafios à sessão, ao aluno, à origem e à finalidade e os consome de forma atômica.
        - [management.rs](../../services/backend/src/features/factors/store/management.rs) — Lista os fatores e revisa inscrições e remoções no mesmo lote que revoga outras sessões.
        - [tests.rs](../../services/backend/src/features/factors/store/tests.rs) — Exercita a expiração, o vínculo dos desafios, a proteção contra repetição e o limite de tentativas em SQLite.
      - `totp/`
        - [mod.rs](../../services/backend/src/features/factors/totp/mod.rs) — Configura a inscrição, confere a confirmação e vincula o segredo TOTP ao aluno.
        - [code.rs](../../services/backend/src/features/factors/totp/code.rs) — Monta os dados para o autenticador e confere códigos RFC 6238 com tolerância de um intervalo.
        - [login.rs](../../services/backend/src/features/factors/totp/login.rs) — Confirma o código de login e grava atomicamente o passo TOTP para impedir repetição.
        - [secret.rs](../../services/backend/src/features/factors/totp/secret.rs) — Cifra os segredos TOTP com AES-GCM e os vincula à conta antes de persistir.
    - `library/`
      - [catalog.rs](../../services/backend/src/features/library/catalog.rs) — Agrupa as questões por banca, ano, área ou assunto, com contagens intermediárias por prova ou assunto.
      - [discovery.rs](../../services/backend/src/features/library/discovery.rs) — Atende busca multirrecurso e consulta de dados para o painel público.
      - [health.rs](../../services/backend/src/features/library/health.rs) — Verifica a configuração básica do D1 e consulta metadados do R2. Marca a dependência indisponível para os logs opcionais.
      - [mod.rs](../../services/backend/src/features/library/mod.rs) — Registra saúde, descoberta, busca, totais do catálogo e instituições.
    - `media/`
      - [assets.rs](../../services/backend/src/features/media/assets.rs) — Agrupa mídias citadas pelos documentos e devolve uma projeção pública sem caminhos físicos ou de importação.
      - [condition.rs](../../services/backend/src/features/media/condition.rs) — Interpreta validadores de cache e decide quando uma requisição deve devolver o objeto ou uma resposta condicional.
      - [mod.rs](../../services/backend/src/features/media/mod.rs) — Registra leitura pública por chave e apresenta o coletor de mídia referenciada aos outros domínios.
      - [range.rs](../../services/backend/src/features/media/range.rs) — Converte um intervalo HTTP simples em posições limitadas pelo tamanho real do objeto.
      - [serve.rs](../../services/backend/src/features/media/serve.rs) — Consulta a chave no D1, serve o objeto R2 em fluxo e responde a HEAD, ETag e intervalos.
    - `notebook/`
      - [mod.rs](../../services/backend/src/features/notebook/mod.rs) — Registra as rotas públicas de revisões e pacotes de leitura offline para o caderno.
      - [packages.rs](../../services/backend/src/features/notebook/packages.rs) — Lista as aulas disponíveis offline e reúne material de leitura e exercícios publicados em um pacote.
      - [reviews.rs](../../services/backend/src/features/notebook/reviews.rs) — Seleciona questões elegíveis para revisão e aplica a busca pontual quando o caderno solicita uma questão.
    - `practice/`
      - [mod.rs](../../services/backend/src/features/practice/mod.rs) — Monta as rotas de aferição e simulado e fixa limites de corpo para as correções.
      - `assessments/`
        - [answers.rs](../../services/backend/src/features/practice/assessments/answers.rs) — Confere a versão da atividade, IDs enviados e alternativas válidas para calcular o resultado.
        - [form.rs](../../services/backend/src/features/practice/assessments/form.rs) — Monta a aferição do estudo publicado e resolve itens manuais ou vinculados a questões verificadas.
        - [grading.rs](../../services/backend/src/features/practice/assessments/grading.rs) — Corrige itens na ordem enviada e calcula o resultado e a devolutiva permitida da aferição.
        - [mod.rs](../../services/backend/src/features/practice/assessments/mod.rs) — Apresenta leitura e correção de aferição e define a resposta para uma versão desatualizada.
      - `simulations/`
        - [attempts.rs](../../services/backend/src/features/practice/simulations/attempts.rs) — Valida o lote de respostas e consulta os gabaritos do simulado.
        - [scoring.rs](../../services/backend/src/features/practice/simulations/scoring.rs) — Indexa os gabaritos por questão e revisão e contabiliza os resultados na ordem das respostas.
        - [items.rs](../../services/backend/src/features/practice/simulations/items.rs) — Sorteia questões elegíveis conforme quantidade e filtros e entrega o item com a revisão de correção.
        - [mod.rs](../../services/backend/src/features/practice/simulations/mod.rs) — Expõe sorteio, leitura individual e correção de simulados aos roteadores e testes.
    - `study/`
      - [mod.rs](../../services/backend/src/features/study/mod.rs) — Registra biblioteca de aulas e estratégias, detalhes de curso, treinos e treino surpresa.
      - `reading/`
        - [cards.rs](../../services/backend/src/features/study/reading/cards.rs) — Filtra cartões e facetas de aulas publicadas e calcula a sequência própria das estratégias.
        - [courses.rs](../../services/backend/src/features/study/reading/courses.rs) — Consulta aulas dos módulos e vínculos editoriais e calcula vizinhos da etapa ou dos complementos.
        - [lessons.rs](../../services/backend/src/features/study/reading/lessons.rs) — Resolve aula por endereço ou ID e junta suplemento público, navegação de curso e mídias.
        - [mod.rs](../../services/backend/src/features/study/reading/mod.rs) — Expõe seleção de aulas, montagem de curso e agrupamento de etapas, com o contrato de vizinhos da leitura.
        - [stages.rs](../../services/backend/src/features/study/reading/stages.rs) — Distribui cartões pelas etapas conforme a ordem curricular, preservando a ordem e as aulas complementares.
      - `training/`
        - [mod.rs](../../services/backend/src/features/study/training/mod.rs) — Liga listagem e detalhe de trilhas ao algoritmo que monta as atividades de cada etapa.
        - [schedule.rs](../../services/backend/src/features/study/training/schedule.rs) — Combina aulas-base da etapa com atividades persistidas e fornece a ordem de apresentação.
        - [tracks.rs](../../services/backend/src/features/study/training/tracks.rs) — Consulta trilhas e etapas, calcula atividades e seleciona itens publicados para o treino surpresa.
    - `vault/`
      - [mod.rs](../../services/backend/src/features/vault/mod.rs) — Combina as rotas de conta e aparelhos do cofre com o transporte de registros cifrados.
      - `device/`
        - [account.rs](../../services/backend/src/features/vault/device/account.rs) — Cria o cofre e aparelho inicial, consulta seu estado e apaga os registros na exclusão remota.
        - [credential.rs](../../services/backend/src/features/vault/device/credential.rs) — Verifica o hash do Bearer para o cofre informado e distingue cofres excluídos.
        - [mod.rs](../../services/backend/src/features/vault/device/mod.rs) — Registra criação, autenticação e exclusão de cofres e gestão de aparelhos, expondo verificações ao sincronizador.
        - [registry.rs](../../services/backend/src/features/vault/device/registry.rs) — Cadastra e remove vínculos de aparelho, e valida o vínculo exigido no envio.
      - `sync/`
        - [mod.rs](../../services/backend/src/features/vault/sync/mod.rs) — Registra os pontos de entrada push e pull dos registros cifrados.
        - [pull.rs](../../services/backend/src/features/vault/sync/pull.rs) — Lê registros do cofre em ordem estável com cursor, limite de página e orçamento de bytes.
        - [push.rs](../../services/backend/src/features/vault/sync/push.rs) — Valida o lote do aparelho, persiste em grupos e classifica recibos em aplicados, inalterados ou conflitos.
        - [record.rs](../../services/backend/src/features/vault/sync/record.rs) — Valida identificadores, IV, cifra, versão e datas e compara o conteúdo de uma repetição.
        - [write.rs](../../services/backend/src/features/vault/sync/write.rs) — Prepara as operações parametrizadas que gravam ou leem a versão concorrente sem cruzar os limites do cofre.
    - `writing/`
      - [collection.rs](../../services/backend/src/features/writing/collection.rs) — Mapeia cada coleção de redação a sua projeção e aos filtros de catálogo suportados.
      - [mod.rs](../../services/backend/src/features/writing/mod.rs) — Registra propostas, modelos, repertórios e o resumo público da biblioteca de redações.
      - [works.rs](../../services/backend/src/features/writing/works.rs) — Monta listas e detalhes das coleções e lê totais e itens recentes da oficina em um lote. Só entrega o contexto de propostas verificadas.

</details>

<details>
<summary>Testes</summary>

- `tests/`
  - `account/`
    - [rotation.rs](../../services/backend/tests/account/rotation.rs) — Confere que apenas a sessão ativa da conta habilitada autoriza a troca de senha no momento da gravação.
  - `passkey/`
    - [legacy.rs](../../services/backend/tests/passkey/legacy.rs) — Verifica o formato histórico da credencial, a assinatura, o contador e o vínculo com a conta.
    - [credential.rs](../../services/backend/tests/passkey/credential.rs) — Gera uma chave de teste efêmera e assina um desafio novo para cada execução.
  - `assessment/`
    - [grading.rs](../../services/backend/tests/assessment/grading.rs) — Confere ordenação das respostas, versão, IDs únicos e alternativas válidas na correção da aferição.
  - `catalog/`
    - [boundaries.rs](../../services/backend/tests/catalog/boundaries.rs) — Verifica limites da paginação, filtros combinados de questões e redações e intervalos de mídia.
    - [mod.rs](../../services/backend/tests/catalog/mod.rs) — É o alvo Cargo que reúne testes de fronteiras, navegação, etapas e pontuação.
    - [navigation.rs](../../services/backend/tests/catalog/navigation.rs) — Confere vizinhos de leitura entre etapas e a sequência separada de aulas complementares.
    - [scoring.rs](../../services/backend/tests/catalog/scoring.rs) — Testa respostas em ordem, revisões desatualizadas e decodificação das projeções públicas.
    - [stages.rs](../../services/backend/tests/catalog/stages.rs) — Verifica que o agrupamento curricular conserva ordem editorial e aulas sem etapa atribuída.
  - `database/`
    - [mod.rs](../../services/backend/tests/database/mod.rs) — É o alvo de integração SQLite em memória para contratos do catálogo, revisões e atualizações.
    - `enrollment/`
      - [mod.rs](../../services/backend/tests/database/enrollment/mod.rs) — Registra os testes de persistência das contas.
      - [records.rs](../../services/backend/tests/database/enrollment/records.rs) — Confere o consumo de códigos e a revogação de sessões ao desabilitar uma conta.
      - [recovery.rs](../../services/backend/tests/database/enrollment/recovery.rs) — Confere a invalidação seletiva de links e desafios quando a conta adiciona ou remove fatores.
      - [roles.rs](../../services/backend/tests/database/enrollment/roles.rs) — Confere o cargo padrão, a revogação de sessões e a proteção concorrente do último administrador e elegibilidade por e-mail.
      - [usernames.rs](../../services/backend/tests/database/enrollment/usernames.rs) — Confere a migração de contas anteriores e a unicidade dos nomes durante as trocas.
    - `catalog/`
      - [editions.rs](../../services/backend/tests/database/catalog/editions.rs) — Testa filtros por banca compartilhada e o vínculo entre prova-base e caderno complementar.
      - [members.rs](../../services/backend/tests/database/catalog/members.rs) — Confere que cada ocorrência de questão conserva número e gabarito específicos de seu caderno.
      - [mod.rs](../../services/backend/tests/database/catalog/mod.rs) — Agrupa os cenários de edições, ocorrências, fases e busca do catálogo persistido.
      - [phases.rs](../../services/backend/tests/database/catalog/phases.rs) — Exercita as fases de filtro e a leitura de links diretos com variantes de fase.
      - [search.rs](../../services/backend/tests/database/catalog/search.rs) — Verifica prévias a partir de blocos publicados e a atualização FTS após edição ou remoção.
    - `storage/`
      - [fixture.rs](../../services/backend/tests/database/storage/fixture.rs) — Aplica as migrações em memória e prepara registros sintéticos de catálogo, cadernos e alternativas.
      - [grading.rs](../../services/backend/tests/database/storage/grading.rs) — Testa mudança da revisão após editar alternativa e exclusão de gabaritos inválidos da correção.
      - [mod.rs](../../services/backend/tests/database/storage/mod.rs) — Reúne fixtures SQLite, correção de gabaritos e atualização de esquemas legados.
      - [upgrade.rs](../../services/backend/tests/database/storage/upgrade.rs) — Simula um banco anterior e confere remoção de gatilhos duplicados e preservação das guardas de mídia.
  - `editorial/`
    - [archives.rs](../../services/backend/tests/editorial/archives.rs) — Verifica a ida e volta dos volumes binários, as medidas do TAR e a lista de tabelas transferíveis.
    - [authentication.rs](../../services/backend/tests/editorial/authentication.rs) — Confere o hash Argon2, a origem editorial e a transição e limpeza dos limites temporários de login.
    - [mod.rs](../../services/backend/tests/editorial/mod.rs) — Reúne testes que acessam internamente transferência, autenticação, documentos e sincronização.
    - [records.rs](../../services/backend/tests/editorial/records.rs) — Testa edição de documentos persistidos e rejeição de tipos ou vínculos inválidos.
    - [sync.rs](../../services/backend/tests/editorial/sync.rs) — Testa equivalência de reenvios cifrados, avanço de revisão e retomada de registros pelo cursor.
  - `http/`
    - [mod.rs](../../services/backend/tests/http/mod.rs) — Executa a integração HTTP dos Workers com catálogo sintético, sessão e edição concorrente.
    - `access/`
      - [mod.rs](../../services/backend/tests/http/access/mod.rs) — Coordena a integração entre conta administrativa, autenticação estudantil e leitura privada.
      - [account.rs](../../services/backend/tests/http/access/account.rs) — Verifica criação administrativa, consulta, desativação, reativação e encerramento de sessão.
      - [email.rs](../../services/backend/tests/http/access/email.rs) — Confere a exigência de endereço confirmado, a liberação do acesso e o consumo único da confirmação.
      - [policy.rs](../../services/backend/tests/http/access/policy.rs) — Alterna acesso e cadastro, conferindo também a recusa da verificação por e-mail sem transporte configurado.
      - [session.rs](../../services/backend/tests/http/access/session.rs) — Exercita os estados anônimo, expirado e pendente de MFA nos caminhos de leitura, mídia, documentação e prática.
    - `profile/`
      - [mod.rs](../../services/backend/tests/http/profile/mod.rs) — Valida a privacidade dos nomes e as exigências de origem e sessão completa.
      - [names.rs](../../services/backend/tests/http/profile/names.rs) — Exercita a atribuição concorrente, a consulta, a remoção e a liberação de nomes pelo Worker.

    - `contracts/`
      - [catalog.rs](../../services/backend/tests/http/contracts/catalog.rs) — Confere busca e publicação de conteúdo e que notas editoriais e caminhos de mídia não aparecem na API pública.
      - [identity.rs](../../services/backend/tests/http/contracts/identity.rs) — Verifica a identidade atribuída pelo servidor às respostas HTTP mesmo com identificador recebido do cliente.
      - [mod.rs](../../services/backend/tests/http/contracts/mod.rs) — Apresenta ao cenário principal os contratos HTTP de catálogo, identidade, sessão e revisão.
      - [revision.rs](../../services/backend/tests/http/contracts/revision.rs) — Exercita gravação editorial com revisão e rejeição de duas alterações concorrentes da mesma versão.
      - [session.rs](../../services/backend/tests/http/contracts/session.rs) — Confere login, cookies e token CSRF, além da substituição da sessão após a troca de senha.
    - `openapi/`
      - [mod.rs](../../services/backend/tests/http/openapi/mod.rs) — Lê a referência anônima pelo mesmo transporte usado pelos visitantes.
      - `contract/`
        - [coverage.rs](../../services/backend/tests/http/openapi/contract/coverage.rs) — Compara a lista permitida de caminhos e métodos públicos com o cabeçalho Allow das rotas Axum.
        - [mod.rs](../../services/backend/tests/http/openapi/contract/mod.rs) — Reúne a validação estrutural e a conferência das operações publicadas.
        - [paths.rs](../../services/backend/tests/http/openapi/contract/paths.rs) — Enumera as rotas de leitura e prática autorizadas para publicação.
        - [privacy.rs](../../services/backend/tests/http/openapi/contract/privacy.rs) — Percorre dependências do documento e rejeita componentes órfãos, credenciais e referências privadas.
        - [structure.rs](../../services/backend/tests/http/openapi/contract/structure.rs) — Valida o documento OpenAPI 3.1, os parâmetros de caminho e a política de autenticação.
        - [schema.json](../../services/backend/tests/http/openapi/contract/schema.json) — Fornece o metaesquema oficial OpenAPI 3.1 de 23 de novembro de 2025 para verificação local.
        - [LICENSE](../../services/backend/tests/http/openapi/contract/LICENSE) — Preserva a licença Apache do metaesquema fornecido pela OpenAPI Initiative.
      - `samples/`
        - [assessment.rs](../../services/backend/tests/http/openapi/samples/assessment.rs) — Confere a submissão válida e inválida de respostas e a correção devolvida ao estudante.
        - [listing.rs](../../services/backend/tests/http/openapi/samples/listing.rs) — Compara listas, páginas de conteúdo e erros HTTP reais com os esquemas publicados.
        - [media.rs](../../services/backend/tests/http/openapi/samples/media.rs) — Confere MIME, intervalo de bytes, cabeçalho e corpo da resposta parcial de uma imagem.
        - [mod.rs](../../services/backend/tests/http/openapi/samples/mod.rs) — Compila os validadores das amostras com os componentes do próprio contrato.
    - `recovery/`
      - [mod.rs](../../services/backend/tests/http/recovery/mod.rs) — Confere TOTP prioritário, rejeição de links e provas inválidos, consumo do código e revogação das sessões no Worker.
      - [budget.rs](../../services/backend/tests/http/recovery/budget.rs) — Confere o limite das provas de recuperação e a recusa uniforme de pedidos, consultas e trocas quando falta remetente.
      - [race.rs](../../services/backend/tests/http/recovery/race.rs) — Exercita a concorrência entre dois links e o mesmo passo TOTP e verifica que só uma senha pode vencer.
      - [session.rs](../../services/backend/tests/http/recovery/session.rs) — Confere as sessões antigas e os métodos MFA que a conta preserva após redefinir a senha.
    - `roles/`
      - [mod.rs](../../services/backend/tests/http/roles/mod.rs) — Abre o painel com a sessão estudantil, confere o cargo e identifica a conta sob administração.
      - [demotion.rs](../../services/backend/tests/http/roles/demotion.rs) — Confere preservação do último administrador e revogação das autorizações após mudança de cargo ou saída.
      - [editing.rs](../../services/backend/tests/http/roles/editing.rs) — Exercita a revisão de uma questão pelo editor e a exigência de cargo administrativo para a gestão de contas.
      - [history.rs](../../services/backend/tests/http/roles/history.rs) — Confere o acesso administrativo ao histórico, os eventos de entrada e saída e a ocultação de identificadores de sessão na lista e na busca.
    - `host/`
      - [mod.rs](../../services/backend/tests/http/host/mod.rs) — Agrupa o processo local de testes e a interface HTTP usada pelos cenários Rust.
      - [process.rs](../../services/backend/tests/http/host/process.rs) — Inicia a hospedagem de fixtures em Bun, recebe os parâmetros por canal privado e encerra o processo.
      - [request.rs](../../services/backend/tests/http/host/request.rs) — Define o cliente de testes e auxiliares de leitura de JSON e escrita nas rotas HTTP.
  - `monitoring/`
    - [incidents.rs](../../services/backend/tests/monitoring/incidents.rs) — Confere que a emissão é opcional e que falhas HTTP e de manutenção contêm apenas os campos esperados.

</details>
