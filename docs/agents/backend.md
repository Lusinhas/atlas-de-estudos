# Guia do backend para agentes

Use a árvore para localizar a fronteira que governa a mudança. As rotas públicas e seus limites estão na [especificação](../../SPEC.md). A [arquitetura](../../ARCHITECTURE.md) mostra como o Worker Rust recebe as requisições do frontend e acessa D1 e R2.

## Por onde seguir

| Tarefa | Percurso no código |
| --- | --- |
| Entender as camadas | O workspace `crates/` tem quatro crates organizadas por papel técnico, e as dependências seguem a ordem `application` → `functionality` → `infrastructure` → `interface`. Dentro de `functionality/src/`, os diretórios `routes/`, `handlers/`, `services/`, `queries/` e `models/` repetem as funcionalidades `accounts`, `catalog`, `editor`, `library` e `notebook`. Os testes unitários ficam em `#[cfg(test)] mod tests` no fim do módulo testado. |
| Localizar uma rota ou alterar seu envelope | Comece em `application/src/routes/router.rs`, encontre o roteador da funcionalidade em `functionality/src/routes/` e siga o handler em `functionality/src/handlers/`. Parâmetros, corpo, cookies e `Failure` ficam em `interface/src/models/` e `interface/src/services/`, e o envelope comum em `interface/src/handlers/`. |
| Alterar a leitura pública | Siga o handler em `handlers/catalog/` ou `handlers/library/`, a regra em `services/` e o SQL em `queries/`, e depois a visão D1 em `migrations/`. O banco de questões e as provas ficam em `questions/` e `exams/`, cursos e treinos em `study/`, redação em `writing/` e descoberta em `library/`. As facetas ficam em `queries/catalog/facets/`, e os índices que as sustentam em `migrations/0127_listing.sql`. |
| Trabalhar no caderno ou nas atividades | Use `handlers/notebook/offline/` e `queries/notebook/offline/` para revisões e pacotes offline, `services/notebook/sync/` para o caderno da conta e a conferência da conta esperada pela aba, `services/notebook/records/` e `queries/notebook/records/` para validação, cifra, cota e SQL dos registros e `services/notebook/live/` para a sala em tempo real. `services/catalog/practice/` guarda versões e respostas de aferições e simulados. |
| Alterar uma gravação editorial | Rastreie a sessão em `services/accounts/access/`, o recurso e sua revisão em `services/editor/records/` e `queries/editor/records/`, os campos em `services/editor/fields/` e o lote D1 em `handlers/editor/mutation/`. Para alternativas, resoluções, pergunta rápida e ícones, siga `services/editor/content/` e `queries/editor/content/`. As regras de categorias, disciplinas e etapas ficam em `services/editor/curriculum/` e as guardas de vínculo em `queries/editor/relations/`. |
| Ocultar ou reabrir uma seção do site | A chave e o caminho de cada leitura pública ficam em `models/library/section.rs`, a camada que responde `SECTION_HIDDEN` em `handlers/library/sections.rs`, a leitura e a gravação de `site_sections` em `queries/library/sections.rs` e a tabela em `migrations/0124_sections.sql`. A busca, o inventário e o painel leem a visibilidade em `services/library/`. |
| Trocar o nome ou o ícone do site | A linha única e a versão ficam em `queries/accounts/site/`, a validação do pedido, o plano de mudanças e a leitura do arquivo enviado em `services/accounts/site/`, as rotas da identidade e do ícone em `handlers/accounts/site/` e as tabelas em `migrations/0128_identity.sql`. O contrato público está em `interface/src/contracts/site/`, e a camada de acesso ao acervo libera as duas leituras públicas em `handlers/accounts/policy/gate.rs`. |
| Alterar mídia ou transferência do acervo | Use `services/library/delivery.rs` para a entrega pública, `services/editor/media/` e `queries/editor/media/` para o ciclo de vida dos objetos e `services/editor/archive/` para o manifesto, o planejamento de volumes e a restauração. A execução de uma importação, com categorias provisórias e ícones, fica em `services/editor/intake/`. |
| Conferir uma mudança | Use os `mod tests` dos módulos para regras puras e SQL em SQLite, `functionality/tests/` (alvo `catalog`) para a API pública da crate, `infrastructure/tests/` (alvo `database`) para migrações e projeções SQL e `application/tests/` (alvo `http`) para percorrer Worker, interface, armazenamento e autorização juntos. |

## Árvore de arquivos

<details>
<summary>Configuração e build</summary>

- [Cargo.lock](../../services/backend/Cargo.lock) — Fixa as revisões das dependências Rust para reproduzir a compilação com `--locked`.
- [Cargo.toml](../../services/backend/Cargo.toml) — Define o workspace com as crates de `crates/`, a versão e a edição comuns, as dependências compartilhadas, os lints e o perfil de release para WebAssembly.
- [deny.toml](../../services/backend/deny.toml) — Define as regras de licenças, avisos de segurança, origens e versões aceitas no grafo Cargo, inclusive as dependências de caminho entre as crates do workspace.
- [rust-toolchain.toml](../../services/backend/rust-toolchain.toml) — Seleciona a toolchain e os componentes usados para compilar em WebAssembly e verificar o Rust.
- [rustfmt.toml](../../services/backend/rustfmt.toml) — Define as regras de formatação do código Rust do serviço.
- [wrangler.jsonc](../../services/backend/wrangler.jsonc) — Configura o Worker do backend, os bindings `DB`, `MEDIA` e `NOTEBOOK_ROOMS`, a migração `notebook-rooms` que cria a classe `NotebookRoom` com SQLite, o diretório de migrações e os cronogramas de limpeza de mídia, contadores de login e exclusões antigas do caderno.

</details>

<details>
<summary>Migrações D1</summary>

- `migrations/`
  - [0100_catalog.sql](../../services/backend/migrations/0100_catalog.sql) — Instala as tabelas de instituições, assuntos, mídia, cursos, aulas, provas, questões, redações e treinos.
  - [0101_operations.sql](../../services/backend/migrations/0101_operations.sql) — Cria sessões, limites de login, auditoria, revisões editoriais, controle de objetos de mídia e as tabelas de cofres que `0126_vault_removal.sql` apaga.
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
  - [0123_categories.sql](../../services/backend/migrations/0123_categories.sql) — Cria as categorias `areas` com identificador imutável, acrescenta os ícones exclusivos das disciplinas, deriva as categorias das áreas em uso e projeta ícone e categoria em `atlas_area`, `atlas_course`, `atlas_lesson` e `atlas_track`.
  - [0124_sections.sql](../../services/backend/migrations/0124_sections.sql) — Cria `site_sections` com as seis chaves de seção aceitas por CHECK, a visibilidade e o horário da mudança, e semeia todas as seções como visíveis.
  - [0125_notebook.sql](../../services/backend/migrations/0125_notebook.sql) — Cria `student_notebook` com conteúdo cifrado, versão, posição e exclusão por conta, os índices de cursor e de exclusões antigas e `student_notebook_usage` com a posição e os totais mantidos por gatilhos, tudo removido em cascata com a conta.
  - [0126_vault_removal.sql](../../services/backend/migrations/0126_vault_removal.sql) — Apaga de forma definitiva as tabelas `vaults`, `vault_devices` e `vault_records` e o índice `atlas_sync_sequence` da antiga sincronização por frase.
  - [0127_listing.sql](../../services/backend/migrations/0127_listing.sql) — Indexa as provas pelo ano e pelo título nos dois sentidos, cobrindo as colunas das facetas, e as propostas verificadas e os modelos para a ordem crescente e para a banca escrita, de modo que listas, facetas e o filtro `boards` não varrem as tabelas.
  - [0128_identity.sql](../../services/backend/migrations/0128_identity.sql) — Cria `site_icons`, com a chave `<sha256>.<extensão>` conferida contra o tipo, o tamanho e o lado quadrado, e a linha única `site_identity`, com nome, nome curto, ícone protegido por `ON DELETE RESTRICT`, horário e autor da alteração, semeada com os valores padrão.
  - [0129_purge.sql](../../services/backend/migrations/0129_purge.sql) — Acrescenta `purged` a `student_notebook_usage` e o gatilho que guarda a posição da última exclusão removida pela limpeza de 90 dias.
  - [0130_studies.sql](../../services/backend/migrations/0130_studies.sql) — Cria `atlas_lesson_study`, que escolhe um documento de estudo por aula, pelo `source_key` ou, na falta dele, pelo `slug`, e refaz `atlas_offline` sobre ela.
  - [0131_columns.sql](../../services/backend/migrations/0131_columns.sql) — Guarda `verified` e `preview` em `questions`, com os gatilhos e a visão `atlas_question_derived`, refaz `atlas_question`, `atlas_verified_question`, `atlas_answer_key` e os índices parciais sobre a coluna e cria o índice de assuntos.

</details>

<details>
<summary>Crate application: Worker e composição</summary>

- `crates/application/`
  - [Cargo.toml](../../services/backend/crates/application/Cargo.toml) — Define a crate `atlas-application`, compilada como `cdylib` para o Worker, as dependências das outras três crates e o alvo `http` da suíte de integração, executado à parte.
  - `src/`
    - [lib.rs](../../services/backend/crates/application/src/lib.rs) — Declara os eventos, as rotas e os serviços da aplicação e expõe o roteador completo aos testes.
    - `handlers/`
      - [mod.rs](../../services/backend/crates/application/src/handlers/mod.rs) — Registra os eventos `fetch` e `scheduled` do Worker.
      - [fetch.rs](../../services/backend/crates/application/src/handlers/fetch.rs) — Recebe cada pedido HTTP, cria o identificador da requisição, despacha o serviço e emite o incidente de API ou de dependência, com resposta fixa de falha quando o despacho não termina.
      - [schedule.rs](../../services/backend/crates/application/src/handlers/schedule.rs) — Executa a limpeza de contadores, cadastros e exclusões antigas do caderno no cronograma próprio e a varredura de mídia e ícones nos demais, com incidente de manutenção em caso de falha.
    - `routes/`
      - [mod.rs](../../services/backend/crates/application/src/routes/mod.rs) — Expõe o roteador das funcionalidades e o serviço com as camadas HTTP.
      - [layers.rs](../../services/backend/crates/application/src/routes/layers.rs) — Aplica ao roteador a resposta de rota ausente, a camada das seções ocultas, a política de acesso ao acervo, o envelope comum e o estado do Worker.
      - [router.rs](../../services/backend/crates/application/src/routes/router.rs) — Combina os roteadores do banco de questões, biblioteca, mídia, prática, estudo, redação, seções, contas, editor, caderno e documentação da API.
    - `services/`
      - [mod.rs](../../services/backend/crates/application/src/services/mod.rs) — Expõe o despacho dos pedidos e as rotinas agendadas de limpeza.
      - [accounts.rs](../../services/backend/crates/application/src/services/accounts.rs) — Remove contadores de login vencidos, cadastros expirados e exclusões antigas do caderno numa só rotina agendada.
      - [dispatch.rs](../../services/backend/crates/application/src/services/dispatch.rs) — Converte o pedido do Worker, anexa identificador e contexto, abre a sessão D1 pela réplica, executa o serviço Axum e devolve a resposta com a dependência que falhou, se houver.
      - [storage.rs](../../services/backend/crates/application/src/services/storage.rs) — Varre os objetos de mídia sem uso e os ícones do site substituídos no R2.

</details>

<details>
<summary>Crate application: suíte HTTP</summary>

- `crates/application/`
  - `tests/`
    - [mod.rs](../../services/backend/crates/application/tests/mod.rs) — Executa a integração HTTP dos Workers com catálogo sintético, sessão, edição concorrente, cadastro curricular, seções ocultas, identidade do site e o caderno da conta nos dois modos de acesso.
    - `access/`
      - [mod.rs](../../services/backend/crates/application/tests/access/mod.rs) — Coordena a integração entre conta administrativa, autenticação estudantil e leitura privada.
      - [account.rs](../../services/backend/crates/application/tests/access/account.rs) — Verifica criação administrativa, consulta, desativação, reativação e encerramento de sessão.
      - [email.rs](../../services/backend/crates/application/tests/access/email.rs) — Confere a exigência de endereço confirmado, a liberação do acesso e o consumo único da confirmação.
      - [policy.rs](../../services/backend/crates/application/tests/access/policy.rs) — Alterna acesso e cadastro, conferindo também a recusa da verificação por e-mail sem transporte configurado.
      - [session.rs](../../services/backend/crates/application/tests/access/session.rs) — Exercita os estados anônimo, expirado e pendente de MFA nos caminhos de leitura, mídia, documentação e prática.
    - `authorization/`
      - [mod.rs](../../services/backend/crates/application/tests/authorization/mod.rs) — Confere que a tabela cobre todas as rotas `/api/admin` do roteador e percorre cada rota e método nos dois modos de instalação, com visitante, estudante, editor, administrador, CSRF ausente e origem estranha.
      - [checks.rs](../../services/backend/crates/application/tests/authorization/checks.rs) — Envia cada pedido com a sessão do papel e confere a recusa, a passagem pela autorização e as recusas `CSRF_INVALID` e `ORIGIN_INVALID`.
      - [routes.rs](../../services/backend/crates/application/tests/authorization/routes.rs) — Lista as rotas administrativas com o método e o papel exigido, inclusive as cinco rotas de cada coleção editorial.
      - [scan.rs](../../services/backend/crates/application/tests/authorization/scan.rs) — Lê em `src/` as rotas `/api/admin` declaradas com `.route(` e os métodos de cada uma, e as coleções de `fields/catalog.rs`.
    - `contracts/`
      - [mod.rs](../../services/backend/crates/application/tests/contracts/mod.rs) — Apresenta ao cenário principal os contratos HTTP de catálogo, identidade, sessão e revisão.
      - [catalog.rs](../../services/backend/crates/application/tests/contracts/catalog.rs) — Confere busca, publicação de conteúdo e nomes de categoria nos filtros do banco e que notas editoriais e caminhos de mídia não aparecem na API pública.
      - [identity.rs](../../services/backend/crates/application/tests/contracts/identity.rs) — Verifica a identidade atribuída pelo servidor às respostas HTTP mesmo com identificador recebido do cliente.
      - [revision.rs](../../services/backend/crates/application/tests/contracts/revision.rs) — Exercita gravação editorial com revisão e rejeição de duas alterações concorrentes da mesma versão.
      - [session.rs](../../services/backend/crates/application/tests/contracts/session.rs) — Confere login, cookies e token CSRF, além da substituição da sessão após a troca de senha.
    - `curriculum/`
      - [mod.rs](../../services/backend/crates/application/tests/curriculum/mod.rs) — Encadeia os cenários curriculares, envia a imagem de teste e compara erros e mensagens.
      - [areas.rs](../../services/backend/crates/application/tests/curriculum/areas.rs) — Cria e edita categorias, recusa identificador repetido, inválido ou alterado e ícones inválidos e impede excluir uma categoria em uso.
      - [courses.rs](../../services/backend/crates/application/tests/curriculum/courses.rs) — Cria disciplinas com ícone predefinido, troca para imagem enviada, recusa cada caso inválido sem alterar o registro e lê o nome da categoria na listagem.
      - [public.rs](../../services/backend/crates/application/tests/curriculum/public.rs) — Confere `icon` e `category` no curso, na biblioteca, na aula, na trilha e no catálogo contra o OpenAPI e a proteção da imagem em uso.
      - [stages.rs](../../services/backend/crates/application/tests/curriculum/stages.rs) — Cria etapas, recusa identificador repetido e disciplina inexistente, vincula uma aula e recusa excluir disciplina com etapas e etapa com aulas.
    - `factors/`
      - [mod.rs](../../services/backend/crates/application/tests/factors/mod.rs) — Exige sessão completa, origem e senha para começar a inscrição de fatores e lista os fatores da conta.
      - [passkey.rs](../../services/backend/crates/application/tests/factors/passkey.rs) — Começa a inscrição de passkey, recusa nome ausente, credencial forjada, repetição e confirmação sem desafio e exige fator recente para remover.
      - [totp.rs](../../services/backend/crates/application/tests/factors/totp.rs) — Inscreve o TOTP com o código atual, consome o desafio após um código inválido, recusa segunda inscrição e remove o fator.
    - `host/`
      - [mod.rs](../../services/backend/crates/application/tests/host/mod.rs) — Agrupa o processo local de testes e a interface HTTP usada pelos cenários Rust.
      - [form.rs](../../services/backend/crates/application/tests/host/form.rs) — Monta o envio multipart de uma imagem com texto alternativo para o upload editorial.
      - [process.rs](../../services/backend/crates/application/tests/host/process.rs) — Inicia a hospedagem de fixtures em Bun, recebe os parâmetros por canal privado e encerra o processo.
      - [request.rs](../../services/backend/crates/application/tests/host/request.rs) — Define o cliente de testes e auxiliares de HEAD, leitura de JSON e escrita nas rotas HTTP, em JSON ou com corpo e tipo livres.
    - `limits/`
      - [mod.rs](../../services/backend/crates/application/tests/limits/mod.rs) — Declara os tetos esperados por rede e por par de usuário e rede.
      - [signin.rs](../../services/backend/crates/application/tests/limits/signin.rs) — Confere que as entradas certas nunca contam e que as senhas erradas bloqueiam só a rede que errou, sem bloquear a dona da conta em outra rede.
    - `notebook/`
      - [mod.rs](../../services/backend/crates/application/tests/notebook/mod.rs) — Monta as três contas de teste, roda o percurso completo do caderno com a exigência de login e, com a leitura aberta, só a recusa sem sessão e uma troca, e reúne os auxiliares de leitura, envio e erro.
      - [access.rs](../../services/backend/crates/application/tests/notebook/access.rs) — Recusa visitante, sessão vencida e segunda etapa pendente com `SESSION_REQUIRED`, exige origem e JSON nas gravações, com `415 UNSUPPORTED_MEDIA_TYPE` para outro tipo, pede WebSocket na rota em tempo real e confere o cache privado.
      - [erase.rs](../../services/backend/crates/application/tests/notebook/erase.rs) — Apaga o caderno de uma conta, recebe as exclusões pelo cursor, recusa a versão antiga e preserva o caderno de outra conta.
      - [owner.rs](../../services/backend/crates/application/tests/notebook/owner.rs) — Recusa com `409 OWNER_MISMATCH` a leitura, o envio e a exclusão quando `X-Atlas-Student` traz outra conta ou vem vazio, sem alterar o caderno, e aceita a conta da sessão.
      - [records.rs](../../services/backend/crates/application/tests/notebook/records.rs) — Grava e lê registros cifrados, isola as contas, devolve conflitos, confirma repetições, pagina e recusa lotes, registros e parâmetros acima dos limites.
    - `openapi/`
      - [mod.rs](../../services/backend/crates/application/tests/openapi/mod.rs) — Lê a referência anônima pelo mesmo transporte usado pelos visitantes.
      - `contract/`
        - [mod.rs](../../services/backend/crates/application/tests/openapi/contract/mod.rs) — Reúne a validação estrutural e a conferência das operações publicadas.
        - [LICENSE](../../services/backend/crates/application/tests/openapi/contract/LICENSE) — Preserva a licença Apache do metaesquema fornecido pela OpenAPI Initiative.
        - [coverage.rs](../../services/backend/crates/application/tests/openapi/contract/coverage.rs) — Compara a lista permitida de caminhos e métodos públicos com o cabeçalho Allow das rotas Axum e dispensa a sessão somente em saúde, seções e identidade do site.
        - [paths.rs](../../services/backend/crates/application/tests/openapi/contract/paths.rs) — Enumera as rotas de leitura, prática, visibilidade das seções e identidade do site autorizadas para publicação.
        - [privacy.rs](../../services/backend/crates/application/tests/openapi/contract/privacy.rs) — Percorre dependências do documento e rejeita componentes órfãos, credenciais e referências privadas, como as rotas do caderno da conta.
        - [schema.json](../../services/backend/crates/application/tests/openapi/contract/schema.json) — Fornece o metaesquema oficial OpenAPI 3.1 de 23 de novembro de 2025 para verificação local.
        - [structure.rs](../../services/backend/crates/application/tests/openapi/contract/structure.rs) — Valida o documento OpenAPI 3.1, os parâmetros de caminho e a política de autenticação.
      - `samples/`
        - [mod.rs](../../services/backend/crates/application/tests/openapi/samples/mod.rs) — Compila os validadores das amostras com os componentes do próprio contrato.
        - [assessment.rs](../../services/backend/crates/application/tests/openapi/samples/assessment.rs) — Confere a submissão válida e inválida de respostas e a correção devolvida ao estudante.
        - [facets.rs](../../services/backend/crates/application/tests/openapi/samples/facets.rs) — Valida contra o OpenAPI as facetas e a ordem `sort` de provas, propostas e modelos, confere as contagens sobre todo o acervo e os minutos de leitura do curso e da biblioteca.
        - [listing.rs](../../services/backend/crates/application/tests/openapi/samples/listing.rs) — Compara a visibilidade das seções, listas, páginas de conteúdo, o detalhe de curso e erros HTTP reais com os esquemas publicados.
        - [media.rs](../../services/backend/crates/application/tests/openapi/samples/media.rs) — Confere MIME, intervalo de bytes, cabeçalho e corpo da resposta parcial de uma imagem.
    - `practice/`
      - [mod.rs](../../services/backend/crates/application/tests/practice/mod.rs) — Expõe ao cenário principal os limites das rotas de prática.
      - [limits.rs](../../services/backend/crates/application/tests/practice/limits.rs) — Confere `413` acima de 4 096 bytes na aferição e de 20 000 bytes no simulado, `INVALID_COUNT` fora de 1 a 60 questões e `INVALID_ATTEMPT` fora de 1 a 60 respostas.
    - `profile/`
      - [mod.rs](../../services/backend/crates/application/tests/profile/mod.rs) — Valida a privacidade dos nomes e as exigências de origem e sessão completa.
      - [names.rs](../../services/backend/crates/application/tests/profile/names.rs) — Exercita a atribuição concorrente, a consulta, a remoção e a liberação de nomes pelo Worker.
    - `recovery/`
      - [mod.rs](../../services/backend/crates/application/tests/recovery/mod.rs) — Confere TOTP prioritário, rejeição de links e provas inválidos, consumo do código e revogação das sessões no Worker.
      - [budget.rs](../../services/backend/crates/application/tests/recovery/budget.rs) — Confere o limite das provas de recuperação e a recusa uniforme de pedidos, consultas e trocas quando falta remetente.
      - [race.rs](../../services/backend/crates/application/tests/recovery/race.rs) — Exercita a concorrência entre dois links e o mesmo passo TOTP e verifica que só uma senha pode vencer.
      - [session.rs](../../services/backend/crates/application/tests/recovery/session.rs) — Confere as sessões antigas e os métodos MFA que a conta preserva após redefinir a senha.
    - `roles/`
      - [mod.rs](../../services/backend/crates/application/tests/roles/mod.rs) — Abre o painel com a sessão estudantil, confere o cargo e identifica a conta sob administração.
      - [demotion.rs](../../services/backend/crates/application/tests/roles/demotion.rs) — Confere preservação do último administrador e revogação das autorizações após mudança de cargo ou saída.
      - [editing.rs](../../services/backend/crates/application/tests/roles/editing.rs) — Exercita a revisão de uma questão e o cadastro de uma categoria pelo editor e a exigência de cargo administrativo para a gestão de contas.
      - [history.rs](../../services/backend/crates/application/tests/roles/history.rs) — Confere o acesso administrativo ao histórico, os eventos de entrada e saída e a ocultação de identificadores de sessão na lista e na busca.
      - [lessons.rs](../../services/backend/crates/application/tests/roles/lessons.rs) — Lê e grava a pergunta rápida como editor, recusa a inválida sem mudar a revisão, remove a pergunta, cria o documento de uma aula nova, conta as entradas do histórico e recusa visitante e estudante.
    - `sections/`
      - [mod.rs](../../services/backend/crates/application/tests/sections/mod.rs) — Executa os cenários das seções ocultas no modo restrito e no modo aberto e reúne a gravação, a aula de referência e a conferência dos erros.
      - [admin.rs](../../services/backend/crates/application/tests/sections/admin.rs) — Recusa visitante, estudante e editor, exige CSRF, recusa alterações inválidas, confere a lista inicial e a consulta pública e conta as entradas `hide` e `show` do histórico, sem entrada para um pedido sem mudança.
      - [boundaries.rs](../../services/backend/crates/application/tests/sections/boundaries.rs) — Mantém a aferição com aulas ou treinos visíveis e o simulado com questões ocultas, recusa com `404 NOT_FOUND` os endereços cruzados entre aulas e estratégias e o curso das estratégias e, no modo aberto, grava com a sessão editorial própria e mantém a seção aberta à conta de estudante com cargo de administrador.
      - [reads.rs](../../services/backend/crates/application/tests/sections/reads.rs) — Oculta questões e depois todas as seções e recebe `404 SECTION_HIDDEN` como estudante e 200 como editor e administrador nas listagens, nos detalhes, nos conjuntos offline, na aferição e na correção, mantendo abertas as rotas compartilhadas.
      - [summary.rs](../../services/backend/crates/application/tests/sections/summary.rs) — Confere que a busca, os totais do inventário e o painel omitem as seções ocultas para o estudante e continuam completos para a equipe.
    - `site/`
      - [mod.rs](../../services/backend/crates/application/tests/site/mod.rs) — Percorre a identidade do site no modo restrito e no modo aberto e reúne a sessão, os pedidos e as imagens PNG e WebP montadas pelo teste.
      - [admin.rs](../../services/backend/crates/application/tests/site/admin.rs) — Recusa visitante, estudante e editor, a gravação sem CSRF, de outra origem ou sem JSON e cada nome, campo ou ícone inválido, inclusive SVG e arquivos acima de 512 KB, sem mudar a identidade.
      - [changes.rs](../../services/backend/crates/application/tests/site/changes.rs) — Renomeia o site, confere as respostas administrativa e pública, a versão e a ETag, restaura os valores padrão e conta as entradas `update` e `restore` do histórico, sem entrada para pedidos repetidos.
      - [icon.rs](../../services/backend/crates/application/tests/site/icon.rs) — Envia um PNG por data URL e um WebP em base64, serve os dois sem sessão com cache imutável, ETag, `304` e HEAD, mantém o ícone substituído e recusa chaves desconhecidas.
      - [public.rs](../../services/backend/crates/application/tests/site/public.rs) — Lê a identidade padrão sem sessão, com cache compartilhado, ETag e `304`, valida a resposta contra o OpenAPI e confere no modo aberto que os caches públicos não são reescritos.

</details>

<details>
<summary>Crate interface: mecanismos HTTP e contratos</summary>

- `crates/interface/`
  - [Cargo.toml](../../services/backend/crates/interface/Cargo.toml) — Define a crate `atlas-interface` e aponta o build script que gera o documento OpenAPI a partir dos contratos.
  - `src/`
    - [lib.rs](../../services/backend/crates/interface/src/lib.rs) — Expõe os handlers, os modelos, as rotas e os serviços HTTP compartilhados pelas outras crates.
    - `contracts/`
      - [mod.rs](../../services/backend/crates/interface/src/contracts/mod.rs) — Reúne os contratos públicos permitidos e registra seus esquemas antes de construir a especificação.
      - `bank/`
        - [mod.rs](../../services/backend/crates/interface/src/contracts/bank/mod.rs) — Agrega operações e modelos do banco de questões e de provas.
        - [components.rs](../../services/backend/crates/interface/src/contracts/bank/components.rs) — Descreve filtros, inclusive nome, ícone e categoria das áreas e dos assuntos, alternativas e partes da resolução.
        - [exams.rs](../../services/backend/crates/interface/src/contracts/bank/exams.rs) — Especifica a listagem de provas com as facetas `ExamFacets` e a leitura de um caderno com suas questões.
        - [questions.rs](../../services/backend/crates/interface/src/contracts/bank/questions.rs) — Define o cartão e o detalhe público de uma questão.
        - [routes.rs](../../services/backend/crates/interface/src/contracts/bank/routes.rs) — Documenta os filtros, a paginação, a ordem `sort` das provas e a leitura de questões por ocorrência em caderno.
      - `catalog/`
        - [mod.rs](../../services/backend/crates/interface/src/contracts/catalog/mod.rs) — Registra os modelos e operações de descoberta do acervo.
        - [models.rs](../../services/backend/crates/interface/src/contracts/catalog/models.rs) — Define saúde, instituições, assuntos com a categoria, anos e totais por área com nome e ícone.
        - [overview.rs](../../services/backend/crates/interface/src/contracts/catalog/overview.rs) — Define o inventário, os totais, a busca e o painel público.
        - [routes.rs](../../services/backend/crates/interface/src/contracts/catalog/routes.rs) — Registra saúde, inventário, instituições, busca e painel com os parâmetros aceitos.
        - [sections.rs](../../services/backend/crates/interface/src/contracts/catalog/sections.rs) — Publica `GET /api/sections` sem sessão e o esquema `Sections` com as seis chaves booleanas.
      - `common/`
        - [mod.rs](../../services/backend/crates/interface/src/contracts/common/mod.rs) — Expõe a montagem Utoipa e os auxiliares de campos e operações às famílias de contratos.
        - `document/`
          - [mod.rs](../../services/backend/crates/interface/src/contracts/common/document/mod.rs) — Expõe a montagem do documento e os esquemas de campos reutilizáveis.
          - [contract.rs](../../services/backend/crates/interface/src/contracts/common/document/contract.rs) — Constrói info, componentes, segurança por cookie e itens da especificação usando os modelos do Utoipa.
          - [fields.rs](../../services/backend/crates/interface/src/contracts/common/document/fields.rs) — Cria referências locais, arrays tipados e objetos com campos obrigatórios.
          - [operation.rs](../../services/backend/crates/interface/src/contracts/common/document/operation.rs) — Acrescenta parâmetros de caminho, segurança e respostas HTTP comuns à operação publicada, dispensa a sessão em saúde, seções e identidade do site e documenta `SECTION_HIDDEN` no 404 das leituras de seções ocultáveis.
        - `operations/`
          - [mod.rs](../../services/backend/crates/interface/src/contracts/common/operations/mod.rs) — Expõe os formatos compartilhados de requisição e parâmetros.
          - [parameters.rs](../../services/backend/crates/interface/src/contracts/common/operations/parameters.rs) — Define consulta, filtros, paginação e a ordem `sort` por ano das coleções.
          - [requests.rs](../../services/backend/crates/interface/src/contracts/common/operations/requests.rs) — Compõe as operações de leitura e envio de JSON e suas respostas.
      - `generator/`
        - [mod.rs](../../services/backend/crates/interface/src/contracts/generator/mod.rs) — Executa o Utoipa durante o build do Cargo e grava o JSON incorporado ao Worker.
        - [verify.rs](../../services/backend/crates/interface/src/contracts/generator/verify.rs) — Confere as operações permitidas e exige que os esquemas sejam públicos e alcançáveis a partir das rotas.
      - `media/`
        - [mod.rs](../../services/backend/crates/interface/src/contracts/media/mod.rs) — Conecta a documentação da mídia e da própria referência OpenAPI ao documento público.
        - [routes.rs](../../services/backend/crates/interface/src/contracts/media/routes.rs) — Descreve a chave com barras, os intervalos, as requisições condicionais e a variante HEAD sem corpo.
      - `practice/`
        - [mod.rs](../../services/backend/crates/interface/src/contracts/practice/mod.rs) — Combina contratos públicos de simulado, aferição e leitura offline e revisões.
        - [assessment.rs](../../services/backend/crates/interface/src/contracts/practice/assessment.rs) — Detalha versão e escolhas da aferição, questões vinculadas e a devolutiva da correção.
        - [notebook.rs](../../services/backend/crates/interface/src/contracts/practice/notebook.rs) — Registra revisão e leitura offline e descreve os pacotes e as aulas de treino surpresa.
        - [routes.rs](../../services/backend/crates/interface/src/contracts/practice/routes.rs) — Expõe os métodos de sorteio, leitura e correção com limites de corpo e quantidade.
        - [simulation.rs](../../services/backend/crates/interface/src/contracts/practice/simulation.rs) — Define itens sorteados, respostas com revisão e resultados de tentativa do simulado.
      - `reading/`
        - [mod.rs](../../services/backend/crates/interface/src/contracts/reading/mod.rs) — Reúne a especificação de cursos, aulas, suplementos e trilhas públicas.
        - `publication/`
          - [mod.rs](../../services/backend/crates/interface/src/contracts/reading/publication/mod.rs) — Agrega as rotas e os esquemas de leitura e treinamento.
          - [documents.rs](../../services/backend/crates/interface/src/contracts/reading/publication/documents.rs) — Define os blocos de conteúdo e as referências de mídia.
          - [models.rs](../../services/backend/crates/interface/src/contracts/reading/publication/models.rs) — Define aula, curso com ícone, categoria e minutos de leitura, etapa, facetas da biblioteca e vizinhos da leitura.
          - [routes.rs](../../services/backend/crates/interface/src/contracts/reading/publication/routes.rs) — Documenta catálogos de aulas e estratégias, endereços de leitura, cursos, trilhas e treino surpresa.
          - [training.rs](../../services/backend/crates/interface/src/contracts/reading/publication/training.rs) — Descreve os totais, o ícone e a categoria de uma trilha, suas etapas e as referências a aulas, questões e redações.
        - `supplement/`
          - [mod.rs](../../services/backend/crates/interface/src/contracts/reading/supplement/mod.rs) — Agrega os esquemas dos recursos complementares da aula.
          - [check.rs](../../services/backend/crates/interface/src/contracts/reading/supplement/check.rs) — Define `StudyCheck`, a pergunta rápida com enunciado, alternativas `{letter, content}` de A em diante, resposta e explicação dentro dos limites de tamanho.
          - [examples.rs](../../services/backend/crates/interface/src/contracts/reading/supplement/examples.rs) — Descreve os exemplos, o plano da unidade e os modelos de frações.
          - [guides.rs](../../services/backend/crates/interface/src/contracts/reading/supplement/guides.rs) — Define os guias, as fórmulas e as explicações de conceitos.
          - [summary.rs](../../services/backend/crates/interface/src/contracts/reading/supplement/summary.rs) — Compõe o documento que reúne os suplementos de uma aula, inclusive a pergunta rápida.
      - `site/`
        - [mod.rs](../../services/backend/crates/interface/src/contracts/site/mod.rs) — Registra as leituras públicas da identidade do site e compartilha a etiqueta, o formato da chave do ícone, o cabeçalho `If-None-Match` e os cabeçalhos de cache.
        - [icon.rs](../../services/backend/crates/interface/src/contracts/site/icon.rs) — Publica `GET /api/site/icon/{key}` sem sessão, com o corpo PNG, WebP ou JPEG, a resposta `304` e o `404` das chaves desconhecidas.
        - [identity.rs](../../services/backend/crates/interface/src/contracts/site/identity.rs) — Publica `GET /api/site` sem sessão, com a resposta `304`, e os esquemas `Site` e `SiteIcon` com os limites do nome, do nome curto, do lado e da versão.
      - `types/`
        - [mod.rs](../../services/backend/crates/interface/src/contracts/types/mod.rs) — Registra os esquemas públicos do envelope de erro, do próprio documento OpenAPI, das categorias e das facetas.
        - [category.rs](../../services/backend/crates/interface/src/contracts/types/category.rs) — Define `Icon` com as 26 chaves predefinidas ou a imagem própria, o resumo `Category` e a faceta `AreaFacet` da biblioteca.
        - [facets.rs](../../services/backend/crates/interface/src/contracts/types/facets.rs) — Define os itens de faceta por instituição, ano, valor e tipo e os grupos `ExamFacets`, `EssayFacets` e `ModelFacets` das listagens.
        - [records.rs](../../services/backend/crates/interface/src/contracts/types/records.rs) — Reúne esquemas reutilizáveis de campos, paginação e referências opcionais.
      - `writing/`
        - [mod.rs](../../services/backend/crates/interface/src/contracts/writing/mod.rs) — Liga rotas e modelos públicos do catálogo de redação.
        - [models.rs](../../services/backend/crates/interface/src/contracts/writing/models.rs) — Define propostas, modelos, repertórios, textos de apoio, totais da biblioteca e as páginas de propostas e modelos com facetas.
        - [routes.rs](../../services/backend/crates/interface/src/contracts/writing/routes.rs) — Documenta filtros de redação, a ordem `sort` de propostas e modelos, a leitura de cada coleção e a consulta da biblioteca.
    - `handlers/`
      - [mod.rs](../../services/backend/crates/interface/src/handlers/mod.rs) — Expõe o middleware do envelope comum e a resposta de rota ausente.
      - [envelope.rs](../../services/backend/crates/interface/src/handlers/envelope.rs) — Padroniza respostas de falha, identifica a requisição e aplica cabeçalhos de cache e tipo de conteúdo.
    - `models/`
      - [mod.rs](../../services/backend/crates/interface/src/models/mod.rs) — Expõe parâmetros e paginação, `Failure`, `Reply`, `Result` e o identificador de requisição.
      - [params.rs](../../services/backend/crates/interface/src/models/params.rs) — Interpreta filtros repetidos e listas, valida inteiros limitados e aplica a paginação; `page` lê um número limitado direto do endereço com a mesma regra.
      - [status.rs](../../services/backend/crates/interface/src/models/status.rs) — Define `Failure`, o único tipo de erro da API, com os construtores de entrada inválida, sessão, ausência, transcrição em conferência, conflito e corpo grande, e converte falhas do Worker em `INTERNAL_ERROR`.
      - [trace.rs](../../services/backend/crates/interface/src/models/trace.rs) — Define o identificador de requisição gerado pelo servidor e sua leitura como texto.
    - `routes/`
      - [mod.rs](../../services/backend/crates/interface/src/routes/mod.rs) — Registra a rota da documentação da API.
      - [documentation.rs](../../services/backend/crates/interface/src/routes/documentation.rs) — Incorpora o JSON OpenAPI gerado no build como `DOCUMENT` e o entrega no Worker sem gerá-lo ou buscá-lo a cada requisição.
    - `services/`
      - [mod.rs](../../services/backend/crates/interface/src/services/mod.rs) — Expõe a leitura de corpo, campos e parâmetros, a revalidação condicional e os cookies.
      - [body.rs](../../services/backend/crates/interface/src/services/body.rs) — Lê campos, cabeçalhos, identificadores, parâmetros repetidos, JSON e multipart com validação e limites de tamanho.
      - [condition.rs](../../services/backend/crates/interface/src/services/condition.rs) — Compara `If-None-Match` com a ETag, aceitando listas, `*` e a forma fraca, para responder `304` às revalidações.
      - [cookies.rs](../../services/backend/crates/interface/src/services/cookies.rs) — Lê um cookie do cabeçalho `Cookie` e escreve os cookies de estudante, da equipe e do marcador do D1 com `Path=/`, `SameSite`, `Max-Age`, `HttpOnly` e `Secure`, exceto em HTTP local. Os testes conferem os atributos de segurança.

</details>

<details>
<summary>Crate infrastructure: D1, cache, cifra e réplica</summary>

- `crates/infrastructure/`
  - [Cargo.toml](../../services/backend/crates/infrastructure/Cargo.toml) — Define a crate `atlas-infrastructure`, com D1, cifra e monitoramento, e o alvo `database` da suíte SQLite das migrações.
  - `src/`
    - [lib.rs](../../services/backend/crates/infrastructure/src/lib.rs) — Expõe as consultas D1 e os serviços de lote, cache, cifra, monitoramento e réplica.
    - `queries/`
      - [mod.rs](../../services/backend/crates/infrastructure/src/queries/mod.rs) — Apresenta as abstrações D1 de consulta, comandos, filtros e projeção ao código de domínio.
      - [commands.rs](../../services/backend/crates/infrastructure/src/queries/commands.rs) — Executa comandos e lotes parametrizados com guardas transacionais, usados em gravações e autenticação.
      - [database.rs](../../services/backend/crates/infrastructure/src/queries/database.rs) — Executa leituras, lotes de leitura e paginação por meio do binding D1.
      - [filters.rs](../../services/backend/crates/infrastructure/src/queries/filters.rs) — Acumula predicados e valores vinculados para montar filtros de buscas e listagens.
      - [records.rs](../../services/backend/crates/infrastructure/src/queries/records.rs) — Decodifica projeções SQL, restaura valores JSON e omite colunas marcadas como internas.
    - `services/`
      - [mod.rs](../../services/backend/crates/infrastructure/src/services/mod.rs) — Registra os serviços de lote, cache, cifra, monitoramento e réplica.
      - `batch/`
        - [mod.rs](../../services/backend/crates/infrastructure/src/services/batch/mod.rs) — Expõe `Shelf`, o lote de páginas curtas por seção.
        - [shelf.rs](../../services/backend/crates/infrastructure/src/services/batch/shelf.rs) — Monta a página curta de cada seção, sem contagem, e envia todas num só lote D1, com uma consulta extra opcional; a busca e o painel usam esse lote.
      - `cache/`
        - [mod.rs](../../services/backend/crates/infrastructure/src/services/cache/mod.rs) — Expõe o cache do acervo por revisão, a memória com prazo e o prazo comum de 10 segundos.
        - [catalog.rs](../../services/backend/crates/infrastructure/src/services/cache/catalog.rs) — Guarda um valor do acervo, como as facetas, pela versão de `export_revision`, conferida no máximo a cada 10 segundos, e permite invalidá-lo após uma gravação.
        - [memo.rs](../../services/backend/crates/infrastructure/src/services/cache/memo.rs) — Guarda um valor na memória do isolado por um prazo, com leitura, gravação e limpeza. Os testes conferem a resposta dentro do prazo e o esquecimento na limpeza.
      - `crypto/`
        - [mod.rs](../../services/backend/crates/infrastructure/src/services/crypto/mod.rs) — Disponibiliza a cifra, geração de valores aleatórios, SHA-256 e comparação em tempo constante para autenticação.
        - [cipher.rs](../../services/backend/crates/infrastructure/src/services/crypto/cipher.rs) — Cifra e abre conteúdo com AES-256-GCM, vetor aleatório e contexto autenticado, guardando o resultado em base64url.
        - [entropy.rs](../../services/backend/crates/infrastructure/src/services/crypto/entropy.rs) — Obtém aleatoriedade do runtime apropriado e gera identificadores e tokens opacos.
      - `monitoring/`
        - [mod.rs](../../services/backend/crates/infrastructure/src/services/monitoring/mod.rs) — Expõe o incidente e a dependência que o identifica nas falhas de saúde.
        - [incident.rs](../../services/backend/crates/infrastructure/src/services/monitoring/incident.rs) — Formata eventos de falha da API, de dependência e de manutenção com campos permitidos e exige ativação explícita da emissão. Os testes conferem que nenhum evento leva endereços nem parâmetros.
      - `replica/`
        - [mod.rs](../../services/backend/crates/infrastructure/src/services/replica/mod.rs) — Expõe a abertura e a memória da sessão D1 do pedido e o elo que a esconde atrás de `prepare` e `batch`.
        - [bookmark.rs](../../services/backend/crates/infrastructure/src/services/replica/bookmark.rs) — Abre a sessão D1 do pedido pela marca do cookie `atlas_bookmark`, pelo primário nas gravações ou por qualquer réplica nas leituras, e devolve a nova marca após gravações com sessão. Os testes conferem a escolha da sessão e a recusa de marcas inválidas.
        - [link.rs](../../services/backend/crates/infrastructure/src/services/replica/link.rs) — Esconde o banco ou a sessão D1 do pedido atrás de `prepare` e `batch`, usados por `Db` e `Store`.
  - `tests/`
    - [mod.rs](../../services/backend/crates/infrastructure/tests/mod.rs) — É o alvo de integração SQLite em memória para contratos do catálogo, revisões, atualizações, categorias e caderno.
    - `catalog/`
      - [mod.rs](../../services/backend/crates/infrastructure/tests/catalog/mod.rs) — Agrupa os cenários de edições, ocorrências, fases e busca do catálogo persistido.
      - [editions.rs](../../services/backend/crates/infrastructure/tests/catalog/editions.rs) — Testa filtros por banca compartilhada e o vínculo entre prova-base e caderno complementar.
      - [members.rs](../../services/backend/crates/infrastructure/tests/catalog/members.rs) — Confere que cada ocorrência de questão conserva número e gabarito específicos de seu caderno.
      - [phases.rs](../../services/backend/crates/infrastructure/tests/catalog/phases.rs) — Exercita as fases de filtro e a leitura de links diretos com variantes de fase.
      - [search.rs](../../services/backend/crates/infrastructure/tests/catalog/search.rs) — Verifica prévias a partir de blocos publicados e a atualização FTS após edição ou remoção.
    - `curriculum/`
      - [mod.rs](../../services/backend/crates/infrastructure/tests/curriculum/mod.rs) — Aplica as migrações anteriores, popula disciplinas, assuntos, aulas e trilhas e aplica a migração das categorias.
      - [migration.rs](../../services/backend/crates/infrastructure/tests/curriculum/migration.rs) — Atualiza um banco populado e confere as categorias derivadas, os ícones vazios, as restrições, o gatilho do identificador e a revisão de exportação.
      - [views.rs](../../services/backend/crates/infrastructure/tests/curriculum/views.rs) — Confere ícone e categoria no resumo do curso da aula, o nome provisório sem categoria e o ícone herdado pela trilha.
    - `enrollment/`
      - [mod.rs](../../services/backend/crates/infrastructure/tests/enrollment/mod.rs) — Registra os testes de persistência das contas, que montam o esquema completo e só usam migrações parciais nos cenários de atualização.
      - [records.rs](../../services/backend/crates/infrastructure/tests/enrollment/records.rs) — Confere o consumo de códigos e a revogação de sessões ao desabilitar uma conta.
      - [recovery.rs](../../services/backend/crates/infrastructure/tests/enrollment/recovery.rs) — Confere a invalidação seletiva de links e desafios quando a conta adiciona ou remove fatores.
      - [roles.rs](../../services/backend/crates/infrastructure/tests/enrollment/roles.rs) — Confere o cargo padrão, a revogação de sessões e a proteção concorrente do último administrador e elegibilidade por e-mail.
      - [usernames.rs](../../services/backend/crates/infrastructure/tests/enrollment/usernames.rs) — Confere a migração de contas anteriores e a unicidade dos nomes durante as trocas.
    - `notebook/`
      - [mod.rs](../../services/backend/crates/infrastructure/tests/notebook/mod.rs) — Registra os testes de migração do caderno da conta.
      - [migration.rs](../../services/backend/crates/infrastructure/tests/notebook/migration.rs) — Confere o esquema novo sem cofres, a atualização de um banco com cofres populados que apaga essas tabelas e conserva as contas e as restrições entre conteúdo e exclusão.
    - `storage/`
      - [mod.rs](../../services/backend/crates/infrastructure/tests/storage/mod.rs) — Reúne fixtures SQLite, correção de gabaritos e atualização de esquemas legados e compartilha a aplicação das migrações.
      - [fixture.rs](../../services/backend/crates/infrastructure/tests/storage/fixture.rs) — Aplica uma migração com o nome do arquivo no erro e prepara, sobre o esquema completo, o caderno de provas usado pelas consultas.
      - [grading.rs](../../services/backend/crates/infrastructure/tests/storage/grading.rs) — Testa mudança da revisão após editar alternativa e exclusão de gabaritos inválidos da correção.
      - [schema.rs](../../services/backend/crates/infrastructure/tests/storage/schema.rs) — Lê as migrações em ordem e monta o banco com o esquema completo e as chaves estrangeiras ligadas, em memória ou numa conexão já aberta, para todos os cenários da suíte.
      - [upgrade.rs](../../services/backend/crates/infrastructure/tests/storage/upgrade.rs) — Simula um banco anterior e confere remoção de gatilhos duplicados e preservação das guardas de mídia.

</details>

<details>
<summary>Crate functionality: rotas e handlers</summary>

- `crates/functionality/`
  - [Cargo.toml](../../services/backend/crates/functionality/Cargo.toml) — Define a crate `atlas-functionality`, que depende de `atlas-infrastructure` e `atlas-interface`, e o alvo `catalog` dos testes da API pública da crate.
  - `src/`
    - [lib.rs](../../services/backend/crates/functionality/src/lib.rs) — Expõe os módulos de rotas, handlers, serviços, consultas e modelos das funcionalidades.
    - `routes/`
      - [mod.rs](../../services/backend/crates/functionality/src/routes/mod.rs) — Agrupa os roteadores Axum de contas, catálogo, área editorial e caderno.
      - [accounts.rs](../../services/backend/crates/functionality/src/routes/accounts.rs) — Registra as rotas de identidade do site, sessão da equipe, conta, cadastro, gestão e recuperação de estudantes e segundo fator.
      - [catalog.rs](../../services/backend/crates/functionality/src/routes/catalog.rs) — Registra as rotas públicas do banco de questões, da prática, do estudo, da redação, do acervo, das mídias e das seções.
      - [editor.rs](../../services/backend/crates/functionality/src/routes/editor.rs) — Registra listagem, criação, leitura, edição e exclusão de cada recurso editorial, o histórico, a revisão de dicas e a exportação e importação do acervo.
      - [notebook.rs](../../services/backend/crates/functionality/src/routes/notebook.rs) — Registra as rotas de mudanças, exclusão e conexão em tempo real do caderno e as rotas públicas de pacotes offline e revisões.
    - `handlers/`
      - [mod.rs](../../services/backend/crates/functionality/src/handlers/mod.rs) — Agrupa os handlers HTTP de contas, catálogo, área editorial, acervo e caderno.
      - `accounts/`
        - [mod.rs](../../services/backend/crates/functionality/src/handlers/accounts/mod.rs) — Agrupa os handlers HTTP de contas, fatores, gestão, política de acesso, recuperação, cadastro, identidade do site e estudante.
        - `account/`
          - [mod.rs](../../services/backend/crates/functionality/src/handlers/accounts/account/mod.rs) — Agrupa os handlers da conta editorial para login, sessão atual e saída.
          - [login.rs](../../services/backend/crates/functionality/src/handlers/accounts/account/login.rs) — Recebe o login editorial com limite de tentativas e verificação do hash da conta e troca a senha da conta editorial, encaminhando a troca ao fluxo do estudante quando a sessão é delegada.
          - [session.rs](../../services/backend/crates/functionality/src/handlers/accounts/account/session.rs) — Responde a sessão editorial atual e encerra a sessão na saída, revogando-a com auditoria no mesmo lote ou delegando ao logout do estudante.
        - `factors/`
          - [mod.rs](../../services/backend/crates/functionality/src/handlers/accounts/factors/mod.rs) — Agrupa os handlers de cadastro, login e gestão dos fatores de autenticação.
          - [enrollment.rs](../../services/backend/crates/functionality/src/handlers/accounts/factors/enrollment.rs) — Exige senha e, quando já há um fator ativo, uma verificação recente antes de cadastrar outro.
          - [login.rs](../../services/backend/crates/functionality/src/handlers/accounts/factors/login.rs) — Aceita a verificação de uma sessão pendente por TOTP ou passkey e promove a sessão à etapa completa.
          - [manage.rs](../../services/backend/crates/functionality/src/handlers/accounts/factors/manage.rs) — Lista os fatores da conta e protege a remoção com verificação recente e reautenticação por senha. Oferece aos demais handlers de fatores a leitura do pedido, a reautenticação e o fechamento das outras sessões.
        - `management/`
          - [mod.rs](../../services/backend/crates/functionality/src/handlers/accounts/management/mod.rs) — Agrupa os handlers administrativos de contas, políticas de acesso e listagem de estudantes.
          - [accounts.rs](../../services/backend/crates/functionality/src/handlers/accounts/management/accounts.rs) — Cadastra e altera a disponibilidade de contas com sessão editorial e auditoria.
          - [policies.rs](../../services/backend/crates/functionality/src/handlers/accounts/management/policies.rs) — Expõe as preferências salvas e bloqueia alterações das opções definidas pelo ambiente. Exige um administrador elegível para restringir o acervo e valida o transporte antes de ativar a confirmação.
          - [read.rs](../../services/backend/crates/functionality/src/handlers/accounts/management/read.rs) — Lista as contas de estudantes para o administrador com busca por e-mail e paginação, sem expor credenciais.
        - `policy/` — Descrito em [Acesso de estudantes](students.md).
        - `recovery/`
          - [mod.rs](../../services/backend/crates/functionality/src/handlers/accounts/recovery/mod.rs) — Agrupa os handlers de solicitação, opções de verificação e conclusão da recuperação de senha.
          - [options.rs](../../services/backend/crates/functionality/src/handlers/accounts/recovery/options.rs) — Informa o método de verificação para um link válido e emite opções WebAuthn quando a conta só usa passkey.
          - [request.rs](../../services/backend/crates/functionality/src/handlers/accounts/recovery/request.rs) — Solicita envio em segundo plano, limita tentativas e preserva a privacidade do cadastro. Só lê o nome curto do site para o assunto quando o link foi gravado.
          - [reset.rs](../../services/backend/crates/functionality/src/handlers/accounts/recovery/reset.rs) — Grava a senha e a prova do fator no mesmo lote D1 e depende do link ativo até a conclusão.
        - `registration/`
          - [mod.rs](../../services/backend/crates/functionality/src/handlers/accounts/registration/mod.rs) — Agrupa os handlers públicos de cadastro e confirmação de e-mail.
          - [accounts.rs](../../services/backend/crates/functionality/src/handlers/accounts/registration/accounts.rs) — Confere origem, limites e política de cadastro, incluindo a abertura pelo ambiente, antes de aceitar a solicitação sem expor contas existentes.
          - [verification.rs](../../services/backend/crates/functionality/src/handlers/accounts/registration/verification.rs) — Limita tentativas, aceita reenvio sem revelar a existência da conta e confirma códigos válidos.
        - `site/`
          - [mod.rs](../../services/backend/crates/functionality/src/handlers/accounts/site/mod.rs) — Agrupa os handlers da identidade do site e da entrega de ícones.
          - [icon.rs](../../services/backend/crates/functionality/src/handlers/accounts/site/icon.rs) — Entrega sem sessão só os ícones registrados, com o tipo, a ETag do conteúdo, cache imutável, sandbox, `304` para revalidações e HEAD sem corpo.
          - [identity.rs](../../services/backend/crates/functionality/src/handlers/accounts/site/identity.rs) — Responde a leitura pública com cache compartilhado de 60 segundos, ETag e `304` e exige administrador, origem, CSRF e JSON na gestão antes de validar e gravar a alteração.
        - `student/` — Descrito em [Acesso de estudantes](students.md).
      - `catalog/`
        - [mod.rs](../../services/backend/crates/functionality/src/handlers/catalog/mod.rs) — Agrupa os handlers HTTP do catálogo de estudo: treinos e simulados, banco de questões e provas, aulas e trilhas e a oficina de redação.
        - `practice/`
          - [mod.rs](../../services/backend/crates/functionality/src/handlers/catalog/practice/mod.rs) — Agrupa os handlers das aferições de aula e dos simulados.
          - [assessments.rs](../../services/backend/crates/functionality/src/handlers/catalog/practice/assessments.rs) — Entrega a aferição de três itens de uma aula sem gabarito nem explicação e corrige o envio do estudante contra a versão vigente.
          - [simulations.rs](../../services/backend/crates/functionality/src/handlers/catalog/practice/simulations.rs) — Sorteia de 1 a 60 questões conforme banca e assunto, entrega cada item com a revisão de correção e sem gabarito e corrige as respostas enviadas.
        - `questions/`
          - [mod.rs](../../services/backend/crates/functionality/src/handlers/catalog/questions/mod.rs) — Agrupa os handlers do banco: provas, questões e a posição da questão na sequência.
          - [exams.rs](../../services/backend/crates/functionality/src/handlers/catalog/questions/exams.rs) — Lista as provas com filtros, busca e facetas em cache e entrega o detalhe da prova com os metadados públicos e a página de questões do caderno.
          - [items.rs](../../services/backend/crates/functionality/src/handlers/catalog/questions/items.rs) — Interpreta parâmetros de lista e detalhe, inclusive o caderno, e entrega a página de questões com as facetas em cache e o detalhe publicado de cada questão.
          - [sequence.rs](../../services/backend/crates/functionality/src/handlers/catalog/questions/sequence.rs) — Localiza a questão no caderno da prova ou na lista filtrada e devolve a posição, o total e os vizinhos com a página de cada um.
        - `study/`
          - [mod.rs](../../services/backend/crates/functionality/src/handlers/catalog/study/mod.rs) — Agrupa os handlers de cursos, aulas e trilhas de treino.
          - [courses.rs](../../services/backend/crates/functionality/src/handlers/catalog/study/courses.rs) — Entrega o detalhe público de um curso com etapas e complementos e recusa o curso das estratégias, que pertence aos treinos.
          - [lessons.rs](../../services/backend/crates/functionality/src/handlers/catalog/study/lessons.rs) — Lista aulas ou estratégias conforme a rota, com facetas em cache por escopo, e entrega o detalhe por ID ou pelo endereço de curso e aula sem cruzar os dois escopos.
          - [tracks.rs](../../services/backend/crates/functionality/src/handlers/catalog/study/tracks.rs) — Lista as trilhas de treino, entrega uma trilha com as etapas e suas atividades ordenadas e sorteia o treino surpresa de um curso.
        - `writing/`
          - [mod.rs](../../services/backend/crates/functionality/src/handlers/catalog/writing/mod.rs) — Agrupa os handlers da oficina de redação.
          - [works.rs](../../services/backend/crates/functionality/src/handlers/catalog/writing/works.rs) — Monta listas, com as facetas de propostas e modelos, e detalhes das coleções e lê totais e itens recentes da oficina em um lote. Só entrega propostas verificadas, acompanhadas das mídias citadas.
      - `editor/`
        - [mod.rs](../../services/backend/crates/functionality/src/handlers/editor/mod.rs) — Agrupa os handlers editoriais de acervo transferível, mutações e consulta de registros.
        - `archive/`
          - [mod.rs](../../services/backend/crates/functionality/src/handlers/editor/archive/mod.rs) — Reúne os handlers do acervo transferível: plano de exportação, download de volumes e importação de pacotes.
          - [download.rs](../../services/backend/crates/functionality/src/handlers/editor/archive/download.rs) — Autoriza a equipe, valida seção, volume e revisão da exportação e entrega o volume em TAR.GZ com registros e mídia. Confere a revisão de novo antes de responder.
          - [import.rs](../../services/backend/crates/functionality/src/handlers/editor/archive/import.rs) — Valida sessão e arquivo enviado, restaura as seções do manifesto e devolve o recibo com `createdAreas`.
          - [plan.rs](../../services/backend/crates/functionality/src/handlers/editor/archive/plan.rs) — Autoriza a equipe e devolve o plano de exportação com a revisão do acervo, os volumes de cada seção escolhida e os totais de registros.
        - `mutation/`
          - [mod.rs](../../services/backend/crates/functionality/src/handlers/editor/mutation/mod.rs) — Reúne os handlers que criam, editam e excluem registros editoriais e enviam mídia.
          - [remove.rs](../../services/backend/crates/functionality/src/handlers/editor/mutation/remove.rs) — Exclui um registro editorial após conferir revisão e dependentes, removendo no mesmo lote seus filhos, vínculos derivados e a revisão editorial, com auditoria.
          - [save.rs](../../services/backend/crates/functionality/src/handlers/editor/mutation/save.rs) — Cria ou atualiza um registro editorial: localiza o identificador e o registro anterior, prepara o lote protegido, grava a auditoria e devolve o registro salvo.
          - [upload.rs](../../services/backend/crates/functionality/src/handlers/editor/mutation/upload.rs) — Recebe uma imagem da equipe, valida formato, chave e texto alternativo, escreve os bytes no R2 sob reserva e registra o ativo no D1 com auditoria.
        - `records/`
          - [mod.rs](../../services/backend/crates/functionality/src/handlers/editor/records/mod.rs) — Reúne os handlers de leitura editorial: listagem, detalhe, histórico e revisão de dicas.
          - [history.rs](../../services/backend/crates/functionality/src/handlers/editor/records/history.rs) — Pagina e filtra o histórico de alterações para usuários com permissão administrativa.
          - [listing.rs](../../services/backend/crates/functionality/src/handlers/editor/records/listing.rs) — Pagina e filtra os registros de uma seção editorial e devolve os itens decodificados com o total de páginas.
          - [read.rs](../../services/backend/crates/functionality/src/handlers/editor/records/read.rs) — Identifica a seção editorial pelo caminho da requisição e devolve o detalhe de um registro, também usado como resposta das gravações.
          - [review.rs](../../services/backend/crates/functionality/src/handlers/editor/records/review.rs) — Valida até duas dicas de até 500 caracteres e as grava na questão com controle de revisão e auditoria.
      - `library/`
        - [mod.rs](../../services/backend/crates/functionality/src/handlers/library/mod.rs) — Agrupa os handlers do acervo: painel e busca, resumo e saúde, mídias e seções do site, cuja guarda fica pública para o roteador.
        - [discovery.rs](../../services/backend/crates/functionality/src/handlers/library/discovery.rs) — Atende o painel público e a busca multirrecurso conforme as seções visíveis para quem pede, zera os totais das seções ocultas e rotula cada resultado com o nome da área.
        - [home.rs](../../services/backend/crates/functionality/src/handlers/library/home.rs) — Entrega o resumo do acervo com bancas, assuntos, anos, áreas e totais sem as seções ocultas, a lista de instituições e a verificação de saúde do D1 e do R2.
        - [media.rs](../../services/backend/crates/functionality/src/handlers/library/media.rs) — Localiza a mídia pela chave e serve o objeto R2 inteiro numa leitura simples ou passa pelo fluxo condicional quando há validadores ou intervalo.
        - [sections.rs](../../services/backend/crates/functionality/src/handlers/library/sections.rs) — Guarda as rotas das seções ocultas com a abertura para a equipe, responde `GET /api/sections` sem sessão e com cache curto, lista as seções ao administrador e grava cada mudança efetiva com a guarda de estado e a auditoria `hide` ou `show` no mesmo lote.
      - `notebook/`
        - [mod.rs](../../services/backend/crates/functionality/src/handlers/notebook/mod.rs) — Agrupa os handlers do caderno em tempo real, dos pacotes offline e da sincronização.
        - `live/`
          - [mod.rs](../../services/backend/crates/functionality/src/handlers/notebook/live/mod.rs) — Expõe o handler que abre a conexão em tempo real do caderno.
          - [socket.rs](../../services/backend/crates/functionality/src/handlers/notebook/live/socket.rs) — Atende `GET /api/notebook/live` e confere sessão completa, pedido de WebSocket, origem e a conta esperada no cabeçalho `X-Atlas-Student` e no parâmetro `student`. Entrega a conexão à sala da conta com a aba, a sessão e o vencimento.
        - `offline/`
          - [mod.rs](../../services/backend/crates/functionality/src/handlers/notebook/offline/mod.rs) — Expõe os handlers públicos de pacotes offline e de revisões.
          - [packages.rs](../../services/backend/crates/functionality/src/handlers/notebook/offline/packages.rs) — Lista os pacotes offline e entrega cada pacote com a aula e as questões disponíveis. Oculta os exemplos cujas questões não fazem parte do pacote.
          - [reviews.rs](../../services/backend/crates/functionality/src/handlers/notebook/offline/reviews.rs) — Atende `GET /api/reviews` e agrupa por habilidade até 12 questões elegíveis para revisão, opcionalmente restritas ao assunto da questão pedida.
        - `sync/`
          - [mod.rs](../../services/backend/crates/functionality/src/handlers/notebook/sync/mod.rs) — Expõe os handlers de leitura, gravação e exclusão do caderno e a marcação privada das respostas.
          - [cache.rs](../../services/backend/crates/functionality/src/handlers/notebook/sync/cache.rs) — Marca as respostas do caderno como privadas, sem armazenamento em cache e variando pelo cookie.
          - [erase.rs](../../services/backend/crates/functionality/src/handlers/notebook/sync/erase.rs) — Atende `DELETE /api/notebook` com origem e sessão, apaga o caderno com exclusões e avisa os outros aparelhos.
          - [pull.rs](../../services/backend/crates/functionality/src/handlers/notebook/sync/pull.rs) — Atende `GET /api/notebook/changes` e devolve uma página de mudanças a partir do cursor, recusando cursores anteriores à última limpeza.
          - [push.rs](../../services/backend/crates/functionality/src/handlers/notebook/sync/push.rs) — Atende `POST /api/notebook/changes` com origem, JSON e sessão, cifra e grava o lote e devolve gravados e conflitos. Avisa a sala da conta quando o cursor avança.

</details>

<details>
<summary>Crate functionality: serviços</summary>

- `crates/functionality/`
  - `src/`
    - `services/`
      - [mod.rs](../../services/backend/crates/functionality/src/services/mod.rs) — Agrupa as regras de negócio de contas, catálogo, área editorial, acervo e caderno.
      - `accounts/`
        - [mod.rs](../../services/backend/crates/functionality/src/services/accounts/mod.rs) — Agrupa as regras de negócio de contas: acesso, cerimônias WebAuthn, entrega de e-mails, cadastro, limites, passkeys, senhas, políticas, recuperação, sessões, identidade do site e TOTP.
        - `access/`
          - [mod.rs](../../services/backend/crates/functionality/src/services/accounts/access/mod.rs) — Valida os cookies de sessão e, em mutações, exige origem válida e o token CSRF vinculado à sessão. Expõe também o reconhecimento da equipe usado pelas seções ocultas.
          - `delegated.rs` — Descrito em [Acesso de estudantes](students.md).
          - [identity.rs](../../services/backend/crates/functionality/src/services/accounts/access/identity.rs) — Representa a identidade editorial, monta o resumo de sessão e prepara auditoria condicionada a sessão ainda ativa. Os testes conferem que a troca de senha só é gravada para a sessão ativa de uma conta habilitada.
          - [origin.rs](../../services/backend/crates/functionality/src/services/accounts/access/origin.rs) — Compara a origem HTTP com `WEB_ORIGIN` ou com a origem do endereço recebido na operação. Os testes conferem esquema, host e porta, o controle pela origem configurada, a recusa de origens configuradas com caminho e o HTTP só no loopback.
        - `ceremony/`
          - [mod.rs](../../services/backend/crates/functionality/src/services/accounts/ceremony/mod.rs) — Constrói o verificador WebAuthn com a origem esperada e verificação de usuário obrigatória e expõe a geração de opções, o cadastro e a verificação de asserções.
          - [assertion.rs](../../services/backend/crates/functionality/src/services/accounts/ceremony/assertion.rs) — Restaura a credencial salva e verifica a asserção WebAuthn contra o desafio, o aluno e a origem, devolvendo o contador e os indicadores de backup atualizados. Os testes conferem registros antigos e a exigência de conta, origem, desafio e assinatura.
          - [options.rs](../../services/backend/crates/functionality/src/services/accounts/ceremony/options.rs) — Gera os desafios e as opções de cadastro, confirmação, login e recuperação.
          - [registration.rs](../../services/backend/crates/functionality/src/services/accounts/ceremony/registration.rs) — Valida a atestação e extrai a chave pública COSE e o identificador da credencial.
          - [response.rs](../../services/backend/crates/functionality/src/services/accounts/ceremony/response.rs) — Lê o envelope WebAuthn do navegador e converte os campos base64url.
        - `delivery/`
          - [mod.rs](../../services/backend/crates/functionality/src/services/accounts/delivery/mod.rs) — Bloqueia a criação se a política exigir confirmação e faltar configuração. Falhas de entrega preservam a conta pendente para reenvio. Lê o nome curto do site para o assunto da confirmação.
          - [email.rs](../../services/backend/crates/functionality/src/services/accounts/delivery/email.rs) — Valida remetente e domínio e envia links de confirmação e recuperação pelo binding de e-mail do Worker, com o nome curto do site no assunto.
          - [settings.rs](../../services/backend/crates/functionality/src/services/accounts/delivery/settings.rs) — Confere o endereço do remetente e a origem HTTPS usada pelos links de confirmação e recuperação. Os testes conferem a exigência de caixa postal e de origem HTTPS exata.
        - `enrollment/`
          - [mod.rs](../../services/backend/crates/functionality/src/services/accounts/enrollment/mod.rs) — Agrupa as regras de políticas de acesso, recuperação, cargos e estado da redefinição de senha.
          - [policies.rs](../../services/backend/crates/functionality/src/services/accounts/enrollment/policies.rs) — Valida a alteração parcial das políticas de acesso, cadastro e confirmação de e-mail, aceitando só valores booleanos nos campos conhecidos.
          - [recovery.rs](../../services/backend/crates/functionality/src/services/accounts/enrollment/recovery.rs) — Informa se a recuperação por e-mail está disponível e recusa com `503` quando falta a configuração de entrega.
          - [roles.rs](../../services/backend/crates/functionality/src/services/accounts/enrollment/roles.rs) — Valida cargos e alterações parciais nas contas geridas pelo administrador.
          - [state.rs](../../services/backend/crates/functionality/src/services/accounts/enrollment/state.rs) — Resolve a conta pelo hash do link, prioriza TOTP e retesta o estado da conta e dos fatores antes da troca.
        - `limits/`
          - [mod.rs](../../services/backend/crates/functionality/src/services/accounts/limits/mod.rs) — Expõe o limitador de tentativas e a limpeza periódica dos contadores com seu agendamento.
          - [counters.rs](../../services/backend/crates/functionality/src/services/accounts/limits/counters.rs) — Define os tetos por rede, por par de usuário e rede e por usuário, as consultas dos contadores por janela de dez minutos, a chave de cada ator e a poda dos contadores vencidos. Os testes conferem que a janela ativa é preservada e só os contadores vencidos são removidos.
          - [limiter.rs](../../services/backend/crates/functionality/src/services/accounts/limits/limiter.rs) — `Limiter` abre a janela, recusa com `429 RATE_LIMIT` o ator que chegou ao teto e registra só as falhas, ou todo pedido nas rotas que enviam e-mail.
        - `passkey/`
          - [mod.rs](../../services/backend/crates/functionality/src/services/accounts/passkey/mod.rs) — Seleciona as credenciais de um aluno e expõe as cerimônias de cadastro e login por passkey e a validação da origem.
          - [enrollment.rs](../../services/backend/crates/functionality/src/services/accounts/passkey/enrollment.rs) — Confere a criação da passkey e grava a credencial somente depois de validar uma asserção assinada de posse.
          - [login.rs](../../services/backend/crates/functionality/src/services/accounts/passkey/login.rs) — Verifica um desafio de login e atualiza o contador da credencial com controle de concorrência.
          - [origin.rs](../../services/backend/crates/functionality/src/services/accounts/passkey/origin.rs) — Valida a origem explícita, delimita a exceção de loopback local e deriva o identificador WebAuthn. Os testes conferem a exceção de loopback e a coincidência com o host pedido.
        - `password/`
          - [mod.rs](../../services/backend/crates/functionality/src/services/accounts/password/mod.rs) — Expõe a verificação de credenciais, o tipo para estabelecer uma nova senha e o tamanho máximo aceito.
          - [hash.rs](../../services/backend/crates/functionality/src/services/accounts/password/hash.rs) — Confere credenciais existentes com Argon2, simula a verificação quando a conta falta e cria hashes com salt aleatório para novas senhas aprovadas. Os testes conferem o salt e a verificação da conta existente.
          - [policy.rs](../../services/backend/crates/functionality/src/services/accounts/password/policy.rs) — Valida localmente comprimento, valores previsíveis e coincidência com a identificação ao estabelecer senhas. Os testes conferem a recusa de valores previsíveis e a aceitação de Unicode.
        - `policy/` — Descrito em [Acesso de estudantes](students.md).
        - `recovery/`
          - [mod.rs](../../services/backend/crates/functionality/src/services/accounts/recovery/mod.rs) — Expõe os preparos e provas de recuperação sem criar uma sessão de login.
          - [challenge.rs](../../services/backend/crates/functionality/src/services/accounts/recovery/challenge.rs) — Vincula as opções WebAuthn à origem, ao estudante e ao link ativo e limita a validade do desafio.
          - [passkey.rs](../../services/backend/crates/functionality/src/services/accounts/recovery/passkey.rs) — Verifica a asserção ligada ao desafio de recuperação e prepara a conferência e atualização do contador no lote da troca.
          - [totp.rs](../../services/backend/crates/functionality/src/services/accounts/recovery/totp.rs) — Valida o código antes de preparar o consumo do passo TOTP que a recuperação compartilha com o login.
        - `session/` — Descrito em [Acesso de estudantes](students.md).
        - `site/`
          - [mod.rs](../../services/backend/crates/functionality/src/services/accounts/site/mod.rs) — Agrupa os campos, a imagem, o plano e as dimensões da alteração da identidade do site e oferece aos testes amostras de ícones.
          - [fields.rs](../../services/backend/crates/functionality/src/services/accounts/site/fields.rs) — Aceita só `name`, `shortName` e `icon`, apara e mede os nomes em caracteres, recusa caracteres de controle e lê `icon` como `null` ou `{upload}`. Os testes conferem os nomes, os campos aceitos e os planos que registram só o que muda.
          - [image.rs](../../services/backend/crates/functionality/src/services/accounts/site/image.rs) — Decodifica o base64 ou a data URL, limita o arquivo a 512 KB, reconhece PNG, WebP ou JPEG pelos bytes, exige um quadrado de 192 a 1024 pixels e nomeia o ícone pelo SHA-256. Os testes conferem formato, dimensões, tamanho e envios malformados.
          - [plan.rs](../../services/backend/crates/functionality/src/services/accounts/site/plan.rs) — Combina a alteração com a identidade atual e lista as entradas `update` ou `restore` de cada campo que realmente muda, sem reenviar o ícone já em uso.
          - [size.rs](../../services/backend/crates/functionality/src/services/accounts/site/size.rs) — Lê largura e altura do cabeçalho IHDR do PNG, do quadro SOF do JPEG, ignorando tabelas e bytes de preenchimento, e dos blocos VP8, VP8L e VP8X do WebP. Os testes conferem os quadros JPEG, as variantes WebP e a recusa de cabeçalhos truncados.
        - `totp/`
          - [mod.rs](../../services/backend/crates/functionality/src/services/accounts/totp/mod.rs) — Configura a inscrição, confere a confirmação e vincula o segredo TOTP ao aluno.
          - [code.rs](../../services/backend/crates/functionality/src/services/accounts/totp/code.rs) — Monta os dados para o autenticador e confere códigos RFC 6238 com tolerância de um intervalo. Os testes conferem o vetor SHA-1 da RFC truncado a seis dígitos.
          - [login.rs](../../services/backend/crates/functionality/src/services/accounts/totp/login.rs) — Confirma o código de login e grava atomicamente o passo TOTP para impedir repetição.
          - [secret.rs](../../services/backend/crates/functionality/src/services/accounts/totp/secret.rs) — Cifra os segredos TOTP com AES-GCM e os vincula à conta antes de persistir.
      - `catalog/`
        - [mod.rs](../../services/backend/crates/functionality/src/services/catalog/mod.rs) — Agrupa as regras do catálogo: provas, treinos e simulados, questões e estudo.
        - `exams/`
          - [mod.rs](../../services/backend/crates/functionality/src/services/catalog/exams/mod.rs) — Expõe a listagem de provas.
          - [listing.rs](../../services/backend/crates/functionality/src/services/catalog/exams/listing.rs) — Lista provas com os filtros, a busca por banca e ano e a ordem pedida.
          - [search.rs](../../services/backend/crates/functionality/src/services/catalog/exams/search.rs) — Reconhece bancas e anos na busca de provas e vincula os filtros ao inventário de edições.
        - `practice/`
          - [mod.rs](../../services/backend/crates/functionality/src/services/catalog/practice/mod.rs) — Agrupa as regras das aferições e dos simulados.
          - [answers.rs](../../services/backend/crates/functionality/src/services/catalog/practice/answers.rs) — Confere a versão da atividade, IDs enviados e alternativas válidas para calcular o resultado.
          - [form.rs](../../services/backend/crates/functionality/src/services/catalog/practice/form.rs) — Monta a aferição do estudo publicado com três itens manuais ou vinculados a questões verificadas e calcula sua versão.
          - [grading.rs](../../services/backend/crates/functionality/src/services/catalog/practice/grading.rs) — Corrige a aferição na ordem das respostas e só revela gabarito e explicação quando o estudante acerta pelo menos dois itens. Os testes conferem a ordem, a liberação do retorno e as recusas.
          - [scoring.rs](../../services/backend/crates/functionality/src/services/catalog/practice/scoring.rs) — Valida as respostas do simulado, indexa os gabaritos por questão e revisão e contabiliza os resultados na ordem das respostas. Os testes conferem o limite de 1 a 60 respostas e os campos de cada resposta.
        - `questions/`
          - [mod.rs](../../services/backend/crates/functionality/src/services/catalog/questions/mod.rs) — Expõe o detalhe das questões, a projeção dos metadados e a localização na sequência.
          - [content.rs](../../services/backend/crates/functionality/src/services/catalog/questions/content.rs) — Monta o detalhe publicado de uma ou várias questões com variante, alternativas, resolução, dicas, metadados públicos e mídias, com ou sem gabarito.
          - [metadata.rs](../../services/backend/crates/functionality/src/services/catalog/questions/metadata.rs) — Limita os metadados públicos a dicas, avisos e chaves de gabarito, fonte da resolução e contagem original da prova.
          - [sequence.rs](../../services/backend/crates/functionality/src/services/catalog/questions/sequence.rs) — Encontra a questão nas linhas numeradas e devolve a posição, o total e os vizinhos com a página de cada um. Os testes conferem as páginas e as pontas da seleção.
        - `study/`
          - [mod.rs](../../services/backend/crates/functionality/src/services/catalog/study/mod.rs) — Agrupa as regras de cursos, aulas, cronograma das trilhas e etapas.
          - [courses.rs](../../services/backend/crates/functionality/src/services/catalog/study/courses.rs) — Monta o curso com etapas, complementos e a soma dos minutos de leitura e calcula os vizinhos da aula na etapa ou nos complementos.
          - [lessons.rs](../../services/backend/crates/functionality/src/services/catalog/study/lessons.rs) — Resolve aula por endereço ou ID e junta suplemento público, navegação de curso e mídias. As rotas de aulas não abrem estratégias e as de estratégias não abrem aulas, que seguem a sequência própria.
          - [schedule.rs](../../services/backend/crates/functionality/src/services/catalog/study/schedule.rs) — Combina aulas-base da etapa com atividades persistidas e fornece a ordem de apresentação.
          - [stages.rs](../../services/backend/crates/functionality/src/services/catalog/study/stages.rs) — Distribui cartões pelas etapas conforme a ordem curricular, preservando a ordem e as aulas complementares.
      - `editor/`
        - [mod.rs](../../services/backend/crates/functionality/src/services/editor/mod.rs) — Agrupa os serviços editoriais de acervo, conteúdo, currículo, campos, importação, mídia e registros.
        - `archive/`
          - [mod.rs](../../services/backend/crates/functionality/src/services/editor/archive/mod.rs) — Reúne os serviços do acervo transferível: pacote, volumes, plano de exportação e descompactação.
          - [package.rs](../../services/backend/crates/functionality/src/services/editor/archive/package.rs) — Monta o TAR.GZ com manifesto, registros e mídia e calcula o tamanho de cada entrada com cabeçalho e preenchimento. Os testes conferem a ida e volta dos bytes e o tamanho informado.
          - [part.rs](../../services/backend/crates/functionality/src/services/editor/archive/part.rs) — Acumula registros e mídia em volumes limitados por quantidade e tamanho, descreve cada volume para download e recusa pacotes sem volumes acima dos limites. Os testes conferem os limites de cada volume.
          - [plan.rs](../../services/backend/crates/functionality/src/services/editor/archive/plan.rs) — Seleciona as seções exportáveis na ordem do acervo e percorre cada tabela para dividi-la em volumes. Os testes conferem a seleção e a ordem das seções.
          - [unpack.rs](../../services/backend/crates/functionality/src/services/editor/archive/unpack.rs) — Descompacta pacotes sob limites de tamanho e entradas, valida caminhos e duplicatas e confere o manifesto e o volume. Os testes conferem os limites dos pacotes sem volumes, o manifesto e o volume e a recusa de caminhos inseguros, duplicados ou sem manifesto.
        - `content/`
          - [mod.rs](../../services/backend/crates/functionality/src/services/editor/content/mod.rs) — Reúne as regras de conteúdo editorial: pergunta rápida, alternativas, ícones e resolução.
          - [check.rs](../../services/backend/crates/functionality/src/services/editor/content/check.rs) — Fixa as regras da pergunta rápida: enunciado, de 2 a 5 alternativas com letras de A em diante, resposta entre elas e explicação, sem outros campos. Também confere o `check` de um documento de estudo importado, e os testes cobrem limites, letras e resposta.
          - [choices.rs](../../services/backend/crates/functionality/src/services/editor/content/choices.rs) — Identifica edições nas alternativas, valida quantidade, letras distintas e conteúdo e exige que o gabarito objetivo seja uma das letras. Os testes conferem a regra do gabarito.
          - [icon.rs](../../services/backend/crates/functionality/src/services/editor/content/icon.rs) — Fixa as 26 chaves predefinidas, exige no máximo um ícone e aceita como imagem própria apenas PNG, JPEG ou WebP cadastrados. Os testes conferem o catálogo de chaves e cada recusa.
          - [solution.rs](../../services/backend/crates/functionality/src/services/editor/content/solution.rs) — Compara os dois formatos da resolução com o registro anterior e rejeita edições incompatíveis.
        - `curriculum/`
          - [mod.rs](../../services/backend/crates/functionality/src/services/editor/curriculum/mod.rs) — Expõe as regras curriculares aplicadas às categorias, disciplinas e etapas antes do lote.
          - [parent.rs](../../services/backend/crates/functionality/src/services/editor/curriculum/parent.rs) — Exige categoria cadastrada para a disciplina, com guarda no lote, e disciplina cadastrada para a etapa.
          - [rules.rs](../../services/backend/crates/functionality/src/services/editor/curriculum/rules.rs) — Aplica às categorias, disciplinas e etapas as regras de ícone, identificador e vínculo antes do lote.
          - [slug.rs](../../services/backend/crates/functionality/src/services/editor/curriculum/slug.rs) — Recusa identificador repetido, com escopo por disciplina nas etapas, e mantém fixo o identificador da categoria depois da criação.
        - `fields/`
          - [mod.rs](../../services/backend/crates/functionality/src/services/editor/fields/mod.rs) — Expõe a conversão de campos e a montagem das colunas validadas para leituras e gravações.
          - [columns.rs](../../services/backend/crates/functionality/src/services/editor/fields/columns.rs) — Valida tipo, formato e preenchimento de cada coluna, com mensagens para identificador e ícone predefinido.
          - [encoding.rs](../../services/backend/crates/functionality/src/services/editor/fields/encoding.rs) — Converte chaves persistidas para JSON do editor, restaura documentos e extrai texto para indexação.
          - [values.rs](../../services/backend/crates/functionality/src/services/editor/fields/values.rs) — Monta as colunas validadas da gravação, exige os campos essenciais na criação, aplica os padrões de descrição, posição e nível e deriva o texto pesquisável. Os testes conferem campos obrigatórios, mensagens de recusa e documentos persistidos.
        - `intake/`
          - [mod.rs](../../services/backend/crates/functionality/src/services/editor/intake/mod.rs) — Expõe ao importador a restauração das seções, o registro de imagens e categorias e a normalização das linhas.
          - [adoption.rs](../../services/backend/crates/functionality/src/services/editor/intake/adoption.rs) — Adota instituições e categorias já cadastradas pelo identificador, confere as imagens do acervo e cria as categorias provisórias que faltam.
          - [ledger.rs](../../services/backend/crates/functionality/src/services/editor/intake/ledger.rs) — Anota as imagens e categorias do pacote, valida os ícones e a pergunta rápida dos documentos de estudo com as regras da edição e aponta as áreas que ainda não têm categoria. Os testes conferem essas recusas e as categorias provisórias.
          - [normalize.rs](../../services/backend/crates/functionality/src/services/editor/intake/normalize.rs) — Converte chaves importadas para o esquema persistido e aplica valores históricos compatíveis e IDs estáveis. Os testes conferem as colunas aceitas, a data, o ID derivado e a recusa de linhas sem identidade.
          - [restoration.rs](../../services/backend/crates/functionality/src/services/editor/intake/restoration.rs) — Percorre as seções do volume, prepara as gravações de cada linha e confirma o lote com a auditoria e as categorias criadas.
        - `media/`
          - [mod.rs](../../services/backend/crates/functionality/src/services/editor/media/mod.rs) — Expõe a validação de mídia, o pacote de objetos da exportação, a publicação de mídia importada e a coleta de envios abandonados.
          - [bundle.rs](../../services/backend/crates/functionality/src/services/editor/media/bundle.rs) — Lê as linhas de um volume dentro do limite de tamanho e reúne os objetos R2 correspondentes, conferindo o tamanho de cada um.
          - [cleanup.rs](../../services/backend/crates/functionality/src/services/editor/media/cleanup.rs) — Percorre os envios vencidos, marca como abandonados os recentes e apaga do R2 os objetos abandonados que nenhum ativo usa.
          - [source.rs](../../services/backend/crates/functionality/src/services/editor/media/source.rs) — Valida chaves públicas de mídia e identifica formatos de imagem pelos bytes enviados. Os testes conferem as assinaturas aceitas e as chaves recusadas.
          - [stage.rs](../../services/backend/crates/functionality/src/services/editor/media/stage.rs) — Valida a chave e o tamanho da mídia importada, escreve os bytes no R2 sob reserva e devolve as gravações que a publicam.
        - `records/`
          - [mod.rs](../../services/backend/crates/functionality/src/services/editor/records/mod.rs) — Expõe a preparação do lote de gravação de um registro editorial.
          - [lesson.rs](../../services/backend/crates/functionality/src/services/editor/records/lesson.rs) — Leva o documento de estudo ao novo identificador da aula e monta as instruções que gravam, removem ou criam a pergunta rápida no lote da aula.
          - [prepare.rs](../../services/backend/crates/functionality/src/services/editor/records/prepare.rs) — Prepara o lote de gravação de um registro: valida os campos, aplica transcrição, vínculos e regras curriculares, protege a revisão e acrescenta as gravações de questões e aulas.
          - [question.rs](../../services/backend/crates/functionality/src/services/editor/records/question.rs) — Valida o gabarito, as alternativas e a resolução da questão e acrescenta suas gravações ao lote editorial.
          - [transcription.rs](../../services/backend/crates/functionality/src/services/editor/records/transcription.rs) — Marca a transcrição de questões e redações como pendente quando o conteúdo muda e como verificada quando a equipe confirma sem alterações.
      - `library/`
        - [mod.rs](../../services/backend/crates/functionality/src/services/library/mod.rs) — Agrupa as regras do acervo: entrega de mídias, descoberta, saúde e seções do site.
        - [delivery.rs](../../services/backend/crates/functionality/src/services/library/delivery.rs) — Serve o objeto R2 em fluxo com cabeçalhos de cache e segurança e responde a HEAD, validadores condicionais e intervalos.
        - [discovery.rs](../../services/backend/crates/functionality/src/services/library/discovery.rs) — Carrega os destaques e as trilhas das seções visíveis, monta o plano do dia e rotula resultados com o nome da área.
        - [health.rs](../../services/backend/crates/functionality/src/services/library/health.rs) — Verifica a leitura do D1 e consulta metadados do R2. Marca a dependência indisponível para os logs opcionais.
        - [sections.rs](../../services/backend/crates/functionality/src/services/library/sections.rs) — Valida a alteração parcial de seções enviada pelo administrador e zera os totais das seções ocultas. Os testes conferem as chaves aceitas e os corpos recusados.
      - `notebook/`
        - [mod.rs](../../services/backend/crates/functionality/src/services/notebook/mod.rs) — Agrupa as regras do caderno em tempo real, dos registros e da sincronização.
        - `live/`
          - [mod.rs](../../services/backend/crates/functionality/src/services/notebook/live/mod.rs) — Expõe os avisos à sala da conta e inclui a sala e as regras de mensagem do caderno em tempo real.
          - [message.rs](../../services/backend/crates/functionality/src/services/notebook/live/message.rs) — Valida o identificador da aba, monta o aviso `changed` e decide envio, silêncio, resposta ao batimento ou encerramento de cada conexão. Os testes conferem o aviso, o silêncio na aba de origem, o batimento, a revogação e o formato do identificador.
          - [room.rs](../../services/backend/crates/functionality/src/services/notebook/live/room.rs) — Implementa o Durable Object `NotebookRoom` com WebSockets hibernáveis, resposta automática ao batimento, repasse do cursor e alarme de vencimento da sessão.
          - [signal.rs](../../services/backend/crates/functionality/src/services/notebook/live/signal.rs) — Localiza a sala da conta, valida o identificador da aba e avisa mudanças ou fecha conexões da sala em segundo plano.
        - `records/`
          - [mod.rs](../../services/backend/crates/functionality/src/services/notebook/records/mod.rs) — Expõe a validação das mudanças, o relógio e a cifra dos registros do caderno.
          - [change.rs](../../services/backend/crates/functionality/src/services/notebook/records/change.rs) — Valida identificador, coleção, versão-base, exclusão e tamanho de cada registro e recusa lotes grandes ou repetidos. Os testes conferem registros novos, exclusões, campos inválidos e limites do lote.
          - [clock.rs](../../services/backend/crates/functionality/src/services/notebook/records/clock.rs) — Fornece o instante atual em milissegundos para gravar os registros.
          - [locker.rs](../../services/backend/crates/functionality/src/services/notebook/records/locker.rs) — Cifra e abre o conteúdo com `ATLAS_NOTEBOOK_KEY` e o contexto da conta e do registro e monta o registro público. Os testes conferem que o conteúdo só abre para a mesma conta e registro e que uma chave inválida torna o caderno indisponível.
        - `sync/`
          - [mod.rs](../../services/backend/crates/functionality/src/services/notebook/sync/mod.rs) — Expõe o controle de acesso e as regras de leitura e gravação da sincronização do caderno.
          - [access.rs](../../services/backend/crates/functionality/src/services/notebook/sync/access.rs) — Exige sessão completa com `SESSION_REQUIRED` e recusa com `OWNER_MISMATCH` a conta esperada que difere da sessão. Os testes conferem as contas aceitas e recusadas.
          - [pull.rs](../../services/backend/crates/functionality/src/services/notebook/sync/pull.rs) — Interpreta o cursor, recusa com `CURSOR_EXPIRED` o cursor anterior à limpeza e monta a página de mudanças limitada por quantidade e bytes. Os testes conferem a paginação, o limite de bytes e o formato do cursor.
          - [push.rs](../../services/backend/crates/functionality/src/services/notebook/sync/push.rs) — Cifra o lote para gravação, separa gravados e conflitos, confirma repetições e calcula o maior cursor a anunciar. Os testes conferem gravações, versões desatualizadas e pedidos repetidos.

</details>

<details>
<summary>Crate functionality: consultas</summary>

- `crates/functionality/`
  - `src/`
    - `queries/`
      - [mod.rs](../../services/backend/crates/functionality/src/queries/mod.rs) — Agrupa as consultas D1 de contas, catálogo, área editorial, acervo e caderno e inclui o carregador de esquema dos testes.
      - `accounts/`
        - [mod.rs](../../services/backend/crates/functionality/src/queries/accounts/mod.rs) — Agrupa as consultas D1 de contas, cadastro, fatores, gestão, identidade do site e estudante.
        - `account/`
          - [mod.rs](../../services/backend/crates/functionality/src/queries/accounts/account/mod.rs) — Expõe a consulta de credenciais da conta editorial.
          - [credentials.rs](../../services/backend/crates/functionality/src/queries/accounts/account/credentials.rs) — Busca a conta editorial ativa pelo nome sem diferenciar maiúsculas e confere o hash da senha, com verificação simulada quando a conta não existe.
        - `enrollment/`
          - [mod.rs](../../services/backend/crates/functionality/src/queries/accounts/enrollment/mod.rs) — Agrupa a limpeza dos registros vencidos e a emissão dos códigos de confirmação e recuperação.
          - [cleanup.rs](../../services/backend/crates/functionality/src/queries/accounts/enrollment/cleanup.rs) — Remove em lotes limitados os links de recuperação, as confirmações de e-mail e as sessões de estudante vencidos.
          - [token.rs](../../services/backend/crates/functionality/src/queries/accounts/enrollment/token.rs) — Emite códigos aleatórios, conserva apenas o hash e confere permissões antes de preparar o envio.
        - `factors/`
          - [mod.rs](../../services/backend/crates/functionality/src/queries/accounts/factors/mod.rs) — Expõe as consultas de tentativas, desafios, métodos e gestão dos fatores de autenticação.
          - [attempts.rs](../../services/backend/crates/functionality/src/queries/accounts/factors/attempts.rs) — Limita as tentativas por aluno em uma janela fixa, inclusive quando há várias sessões.
          - [challenge.rs](../../services/backend/crates/functionality/src/queries/accounts/factors/challenge.rs) — Grava os desafios de fator por sessão e finalidade com validade de cinco minutos e os consome uma única vez para a mesma sessão, aluno e origem. Os testes conferem o consumo dos desafios, dos passos TOTP e a janela de tentativas.
          - [management.rs](../../services/backend/crates/functionality/src/queries/accounts/factors/management.rs) — Lista os fatores e revisa inscrições e remoções no mesmo lote que revoga outras sessões.
          - [methods.rs](../../services/backend/crates/functionality/src/queries/accounts/factors/methods.rs) — Lista os métodos e as chaves de acesso do aluno e exige a confirmação recente de um fator antes das mudanças sensíveis.
        - `management/`
          - [mod.rs](../../services/backend/crates/functionality/src/queries/accounts/management/mod.rs) — Expõe as leituras administrativas de contas de estudantes.
          - [read.rs](../../services/backend/crates/functionality/src/queries/accounts/management/read.rs) — Define os campos administrativos da conta de estudante, busca uma conta pelo identificador e converte os indicadores numéricos em booleanos.
        - `site/`
          - [mod.rs](../../services/backend/crates/functionality/src/queries/accounts/site/mod.rs) — Agrupa a leitura, a gravação e o armazenamento de ícones da identidade do site.
          - [record.rs](../../services/backend/crates/functionality/src/queries/accounts/site/record.rs) — Lê a linha única com o lado do ícone, usa os valores padrão quando ela falta e entrega o nome curto aos e-mails, com o padrão quando a leitura falha.
          - [store.rs](../../services/backend/crates/functionality/src/queries/accounts/site/store.rs) — Grava o arquivo em `@atlas/site/icon/<chave>`, prefixo reservado que nenhuma chave de mídia alcança, com a soma SHA-256, e prepara o registro idempotente em `site_icons`.
          - [write.rs](../../services/backend/crates/functionality/src/queries/accounts/site/write.rs) — Prepara o lote que confere a versão atual da identidade, registra e envia o novo ícone, audita cada campo alterado e grava a nova identidade. Os testes conferem a migração, as restrições das tabelas, a proteção do ícone em uso, a guarda de concorrência e a limpeza de ícones antigos.
        - `student/`
          - [mod.rs](../../services/backend/crates/functionality/src/queries/accounts/student/mod.rs) — Agrupa as consultas de credenciais e de troca de senha do estudante.
          - [credentials.rs](../../services/backend/crates/functionality/src/queries/accounts/student/credentials.rs) — Busca o estudante pelo e-mail e confere o hash da senha e a disponibilidade da conta, com verificação simulada quando a conta não existe.
          - [password.rs](../../services/backend/crates/functionality/src/queries/accounts/student/password.rs) — Confere a senha atual na sessão ativa e prepara o lote que revalida a sessão, troca o hash, audita a troca pela equipe e revoga todas as sessões do estudante.
      - `catalog/`
        - [mod.rs](../../services/backend/crates/functionality/src/queries/catalog/mod.rs) — Agrupa as consultas D1 do catálogo: provas, facetas, treinos e simulados, questões, aulas e redação.
        - `exams/`
          - [mod.rs](../../services/backend/crates/functionality/src/queries/catalog/exams/mod.rs) — Expõe o detalhe, o filtro e a ordem da lista de provas, o cadastro de instituições e o filtro por banca.
          - [detail.rs](../../services/backend/crates/functionality/src/queries/catalog/exams/detail.rs) — Lê a prova do inventário e a página de questões visíveis do caderno, com número, código e página da variante, em um lote.
          - [listing.rs](../../services/backend/crates/functionality/src/queries/catalog/exams/listing.rs) — Monta o filtro de provas por ano, tipo, fase e banca, sem suplementos ocultos, e a ordem por ano conforme `sort`.
          - [search.rs](../../services/backend/crates/functionality/src/queries/catalog/exams/search.rs) — Lê o cadastro de instituições usado na busca e vincula o filtro de bancas ao inventário de edições.
        - `facets/`
          - [mod.rs](../../services/backend/crates/functionality/src/queries/catalog/facets/mod.rs) — Expõe as facetas de provas, aulas, questões e coleções de redação.
          - [exams.rs](../../services/backend/crates/functionality/src/queries/catalog/facets/exams.rs) — Conta as provas listadas por banca, ano, fase e tipo para montar os filtros de provas. Os testes conferem as contagens sem suplementos ocultos e a ordem pedida.
          - [lessons.rs](../../services/backend/crates/functionality/src/queries/catalog/facets/lessons.rs) — Conta aulas publicadas por categoria, formato e curso no escopo de aulas ou de estratégias, com nome e ícone da categoria, ícone de cada curso e a soma dos minutos de leitura. Os testes conferem os minutos de cada escopo e do curso.
          - [questions.rs](../../services/backend/crates/functionality/src/queries/catalog/facets/questions.rs) — Agrupa as questões verificadas antes de consultar bancas, assuntos e fases para montar os filtros do banco, com nome e ícone das categorias nas áreas e nos assuntos. Os testes conferem que facetas e listas ordenadas percorrem índices.
          - [writing.rs](../../services/backend/crates/functionality/src/queries/catalog/facets/writing.rs) — Conta as propostas verificadas por instituição e ano e os modelos por banca escrita, instituição e ano. Os testes conferem as contagens e a ordem `sort=oldest`.
        - `practice/`
          - [mod.rs](../../services/backend/crates/functionality/src/queries/catalog/practice/mod.rs) — Agrupa as consultas das aferições e dos simulados.
          - [assessments.rs](../../services/backend/crates/functionality/src/queries/catalog/practice/assessments.rs) — Lê a aferição do documento de estudo da aula e confirma a chave de gabarito de cada questão vinculada.
          - [simulations.rs](../../services/backend/crates/functionality/src/queries/catalog/practice/simulations.rs) — Sorteia questões de simulado por banca e assunto e lê a revisão de uma questão e os gabaritos das respostas enviadas.
        - `questions/`
          - [mod.rs](../../services/backend/crates/functionality/src/queries/catalog/questions/mod.rs) — Agrupa as consultas do banco: filtros, conteúdo, páginas e sequência das questões.
          - [cards.rs](../../services/backend/crates/functionality/src/queries/catalog/questions/cards.rs) — Monta o filtro de questões verificadas por banca, ano, tipo, dificuldade, área, fase, assunto, resolução e texto e a ordem conforme `sort`.
          - [content.rs](../../services/backend/crates/functionality/src/queries/catalog/questions/content.rs) — Consulta o detalhe publicado no caderno selecionado com enunciado, variante, alternativas, resolução e sucessor, com ou sem gabarito, para uma ou várias questões em lote.
          - [pages.rs](../../services/backend/crates/functionality/src/queries/catalog/questions/pages.rs) — Conta os resultados e seleciona a página de uma projeção filtrada, com a contagem agregada das questões verificadas quando não há filtros.
          - [sequence.rs](../../services/backend/crates/functionality/src/queries/catalog/questions/sequence.rs) — Numera a lista filtrada ou o caderno com `row_number()` e devolve a questão, seus vizinhos imediatos e o total.
        - `study/`
          - [mod.rs](../../services/backend/crates/functionality/src/queries/catalog/study/mod.rs) — Agrupa as consultas de cartões, cursos, aulas e trilhas.
          - [cards.rs](../../services/backend/crates/functionality/src/queries/catalog/study/cards.rs) — Filtra cartões de aulas publicadas, delimita estratégias e calcula a sequência própria delas.
          - [courses.rs](../../services/backend/crates/functionality/src/queries/catalog/study/courses.rs) — Consulta em um lote o curso com capa, ícone e categoria, as etapas da trilha homônima e as aulas dos módulos, dos vínculos editoriais e da ordem de estudo, com as etapas de cada aula.
          - [lessons.rs](../../services/backend/crates/functionality/src/queries/catalog/study/lessons.rs) — Localiza a aula por ID ou endereço, opcionalmente no curso indicado e no escopo de aulas ou de estratégias, com o conteúdo e o documento de estudo.
          - [tracks.rs](../../services/backend/crates/functionality/src/queries/catalog/study/tracks.rs) — Lê as trilhas, as etapas e as atividades com aula, questão ou proposta visíveis e sorteia aulas cuja aferição tem os três itens com gabarito para o treino surpresa.
        - `writing/`
          - [mod.rs](../../services/backend/crates/functionality/src/queries/catalog/writing/mod.rs) — Agrupa as consultas das coleções e das obras da oficina de redação.
          - [collection.rs](../../services/backend/crates/functionality/src/queries/catalog/writing/collection.rs) — Filtra e pagina cada coleção de redação por ano, instituição, banca e texto, com propostas restritas às verificadas.
          - [works.rs](../../services/backend/crates/functionality/src/queries/catalog/writing/works.rs) — Lê o repertório, o modelo ou a proposta por ID ou endereço e reúne em um lote os totais e os itens recentes da oficina.
      - `editor/`
        - [mod.rs](../../services/backend/crates/functionality/src/queries/editor/mod.rs) — Agrupa as consultas editoriais de acervo, conteúdo, mídia, registros e vínculos.
        - `archive/`
          - [mod.rs](../../services/backend/crates/functionality/src/queries/editor/archive/mod.rs) — Reúne as consultas do acervo transferível: exportação, projeção, restauração e filhos das questões.
          - [children.rs](../../services/backend/crates/functionality/src/queries/editor/archive/children.rs) — Restaura alternativas e resolução pertencentes a uma questão importada.
          - [export.rs](../../services/backend/crates/functionality/src/queries/editor/archive/export.rs) — Lê e confere a revisão do acervo exportável e monta as consultas de tamanho, linhas e divisão em volumes de cada tabela.
          - [projection.rs](../../services/backend/crates/functionality/src/queries/editor/archive/projection.rs) — Especifica a ordenação e a serialização em JSON das linhas transferíveis, incluindo alternativas e resoluções de questões e o caminho da mídia.
          - [restore.rs](../../services/backend/crates/functionality/src/queries/editor/archive/restore.rs) — Monta as instruções de atualização e inserção das linhas importadas, as consultas de imagens e categorias existentes e a criação de categorias provisórias. Os testes conferem a ida e volta de categorias e ícones e a compatibilidade com pacotes antigos.
        - `content/`
          - [mod.rs](../../services/backend/crates/functionality/src/queries/editor/content/mod.rs) — Reúne as consultas de conteúdo editorial: regras curriculares, ícones, aulas e questões.
          - [curriculum.rs](../../services/backend/crates/functionality/src/queries/editor/content/curriculum.rs) — Fornece as consultas de existência de categoria e disciplina e de identificador repetido, além da atualização da ordem de estudo quando a disciplina muda de identificador.
          - [icon.rs](../../services/backend/crates/functionality/src/queries/editor/content/icon.rs) — Consulta o tipo de mídia da imagem usada como ícone.
          - [lesson.rs](../../services/backend/crates/functionality/src/queries/editor/content/lesson.rs) — Fornece as consultas que leem, gravam, criam, renomeiam e removem a pergunta rápida no documento de estudo da aula. Os testes conferem a escolha do documento, a criação única, a renomeação e a exclusão.
          - [question.rs](../../services/backend/crates/functionality/src/queries/editor/content/question.rs) — Monta as substituições de alternativas e resolução com os vínculos de mídia e o indicador de resolução.
        - `media/`
          - [mod.rs](../../services/backend/crates/functionality/src/queries/editor/media/mod.rs) — Reúne as consultas de mídia editorial: journal de envios, coleta, publicação de importações e registro de envios.
          - [cleanup.rs](../../services/backend/crates/functionality/src/queries/editor/media/cleanup.rs) — Fornece as consultas que selecionam envios vencidos, marcam envios abandonados, confirmam que o objeto não está em uso e apagam o registro do envio.
          - [journal.rs](../../services/backend/crates/functionality/src/queries/editor/media/journal.rs) — Reserva chaves físicas provisórias e marca ativos retirados para a coleta posterior, com a busca de referências dividida dentro do limite de termos do D1.
          - [staging.rs](../../services/backend/crates/functionality/src/queries/editor/media/staging.rs) — Publica a mídia importada a partir do local provisório, condicionando-a ao journal e à revisão do objeto anterior, que fica marcado para coleta.
          - [upload.rs](../../services/backend/crates/functionality/src/queries/editor/media/upload.rs) — Monta o lote que confirma a reserva do envio, registra o ativo no D1 e libera a reserva.
        - `records/`
          - [mod.rs](../../services/backend/crates/functionality/src/queries/editor/records/mod.rs) — Reúne as consultas de registros editoriais: detalhe, listagem, revisão e instruções de gravação.
          - [detail.rs](../../services/backend/crates/functionality/src/queries/editor/records/detail.rs) — Consulta os detalhes de edição com revisão, alternativas, resoluções e dicas das questões, a pergunta rápida da aula e a prévia da imagem usada como ícone.
          - [listing.rs](../../services/backend/crates/functionality/src/queries/editor/records/listing.rs) — Monta as consultas paginadas dos registros editoriais e do histórico de auditoria, associando curso, etapa, instituição, prova, nome da categoria e contagens de dependentes.
          - [revision.rs](../../services/backend/crates/functionality/src/queries/editor/records/revision.rs) — Confere a revisão editorial enviada com uma guarda no lote e renova a revisão do registro após cada gravação.
          - [statements.rs](../../services/backend/crates/functionality/src/queries/editor/records/statements.rs) — Constrói as instruções parametrizadas de inserção, atualização e exclusão de registros editoriais e a gravação das dicas da questão.
        - `relations/`
          - [mod.rs](../../services/backend/crates/functionality/src/queries/editor/relations/mod.rs) — Expõe as guardas de vínculo e as exclusões em cascata usadas pelas gravações e exclusões editoriais.
          - [cascade.rs](../../services/backend/crates/functionality/src/queries/editor/relations/cascade.rs) — Monta as exclusões em cascata de cada recurso: retira a mídia e remove alternativas e resoluções, o documento de estudo da aula e a ordem de estudo da disciplina.
          - [dependents.rs](../../services/backend/crates/functionality/src/queries/editor/relations/dependents.rs) — Lista os dependentes de cada recurso, recusa com mensagem a exclusão de categorias, disciplinas e etapas em uso e protege as demais no lote com testes `EXISTS`. Os testes rodam cada sonda no esquema completo e conferem categorias, disciplinas e etapas em uso.
          - [parents.rs](../../services/backend/crates/functionality/src/queries/editor/relations/parents.rs) — Exige no lote a existência dos registros citados pelas colunas de vínculo, inclusive disciplina e ícone. Os testes conferem que cada tabela citada existe no esquema.
      - `fixture/`
        - [mod.rs](../../services/backend/crates/functionality/src/queries/fixture/mod.rs) — Reúne, só nos testes, o banco SQLite com as migrações e os auxiliares de leitura de projeções.
        - [listing.rs](../../services/backend/crates/functionality/src/queries/fixture/listing.rs) — Lê linhas de SQLite no formato das projeções, resume cada faceta como valor e contagem e cadastra instituições de exemplo para os testes.
        - [schema.rs](../../services/backend/crates/functionality/src/queries/fixture/schema.rs) — Abre um banco SQLite em memória com chaves estrangeiras e aplica as migrações em ordem para os testes de consultas.
      - `library/`
        - [mod.rs](../../services/backend/crates/functionality/src/queries/library/mod.rs) — Agrupa as consultas do acervo: mídias, resumo do catálogo, seções do site e prateleiras.
        - [assets.rs](../../services/backend/crates/functionality/src/queries/library/assets.rs) — Localiza o objeto de uma mídia e agrupa as mídias citadas por um ou vários documentos numa projeção pública sem caminhos físicos ou de importação.
        - [catalog.rs](../../services/backend/crates/functionality/src/queries/library/catalog.rs) — Consulta os totais do acervo e agrupa as questões verificadas por banca, ano, área ou assunto, com áreas ordenadas pela posição e pelo nome da categoria, além da lista de instituições.
        - [sections.rs](../../services/backend/crates/functionality/src/queries/library/sections.rs) — Lê `site_sections` com memória curta, descarta a memória após uma mudança e prepara a gravação de uma seção com a guarda de estado. Os testes conferem a migração e as restrições da tabela.
        - [shelves.rs](../../services/backend/crates/functionality/src/queries/library/shelves.rs) — Monta as prateleiras de destaques do painel e de resultados da busca, desligando as das seções ocultas para quem pede.
      - `notebook/`
        - [mod.rs](../../services/backend/crates/functionality/src/queries/notebook/mod.rs) — Agrupa as consultas dos pacotes offline e dos registros do caderno.
        - `offline/`
          - [mod.rs](../../services/backend/crates/functionality/src/queries/notebook/offline/mod.rs) — Expõe as consultas de pacotes offline e de candidatas à revisão.
          - [packages.rs](../../services/backend/crates/functionality/src/queries/notebook/offline/packages.rs) — Lista os pacotes offline por tempo de leitura e título e lê os exemplos do banco de questões de um pacote.
          - [reviews.rs](../../services/backend/crates/functionality/src/queries/notebook/offline/reviews.rs) — Seleciona as questões de frações e porcentagem com simulado, opcionalmente restritas ao assunto de uma questão.
        - `records/`
          - [mod.rs](../../services/backend/crates/functionality/src/queries/notebook/records/mod.rs) — Expõe o armazenamento dos registros do caderno e a limpeza das exclusões antigas.
          - [cleanup.rs](../../services/backend/crates/functionality/src/queries/notebook/records/cleanup.rs) — Define as instruções que apagam o caderno com exclusões, acertam o cursor e leem a marca de limpeza, e remove as exclusões com mais de 90 dias. Os testes conferem exclusões após o último cursor, o vencimento das exclusões e a recusa de cursores anteriores à limpeza.
          - [harness.rs](../../services/backend/crates/functionality/src/queries/notebook/records/harness.rs) — Prepara, só nos testes, um banco SQLite com duas contas e reproduz a gravação de lotes com cota e a leitura de linhas em JSON.
          - [statements.rs](../../services/backend/crates/functionality/src/queries/notebook/records/statements.rs) — Define as instruções SQL que gravam o lote com controle de versão e posição, conferem a cota, avançam o cursor e leem mudanças e registros gravados. Os testes conferem versões, conflitos, isolamento entre contas e reversão do lote acima da cota.
          - [store.rs](../../services/backend/crates/functionality/src/queries/notebook/records/store.rs) — Grava o lote e confere a cota no mesmo lote D1, lê as mudanças pelo cursor com a marca de limpeza e apaga o caderno com exclusões. Traduz o estouro da cota em `NOTEBOOK_FULL`.

</details>

<details>
<summary>Crate functionality: modelos e testes</summary>

- `crates/functionality/`
  - `src/`
    - `models/`
      - [mod.rs](../../services/backend/crates/functionality/src/models/mod.rs) — Agrupa os tipos e limites de contas, catálogo, área editorial, acervo e caderno.
      - `accounts/`
        - [mod.rs](../../services/backend/crates/functionality/src/models/accounts/mod.rs) — Agrupa as projeções de sessão e de identidade do site.
        - `session/`
          - [mod.rs](../../services/backend/crates/functionality/src/models/accounts/session/mod.rs) — Expõe a projeção do estado da sessão do estudante.
          - [view.rs](../../services/backend/crates/functionality/src/models/accounts/session/view.rs) — Acrescenta à política a fase da sessão, os métodos disponíveis e, só na sessão completa, o identificador, o e-mail, o nome e o cargo do estudante.
        - `site/`
          - [mod.rs](../../services/backend/crates/functionality/src/models/accounts/site/mod.rs) — Expõe as respostas pública e administrativa da identidade do site.
          - [view.rs](../../services/backend/crates/functionality/src/models/accounts/site/view.rs) — Monta as respostas pública e administrativa, com o endereço do ícone, os valores padrão e a versão derivada do conteúdo e do horário.
      - `catalog/`
        - [mod.rs](../../services/backend/crates/functionality/src/models/catalog/mod.rs) — Expõe a coleção de redação e o contrato de vizinhos da leitura.
        - [collection.rs](../../services/backend/crates/functionality/src/models/catalog/collection.rs) — Identifica a coleção de redação pela rota e fornece sua projeção, a ordem padrão ou `sort=oldest` e as facetas de propostas e modelos.
        - [navigation.rs](../../services/backend/crates/functionality/src/models/catalog/navigation.rs) — Define o contrato de vizinhos da leitura e localiza a aula numa sequência, devolvendo a anterior, a seguinte e a etapa correspondente.
      - `editor/`
        - [mod.rs](../../services/backend/crates/functionality/src/models/editor/mod.rs) — Agrupa os modelos editoriais do acervo transferível e dos registros.
        - `archive/`
          - [mod.rs](../../services/backend/crates/functionality/src/models/editor/archive/mod.rs) — Expõe o manifesto do pacote e o catálogo de tabelas transferíveis.
          - [manifest.rs](../../services/backend/crates/functionality/src/models/editor/archive/manifest.rs) — Define o manifesto, a versão, os arquivos de conteúdo e a identificação do volume no pacote.
          - [table.rs](../../services/backend/crates/functionality/src/models/editor/archive/table.rs) — Enumera nominalmente tabelas, chaves e colunas aceitas nos arquivos de transferência, com as categorias depois da mídia e antes dos assuntos e os ícones de disciplinas.
        - `records/`
          - [mod.rs](../../services/backend/crates/functionality/src/models/editor/records/mod.rs) — Expõe a descrição das seções editoriais e o modelo de alteração usado pelas regras de gravação.
          - [change.rs](../../services/backend/crates/functionality/src/models/editor/records/change.rs) — Descreve uma gravação editorial e lê o valor final de cada coluna combinando a gravação com o registro anterior, indicando o que muda. Os testes conferem a leitura das colunas omitidas na edição e na criação.
          - [section.rs](../../services/backend/crates/functionality/src/models/editor/records/section.rs) — Define recursos editoriais aceitos, inclusive categorias, disciplinas e etapas, campos de escrita obrigatórios e coluna pesquisável de cada seção.
      - `library/`
        - [mod.rs](../../services/backend/crates/functionality/src/models/library/mod.rs) — Expõe as seções do site, a associação de rotas às seções donas, a visibilidade e os validadores condicionais das mídias.
        - [conditions.rs](../../services/backend/crates/functionality/src/models/library/conditions.rs) — Interpreta validadores de cache e decide quando uma requisição deve devolver o objeto ou uma resposta condicional.
        - [section.rs](../../services/backend/crates/functionality/src/models/library/section.rs) — Fixa as seis chaves e sua ordem, associa cada recurso público às seções donas e reconhece busca, catálogo e painel como resumos. Os testes conferem a documentação de `SECTION_HIDDEN` e a cobertura das rotas.
        - [visibility.rs](../../services/backend/crates/functionality/src/models/library/visibility.rs) — Converte as linhas de `site_sections` em visibilidade, decide quais leituras ficam abertas, abre todas as seções para a equipe e monta as respostas pública e administrativa. Os testes conferem a ordem, as seções compartilhadas e a abertura para a equipe.
      - `notebook/`
        - [mod.rs](../../services/backend/crates/functionality/src/models/notebook/mod.rs) — Reexporta a mudança de registro, os limites e os tipos de mensagem em tempo real do caderno.
        - [change.rs](../../services/backend/crates/functionality/src/models/notebook/change.rs) — Define a mudança de registro do caderno com identificador, coleção, versão-base e conteúdo opcional.
        - [limits.rs](../../services/backend/crates/functionality/src/models/notebook/limits.rs) — Fixa os limites de corpo, lote, registro, página e cota do caderno.
        - [message.rs](../../services/backend/crates/functionality/src/models/notebook/message.rs) — Define o participante guardado na conexão, o aviso de mudança, o batimento, o limite de 10 conexões e as decisões de envio, silêncio ou encerramento. Os testes conferem que o participante sobrevive à hibernação.
  - `tests/`
    - [mod.rs](../../services/backend/crates/functionality/tests/mod.rs) — É o alvo Cargo que reúne testes de fronteiras, navegação, etapas e pontuação.
    - [boundaries.rs](../../services/backend/crates/functionality/tests/boundaries.rs) — Verifica limites da paginação, filtros combinados de questões e redações e intervalos de mídia.
    - [navigation.rs](../../services/backend/crates/functionality/tests/navigation.rs) — Confere vizinhos de leitura entre etapas e a sequência separada de aulas complementares.
    - [scoring.rs](../../services/backend/crates/functionality/tests/scoring.rs) — Testa respostas em ordem, revisões desatualizadas e decodificação das projeções públicas.
    - [stages.rs](../../services/backend/crates/functionality/tests/stages.rs) — Verifica que o agrupamento curricular conserva ordem editorial e aulas sem etapa atribuída.

</details>
