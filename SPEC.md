# Arquitetura do Atlas

O estudante entra em um único domínio. O Worker do frontend entrega HTML com os títulos, os textos e os links da página. O navegador hidrata a interface para registrar respostas, abrir o caderno e editar materiais. O frontend consulta o Worker Rust por um binding de serviço. As duas aplicações usam o mesmo caminho público `/api/`.

```text
Navegador ── HTTPS ── Frontend ── binding API ── Backend Rust / Axum
    │                   │                              ├── DB   · Cloudflare D1
    │                   └── assets, fontes e arte      └── MEDIA · Cloudflare R2
    ├── IndexedDB · caderno e leituras
    └── Service Worker · leitor sem rede
```

## Onde fazer uma mudança

| Necessidade | Código responsável |
| --- | --- |
| Navegação, página inicial, busca ou painel editorial | [Frontend](services/frontend/src) |
| Markdown, matemática ou componentes compartilhados | [Conteúdo rico](services/frontend/src/ui/content) e [componentes](services/frontend/src/ui/elements) |
| Curso, leitura, exercícios e treino | [Estudo](services/frontend/src/features/study) |
| Provas, questões, correção e redação | [Prática](services/frontend/src/features/practice) |
| Anotações, revisão, leituras sem rede e aparelhos | [Caderno](services/frontend/src/features/notebook) |
| Consultas públicas e validação das respostas de simulado | [Funcionalidades do backend](services/backend/src/features) |
| HTTP, persistência e respostas de erro | [Infraestrutura do backend](services/backend/src/platform) |
| Sessões editoriais, importação e sincronização | [Contas](services/backend/src/features/account), [editor](services/backend/src/features/editor), [arquivo](services/backend/src/features/archive) e [cofres](services/backend/src/features/vault) |
| Desenvolvimento local e publicação dos Workers | [Comandos do Bun](scripts) |

## Interface HTTP

As URLs de estudo e os textos seguem em português. A API usa nomes e chaves JSON em inglês. Os filtros aceitos dependem do recurso. Listagens paginadas devolvem `items`, `page`, `pageSize` e `total`. A camada HTTP identifica as requisições com o cabeçalho `X-Request-Id`.

| Operação | Contrato |
| --- | --- |
| Consultar o catálogo ou pesquisar | `GET /api/catalog`, `GET /api/search?search=frações` |
| Ler uma aula por endereço ou consultar um curso | `GET /api/lessons/{course}/{slug}`, `GET /api/courses/{slug}` |
| Encontrar questões de uma banca | `GET /api/questions?institutions=fuvest&pageSize=10` |
| Gerar um simulado e enviar as escolhas | `GET /api/simulations?count=10`, `POST /api/simulations` |
| Entrar no painel e consultar a sessão | `POST /api/admin/login`, `GET /api/admin/me` |
| Planejar a exportação e importar um volume | `GET /api/admin/export/plan`, `POST /api/admin/import` |
| Enviar registros cifrados e receber atualizações | `POST /api/sync/push`, `GET /api/sync/pull` |

O sorteio entrega o identificador e a revisão de cada questão. Na correção, cada item de `answers` traz `id`, `revision` e `choice`. Uma questão modificada após o sorteio recebe um estado próprio. As aferições de aula usam outro contrato e vinculam as respostas à versão da atividade.

## Dados e acesso

O D1 guarda o acervo, as relações entre provas e questões, as contas editoriais e os registros cifrados de sincronização. O R2 guarda os bytes dos arquivos de mídia. As migrações usam as tabelas e os identificadores persistidos para abrir um acervo existente. A instalação local começa vazia. Os dados pequenos de integração são criados pela suíte em armazenamento temporário.

Ao abrir um curso, a API combina as aulas dos módulos com os vínculos editoriais e a ordem de estudo. A consulta devolve os campos dos cartões e deixa o texto integral para a abertura da aula. No banco de questões, as sete categorias de filtros usam a mesma seleção de questões verificadas. O índice de busca textual acompanha edições de enunciados, títulos e outros campos pesquisáveis.

A conta editorial usa um hash de senha e uma sessão com expiração. As gravações autenticadas no navegador passam pela verificação de origem e de CSRF. As revisões permitem rejeitar alterações concorrentes no mesmo registro. O editor pode baixar um plano de exportação e os volumes que o compõem. Para importar em outra instalação, conserve a ordem dos volumes indicada no plano.

A instalação guarda as imagens e fontes preparadas pelo build no diretório de saída do frontend. O código do serviço conserva os endereços públicos das ilustrações, dos créditos e das fontes.

O Bun separa o JavaScript por seção. O HTML indica ao navegador quais módulos antecipar com `modulepreload`. Módulos com hash no nome aceitam cache imutável. A página pode mostrar fórmulas já renderizadas pelo Worker enquanto o navegador carrega a formatação necessária à interação. Ao baixar uma aula, o leitor prepara também os módulos de que precisará sem conexão.

O navegador guarda o caderno no IndexedDB da origem. A frase de sincronização permite derivar a chave AES-GCM e a credencial de acesso ao cofre. Uma tela pode revelar a frase ao titular. Guarde-a em lugar privado. O leitor sem rede usa um Service Worker restrito ao seu caminho e armazena os recursos de leitura no aparelho.

## Verificação e limites

Cada pull request e cada push na `master` passam pela análise estática, pela auditoria de dependências, pelos testes e pelo empacotamento com Wrangler. A publicação da `master` usa os artefatos aprovados por essa execução.

Os testes executam uma instalação local com Workers, D1 e R2 e abrem o frontend em Chromium. O comparador visual usa duas origens e registra a imagem de cada janela junto com o estado HTTP, as imagens carregadas e os erros do navegador. Mudanças no acervo, na largura da janela ou na preferência de movimento alteram o resultado. A evidência de uma execução vale para os dados, páginas e estados verificados.

[Comandos e método de comparação](docs/verification.md) · [Publicação e recuperação](docs/operations.md)

## Referências de implementação

| Referência | Decisão relacionada |
| --- | --- |
| [Axum, mantido pelo projeto Tokio](https://github.com/tokio-rs/axum) | Rotas por domínio e estado da aplicação nas fronteiras HTTP. |
| [Workers Rust SDK da Cloudflare](https://github.com/cloudflare/workers-rs) | Execução da API em WebAssembly e acesso aos bindings D1 e R2. |
| [Cloudflare Service Bindings](https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/) | Comunicação interna entre o frontend e o backend. |
| [Índices no D1](https://developers.cloudflare.com/d1/best-practices/use-indexes/) e [índices parciais no SQLite](https://www.sqlite.org/partialindex.html) | Índices restritos a publicações verificadas e inspeção das consultas com `EXPLAIN QUERY PLAN`. |
| [React DOM Server](https://react.dev/reference/react-dom/server) | HTML inicial com conteúdo antes da hidratação. |
| [web.dev sobre movimento reduzido](https://web.dev/articles/prefers-reduced-motion) | Respeito à preferência de movimento do sistema. |
