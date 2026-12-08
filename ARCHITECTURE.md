# Arquitetura do Atlas de Estudos

O estudante entra em um único domínio. O Worker do frontend entrega HTML com os títulos, os textos e os links da página. O navegador hidrata a interface para registrar respostas, abrir o caderno e editar materiais. O frontend consulta o Worker Rust por um binding de serviço. Os clientes usam `/api/*` no domínio público do frontend.

Nas listagens de aulas, busca, questões, provas e redações, o Worker entrega os resultados em HTML. O navegador hidrata a busca do cabeçalho e usa os formulários e links da página. Na biblioteca, cada ícone 3D de categoria ou disciplina é hidratado no próprio lugar como uma pequena raiz React, porque os objetos parados só são desenhados depois da hidratação. As telas de leitura, resolução, edição e registro recebem o estado necessário para suas interações. A página de uma questão aberta pela lista do banco (`lista`) ou por um caderno (`caderno`) recebe do Worker a posição e as questões vizinhas, que ele consulta na listagem filtrada ou no caderno antes de renderizar.

```text
Navegador ── HTTPS ── Frontend ── binding API ── Backend Rust / Axum
    │                   │                              ├── DB    · Cloudflare D1
    │                   │                              ├── MEDIA · Cloudflare R2
    │                   └── assets, fontes e arte      └── NOTEBOOK_ROOMS · Durable Objects
    ├── IndexedDB · cópia local do caderno da conta e leituras
    ├── WebSocket · avisos do caderno em tempo real
    └── Service Worker · leitor sem rede
```

## Onde fazer uma mudança

| Necessidade | Código responsável |
| --- | --- |
| Navegação, página inicial, busca ou painel editorial | [Frontend](services/frontend/src) |
| Markdown, matemática ou componentes compartilhados | [Conteúdo rico](services/frontend/src/ui/content) e [componentes](services/frontend/src/ui/elements) |
| Curso, leitura, exercícios e treino | [Cursos](services/frontend/src/features/study), [leitura](services/frontend/src/features/reading) e [treino](services/frontend/src/features/training) |
| Provas, questões, correção e redação | [Provas](services/frontend/src/features/exams), [questões](services/frontend/src/features/questions), [simulados](services/frontend/src/features/simulations) e [redação](services/frontend/src/features/writing) |
| Anotações, revisão e leituras sem rede | [Caderno](services/frontend/src/features/notebook) e [leituras offline](services/frontend/src/features/offline) |
| Consultas públicas e validação das respostas de simulado | [Funcionalidades do backend](services/backend/src/features) |
| Eventos do Worker e composição das rotas Axum | [Aplicação do backend](services/backend/src/application) |
| HTTP, persistência e respostas de erro | [Transporte HTTP](services/backend/src/transport) e [infraestrutura do backend](services/backend/src/platform) |
| Sessões editoriais, importação e caderno da conta | [Contas](services/backend/src/features/account), [editor](services/backend/src/features/editor), [arquivo](services/backend/src/features/archive) e [caderno](services/backend/src/features/notebook) |
| Nome, nome curto e ícone do site | [Identidade do site no backend](services/backend/src/features/site) |
| Desenvolvimento local e publicação dos Workers | [Comandos do Bun](scripts/src) |

Cada serviço tem seu manifesto e lockfile. No frontend, `application/` compõe a aplicação no Worker e no navegador, `features/` reúne os fluxos de estudo `ui/` reúne os componentes compartilhados e `styles/` organiza as folhas de estilo por responsabilidade. No backend, `application/` combina as rotas de cada domínio e conecta o Worker aos eventos de requisição e manutenção agendada. `features/` concentra as regras do produto, `transport/` trata requisições e respostas HTTP, `platform/` concentra persistência e criptografia e `migrations/` evolui o esquema persistido.

## Organização dos testes de sistema

A raiz de `tests/` reúne os manifestos e as configurações do Bun, Biome, TypeScript e Playwright. As suítes de funcionalidades e de infraestrutura ficam em `tests/suites/`.

O comando `make check-tree` verifica que `suites/` é o único subdiretório versionado de `tests/`.

| Para trabalhar em… | Abra |
| --- | --- |
| Navegação, caderno, prática e estudo do ponto de vista do estudante | [Jornadas por funcionalidade](tests/suites/features/) |
| Servidores locais, dados temporários, publicação e regras de estrutura | [Infraestrutura de testes](tests/suites/platform/) |

O limite é de três diretórios abaixo de `src/` nos serviços e de `tests/suites/` na suíte de sistema. A verificação de estrutura confere esse limite.

Os testes próprios de cada serviço continuam junto ao respectivo código. A suíte Rust do backend cobre os contratos HTTP, inclusive quando usa a infraestrutura local de Workers.

## Persistência e consultas

O D1 guarda o acervo, as relações entre cursos, provas e questões, as contas editoriais e o caderno cifrado de cada conta de estudante. O R2 guarda os arquivos de mídia. As migrações preservam as tabelas e os identificadores do acervo existente. Os testes de integração semeiam um banco temporário.

A consulta de um curso combina os módulos, os vínculos editoriais e a ordem de estudo. Projeta os campos dos cartões e carrega o texto integral no detalhe da aula. O detalhe soma os minutos de leitura das aulas já carregadas, sem outra consulta, e as facetas da biblioteca somam os minutos na mesma agregação que conta as aulas de cada curso. O documento de estudo de cada aula fica em `lesson_studies`, identificado pelo `source_key` ou pelo `slug` da aula, e o leitor e o editor preferem o do `source_key` quando os dois existem. A gravação editorial da aula altera só a chave `check` desse documento, com `json_set` ou `json_remove`, ou cria o documento que falta, no mesmo lote D1 da aula, da revisão e da auditoria. Os sete grupos de filtros do banco consultam uma única seleção de questões verificadas. Os gatilhos atualizam os índices de busca quando mudam os campos pesquisáveis.

As facetas de provas, propostas e modelos agrupam todo o conjunto com `GROUP BY` nas mesmas visões e regras de visibilidade das listagens: `atlas_listed_exam` e `atlas_exam_board` nas provas, `atlas_essay` com `_visible` nas propostas e `atlas_model` nos modelos. Cada listagem roda a consulta das facetas depois da página, e o painel e a busca, que reaproveitam as listagens, não a executam. A migração `0127_listing.sql` cria os índices que sustentam essas leituras sem varrer as tabelas. Dois índices de provas seguem o ano e o título nos dois sentidos e cobrem as colunas das facetas. As propostas verificadas e os modelos ganham índices para a ordem crescente, e os modelos também para a banca escrita, que atende a faceta e o filtro `boards`.

A tabela `site_sections` guarda a visibilidade de cada seção do site para os estudantes, com uma linha por chave estável, `visible` igual a 0 ou 1 e o horário da última mudança. Uma restrição CHECK aceita somente as seis chaves, e a migração semeia todas como visíveis. A gravação administrativa confere no lote que a seção ainda está no estado lido, registra a auditoria e atualiza a linha.

A identidade do site fica na tabela `site_identity`, numa única linha presa por CHECK a `id = 1`, com o nome, o nome curto, a chave do ícone, o horário e a conta da última alteração; a migração `0128_identity.sql` semeia os valores padrão, e um ícone nulo significa o símbolo distribuído com o site. Os ícones enviados ficam registrados em `site_icons`, com a chave formada pelo SHA-256 e pela extensão do arquivo, o tipo, o tamanho e o lado, e cada arquivo fica no R2 em `@atlas/site/icon/<chave>`. A chave estrangeira de `icon_key` usa `ON DELETE RESTRICT`, então o ícone em uso não pode sair do registro. Esses arquivos ficam fora da coleção editorial de mídia: o prefixo `@atlas/` é reservado aos locais físicos, nenhuma chave de mídia pode começar por `@`, e nenhuma rota editorial, importação ou limpeza agendada escreve ou apaga caminhos em `@atlas/site/icon/`. A identidade também não entra na transferência do acervo. A gravação administrativa valida o arquivo, escreve-o no R2 e só então envia o lote D1, que confere que a identidade ainda é a lida, registra o ícone, grava a auditoria de cada campo alterado e atualiza a linha. A versão pública é o início do SHA-256 dos três campos e do horário da alteração, por isso muda a cada gravação e nunca repete uma identidade diferente, nem depois de restaurar um backup.

As categorias de disciplina ficam na tabela `areas`, e `courses.area` e `subjects.area` guardam o identificador da categoria. Um gatilho impede a troca desse identificador, e a aplicação confere a categoria ao gravar uma disciplina. Disciplinas e categorias guardam o ícone em `icon_preset` ou `icon_asset_id`: uma restrição CHECK aceita no máximo um dos dois, e a chave estrangeira com `ON DELETE RESTRICT` protege a mídia em uso. As visões `atlas_area` e `atlas_course` montam o ícone e o resumo da categoria, que usa o identificador como nome quando a categoria falta. As visões `atlas_lesson` e `atlas_track` repetem esses resumos nas aulas e nas trilhas. O D1 aceita no máximo cinco termos por SELECT composto, por isso as verificações de vínculo combinam testes `EXISTS` e a busca de mídia referenciada divide a união em subconsultas.

O navegador usa IndexedDB para o caderno e a leitura offline. Um Service Worker com escopo restrito ao caminho do leitor offline prepara os recursos que a leitura precisa acessar sem conexão. O build com Bun distribui o JavaScript por seção, e a própria entrada da aplicação tem hash no nome em `/modules/`. Bibliotecas usadas por uma única ação, como o fflate na importação de pacotes da área editorial, são carregadas sob demanda em módulos próprios, fora da lista de `modulepreload`. O HTML antecipa módulos via `modulepreload`, e arquivos com hash no nome usam cache imutável. Fontes, ilustrações, o KaTeX e o favicon ficam em cache por um dia, com revalidação em segundo plano. A folha do KaTeX só bloqueia a primeira pintura quando os dados da página têm fórmulas. As folhas de estilo seguem a mesma divisão: cada pasta de `styles/` gera um arquivo com hash em `/styles/`, e o documento liga apenas a base compartilhada, a busca, a identidade e a verificação, que a janela de acesso usa em qualquer página, e as folhas da seção aberta, na ordem definida em `application/routing/section.ts`. O leitor sem rede e a documentação da API usam a mesma lista para preparar e carregar seus estilos.

O Service Worker serve do cache os módulos e as folhas com hash de qualquer versão. Ao ativar uma versão nova, atualiza cada leitor guardado e só remove os arquivos antigos quando todos foram renovados. O leitor guardado é buscado sem cookies e só entra no cache quando o servidor o marca como público, com a sessão vazia e sem o identificador de uma conta. Cada página servida grava no localStorage a conta que o servidor confirmou e, quando ela sai ou muda, retira o Service Worker do leitor, apaga seus caches e as bibliotecas offline das outras contas e faz as abas da conta anterior recarregarem. Sem rede, o leitor usa essa última conta confirmada, e o banco do caderno recusa leituras e gravações quando a conta da página difere dela.

O caderno de cada conta fica na tabela `student_notebook`, com chave primária formada pela conta e pelo identificador do registro. O conteúdo é cifrado no Worker com AES-256-GCM e com a chave do segredo `ATLAS_NOTEBOOK_KEY`, e o contexto autenticado da cifra liga o texto à conta e ao registro. Cada gravação recebe uma posição crescente na conta, guardada em `student_notebook_usage`, que serve de cursor para as leituras pelo índice `(student_id, seq)`. A mesma tabela soma bytes, registros ativos e linhas por gatilhos, e o lote D1 de cada envio confere a cota depois de gravar, então um envio acima do limite é desfeito por inteiro. A gravação usa a versão como controle otimista. Uma exclusão vira um registro sem conteúdo, a limpeza agendada remove as exclusões com mais de 90 dias e as chaves estrangeiras com `ON DELETE CASCADE` removem o caderno junto com a conta. A migração `0126_vault_removal.sql` apaga as tabelas da antiga sincronização por frase.

Depois de cada gravação, o Worker avisa a sala da conta, um Durable Object `NotebookRoom` endereçado pelo identificador do estudante. A sala não guarda o caderno: ela aceita até 10 WebSockets pela API de hibernação, responde ao batimento sem acordar e repassa a cada outra conexão da conta só o novo cursor e a aba de origem. O aparelho então lê as mudanças no D1. O Worker do frontend repassa a abertura do WebSocket em `/api/notebook/live` pelo binding de serviço, como as demais rotas da API. A saída da conta pede à sala que feche as conexões daquela sessão, e um alarme fecha as conexões quando a sessão vence.

O identificador do estudante separa os cadernos no IndexedDB. O login e a saída avisam as abas por BroadcastChannel e gravam uma revisão aleatória no localStorage da origem. Ao restaurar uma página pública pelo histórico, o navegador compara essa revisão para decidir se precisa carregar o perfil atual. As páginas privadas sempre consultam a sessão de novo. O treino surpresa sabe que o estudante veio de outra aula do mesmo curso por uma marca de saída gravada no sessionStorage e conferida com o identificador da entrada anterior da Navigation API, porque a política `Referrer-Policy: no-referrer` deixa vazios o `document.referrer` e o endereço da entrada anterior.

## Documentação HTTP e controle de acesso

O build da API gera a especificação com Utoipa e a incorpora ao Worker como conteúdo estático. O Swagger UI é servido pelo frontend em `/api/docs` e lê `/api/openapi.json` da mesma origem. A lista de operações de integração determina quais esquemas podem aparecer nessa resposta. O controle de acesso ao acervo se aplica também aos pedidos diretos ao backend.

O D1 guarda a política da instalação, os hashes de senha e os hashes dos tokens de sessão. O frontend renderiza o Início público e consulta a sessão antes de servir uma rota protegida; uma rota protegida sem sessão redireciona para `/?acesso=entrar&next=`. No navegador, `features/identity/dialog` intercepta os links de entrada e abre a janela de acesso sobre a página atual, com o passo no parâmetro `acesso`, e carrega o conteúdo da janela sob demanda; as chamadas continuam indo às mesmas rotas de `/api/student` e `/api/admin`, com as mesmas verificações de origem, corpos JSON e cookies. O script do Service Worker do leitor fica fechado nas instalações protegidas e aberto nas demais, inclusive para quem entrou. O backend aplica a política também às leituras diretas de dados e mídia. O cookie de estudante é HttpOnly. Ao concluir a segunda etapa, o backend troca a credencial pendente por uma sessão completa. O D1 mantém a escolha de persistência feita no login. Somente uma sessão completa com **Lembrar de mim** recebe um cookie com `Max-Age` de oito horas. A credencial pendente tem cinco minutos de validade no servidor e usa um cookie de sessão. O painel consulta os cargos da mesma sessão. O cadastro, o envio de confirmações e o segundo fator de cada conta têm controles próprios.

Depois da política de acesso ao acervo, uma única camada do Worker Rust aplica a visibilidade das seções. Ela identifica a seção dona de cada leitura pública pelo primeiro segmento do caminho, consulta `site_sections` e responde `404 SECTION_HIDDEN` quando todas as seções donas estão ocultas para quem pede. A busca, o inventário e o painel público recebem dessa camada a visibilidade de quem pede, omitem os tipos ocultos e zeram seus totais. A camada só consulta a sessão quando há uma seção oculta envolvida. Uma sessão completa de estudante com cargo de editor ou administrador vale como equipe e vê todas as seções. É a mesma sessão que o frontend encaminha às rotas públicas, tanto na renderização quanto nas chamadas do navegador. `GET /api/sections` fica fora da exigência de login para que a navegação do site possa consultá-la pelo binding durante a renderização.

`GET /api/site` e `GET /api/site/icon/{key}` também ficam fora da exigência de login, porque o Início público, o manifesto e o favicon precisam do nome e do ícone antes da entrada. A camada de acesso ao acervo não reescreve o cache dessas respostas, que não dependem do cookie nem trazem dados pessoais. A identidade sai com `Cache-Control: public, max-age=0, s-maxage=60` e a versão na ETag, para que o frontend a guarde no cache da borda e o navegador revalide com `If-None-Match`. Cada ícone é endereçado pelo conteúdo e usa cache imutável de um ano. A rota do ícone consulta `site_icons` antes de abrir o R2, então só entrega arquivos registrados pela administração e nunca a mídia protegida do acervo. A gestão em `/api/admin/site` exige administrador e, na gravação, origem, CSRF e JSON. Os e-mails de confirmação e recuperação leem o nome curto no D1 ao montar o assunto e usam o padrão quando a leitura falha.

A sessão pública reflete as políticas efetivas de cadastro, acesso ao acervo e confirmação de e-mail. O Worker do backend combina as preferências do D1 com `ATLAS_STUDENT_REGISTRATION_OPEN` no cadastro, `ATLAS_STUDENT_ACCESS_REQUIRED` no acesso ao acervo e na seleção do modo de autenticação editorial, e `ATLAS_STUDENT_EMAIL_VERIFICATION_REQUIRED` na confirmação de e-mail. O painel recebe as preferências persistidas e os valores impostos pelo ambiente, quando presentes. A API administrativa rejeita alterações de opções controladas pelo ambiente.

O nome de usuário opcional fica na tabela de estudantes com índice único e comparação sem distinção de caixa. A API devolve esse campo na própria sessão completa. O comando de edição obtém a conta pela sessão, verifica a origem da requisição e revalida a elegibilidade no D1 no mesmo comando que grava a alteração.

O Worker Rust verifica passkeys com a crate `passkey-auth`. O D1 controla os cinco minutos de validade de cada desafio com seu próprio relógio e vincula o uso à conta, finalidade e origem. A assinatura é verificada com a chave pública COSE já armazenada. Uma asserção válida atualiza o contador e os indicadores de backup no mesmo registro, inclusive para credenciais cadastradas antes da migração. O navegador usa a API WebAuthn para conversar com o autenticador.

A recuperação envia um link pelo binding de e-mail da Cloudflare. O token chega ao navegador no fragmento e o cliente o envia no corpo do pedido de troca. O D1 guarda o hash do token, a conta e a expiração. Ao abrir o link, o navegador consulta qual fator a conta exige. O backend verifica novamente os fatores atuais no momento da troca. Um TOTP cadastrado tem prioridade. Com apenas passkey, o navegador responde a um desafio WebAuthn vinculado ao link, à conta e à origem. O D1 invalida links anteriores quando um fator é cadastrado ou removido. A atualização da senha invalida os links pendentes, as sessões e os desafios de autenticação numa única transação.

- [Mapa das contas de estudantes](docs/agents/students.md)

## Fronteiras de acesso

A API editorial verifica as sessões e a expiração no backend. A entrada e a saída por sessões editoriais legadas registram o evento na mesma transação D1 que cria ou revoga a sessão. A leitura do histórico exige permissão administrativa e a listagem e a busca omitem identificadores de sessão. As listas editoriais paginam os registros antes de buscar as informações de curso, unidade, prova e instituição dos itens retornados. O servidor armazena o hash da senha e verifica a origem e o token CSRF nas gravações do navegador. Na troca de senha, o mesmo lote D1 revalida a sessão que iniciou a operação, registra a ação na auditoria, atualiza o hash e substitui as sessões. Os registros sujeitos a edição concorrente usam revisões para detectar alterações.

Categorias, disciplinas e etapas seguem a autorização das demais coleções do acervo: editores e administradores gravam com a sessão editorial, a origem e o token CSRF, e a gestão de contas, políticas e histórico continua restrita aos administradores. Antes do lote, a gravação confere as regras que respondem com HTTP 400, como identificador repetido, categoria ou disciplina inexistente e ícone inválido. O lote repete as guardas de existência, de revisão e de vínculos, então uma alteração concorrente recebe HTTP 409 sem gravar parte do registro. A importação aplica as mesmas regras de ícone e cria, no mesmo lote, as categorias provisórias que o pacote exige.

O caderno exige uma sessão completa de estudante em qualquer modo de instalação, inclusive quando a leitura do acervo está aberta. A camada de acesso ao acervo deixa as rotas `/api/notebook` para o próprio domínio, que responde `401 SESSION_REQUIRED` sem sessão. Cada consulta usa o identificador da conta obtido da sessão, nunca um identificador enviado pelo cliente. A aba informa a conta que espera, no cabeçalho `X-Atlas-Student` ou, na conexão em tempo real, no parâmetro `student`, e recarrega quando recebe a recusa ou quando a sessão já é de outra conta antes de reconectar o socket. O domínio compara esse valor com a sessão e responde `409 OWNER_MISMATCH` antes de ler ou gravar o caderno e antes de chamar a sala da conta. Assim, uma aba antiga não grava os registros de outra conta depois de uma troca de login. A conferência não substitui a sessão. As gravações e a conexão em tempo real conferem a origem, e o envio exige JSON. As respostas são privadas e não entram em caches compartilhados.

A configuração de publicação fica em `scripts/src/release/`. O Worker do frontend recebe o tráfego público e usa o binding `API` para chegar ao backend. Use o runtime local de Workers para desenvolver ou testar os dois serviços.

- [Comandos e permissões de publicação e recuperação](docs/guides/operations.md)
- [Verificação dos Workers locais](docs/guides/verification.md)

## Referências de implementação

| Referência | Decisão relacionada |
| --- | --- |
| [Axum, mantido pelo projeto Tokio](https://github.com/tokio-rs/axum) | Rotas por domínio e estado da aplicação nas fronteiras HTTP. |
| [Workers Rust SDK da Cloudflare](https://github.com/cloudflare/workers-rs) | Execução da API em WebAssembly e acesso aos bindings D1 e R2. |
| [Cloudflare Service Bindings](https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/) | Comunicação interna entre o frontend e o backend. |
| [Índices no D1](https://developers.cloudflare.com/d1/best-practices/use-indexes/) e [índices parciais no SQLite](https://www.sqlite.org/partialindex.html) | Índices restritos a publicações verificadas e inspeção das consultas com `EXPLAIN QUERY PLAN`. |
| [React DOM Server](https://react.dev/reference/react-dom/server) | HTML inicial com conteúdo antes da hidratação. |
| [web.dev sobre movimento reduzido](https://web.dev/articles/prefers-reduced-motion) | Respeito à preferência de movimento do sistema. |
