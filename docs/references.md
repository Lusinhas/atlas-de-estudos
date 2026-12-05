# Referências da reescrita

A instância publicada serviu de referência para a navegação e as páginas de estudo. A capa do projeto usa a tipografia do Atlas e a ilustração de Stickers que aparece na seção de aulas. [Instância de referência](https://atlas.lucinhas.workers.dev/) · [Captura da página inicial](images/home.jpg) · [Créditos de arte e tipografia](../services/frontend/public/art/credits.txt)

## Roteamento e execução da API

O ponto de entrada Rust entrega a requisição do Worker ao serviço Tower com `oneshot`. O roteador Axum agrupa as rotas sob `/api`, associa os métodos a handlers e fornece os bindings por meio de `Env`. [Entrada do Worker](../services/backend/src/lib.rs) · [Roteador do Atlas](../services/backend/src/platform/http/routes.rs) · [Código do roteador Axum](https://github.com/tokio-rs/axum/tree/main/axum/src/routing) · [Exemplo oficial do Axum](https://github.com/tokio-rs/axum/tree/main/examples/hello-world)

## Banco de dados e arquivos

As consultas usam instruções preparadas do D1 e valores vinculados quando recebem parâmetros. O upload grava os arquivos no R2 pelo binding `MEDIA`. [Acesso ao D1 no Atlas](../services/backend/src/platform/database/records.rs) · [Upload de mídia](../services/backend/src/features/media/writing/upload.rs) · [Implementação do D1 no SDK Rust](https://github.com/cloudflare/workers-rs/blob/main/worker/src/d1/mod.rs) · [Rust em Workers](https://developers.cloudflare.com/workers/languages/rust/)

## Controles da interface

Os componentes do GitHub Primer serviram de referência para usar botões em ações, links em navegação e nomes acessíveis nos controles que exibem apenas ícones. A busca e a navegação principal aplicam essas convenções. [Busca](../services/frontend/src/ui/shell/head/lookup/search.tsx) · [Navegação principal](../services/frontend/src/ui/shell/head/menu/navigation.tsx) · [Button do Primer](https://github.com/primer/react/blob/main/packages/react/src/Button/Button.tsx) · [ButtonBase do Primer](https://github.com/primer/react/blob/main/packages/react/src/Button/ButtonBase.tsx)

## Encaminhamento e verificação de saúde

O Pingora foi uma referência para distinguir a verificação de saúde da descoberta de serviços. No Atlas, o Worker do frontend encaminha `/api` e seus subcaminhos pelo binding `API`. A rota `/api/health` executa uma consulta simples no D1 e verifica se o binding de R2 está configurado. [Encaminhamento no Worker do frontend](../services/frontend/worker/index.ts) · [Verificação de saúde](../services/backend/src/platform/routes/support/health.rs) · [Código do Pingora](https://github.com/cloudflare/pingora/blob/main/pingora-load-balancing/src/lib.rs) · [Service bindings da Cloudflare](https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/)

## Sessão editorial e proteção contra CSRF

As rotas editoriais autenticadas carregam a sessão antes de executar a operação. Nas escritas, conferem também a origem e o token de proteção contra CSRF. A suíte HTTP verifica a rejeição de requisições sem essas condições. [Extractor editorial](../services/backend/src/platform/routes/editor/support/access.rs) · [Validação da sessão](../services/backend/src/features/editor/auth/session.rs) · [Cenário de integração](../tests/http/scenarios/protected/editorial.ts) · [Guia da OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html)

## Renderização no servidor e hidratação

O Worker do frontend renderiza o HTML inicial e incorpora os dados públicos do catálogo que conseguiu obter para a rota. O React hidrata esse HTML no navegador para ativar buscas, filtros e formulários. [Renderização no Worker](../services/frontend/worker/render.tsx) · [Hidratação no navegador](../services/frontend/src/application/client/render.tsx) · [Rendering on the web](https://web.dev/articles/rendering-on-the-web)

## Interfaces Rust e verificações

As diretrizes da API Rust orientaram a separação entre o transporte e as funcionalidades. O Makefile executa o Clippy para o mesmo alvo WebAssembly usado pelo build do Worker e trata avisos como erros. [Módulos de rotas](../services/backend/src/platform/routes/mod.rs) · [Makefile](../Makefile) · [Rust API Guidelines](https://rust-lang.github.io/api-guidelines/checklist.html) · [Clippy](https://doc.rust-lang.org/clippy/)

## Bun, Wrangler e execução local

O Bun instala as dependências e executa os scripts de build, a suíte HTTP e o Playwright. O servidor local do Atlas usa o Miniflare para conectar os dois Workers em `workerd` com os bindings de serviço, arquivos estáticos, D1 e R2. A suíte HTTP usa esse mesmo servidor e prepara sua mídia pelo binding local de R2. [Servidor local](../services/frontend/runtime/index.ts) · [Fixtures HTTP](../tests/http/workers/fixtures.ts) · [Miniflare na documentação da Cloudflare](https://developers.cloudflare.com/workers/testing/miniflare/) · [Código do workerd](https://github.com/cloudflare/workerd)

Com Bun 1.4.5 e Wrangler 4.171.0, o encaminhamento de requisições pelo servidor de `wrangler dev` devolveu HTTP 503 em `/api/health`. O Wrangler identifica a incompatibilidade entre o `fetch` do Bun e o `dispatcher` do Undici que esse caminho usa. O servidor local do Atlas abre a conexão HTTP com o `workerd` pelo Miniflare. O Wrangler atende aos comandos de migração D1 e publicação. [Makefile](../Makefile) · [Verificação de runtime no Wrangler 4.171.0](https://github.com/cloudflare/workers-sdk/blob/wrangler%404.171.0/packages/wrangler/src/utils/is-bun.ts) · [Ocorrência no repositório do Bun](https://github.com/oven-sh/bun/issues/39247)

## Apresentação do projeto no GitHub

A capa do Atlas abre a plataforma e tem uma versão para o tema escuro. O Excalidraw usa esse padrão para levar o leitor ao editor, e o freeCodeCamp também dá acesso à plataforma de aprendizado pela imagem de abertura. [README do Excalidraw](https://github.com/excalidraw/excalidraw/blob/4372494df0805507ec302026cdc69ae76b9304dc/README.md) · [README do freeCodeCamp](https://github.com/freeCodeCamp/freeCodeCamp/blob/f1200aee00d15594214d67b75472f04617b7e0c8/README.md)

O Grafana apresenta a aplicação hospedada, a instalação e o desenvolvimento como pontos de entrada próprios. No Atlas, o visitante pode estudar na instância pública ou seguir a instalação para preparar um acervo local. [README do Grafana](https://github.com/grafana/grafana/blob/d28dadec16db3223ea21912dd65f43d297653d5d/README.md)

O JupyterLab descreve o que o leitor verá ao iniciar o programa. O Bun apresenta um comando executável antes de encaminhar para os guias. Por isso, o início rápido do Atlas mostra a mensagem que indica prontidão e uma consulta de saúde que funciona com o D1 vazio. [README do JupyterLab](https://github.com/jupyterlab/jupyterlab/blob/ad39d6c4aa43fc841c361aace3e60e5e6154bd2d/README.md) · [README do Bun](https://github.com/oven-sh/bun/blob/8764aabf7446603c018721da959ed141684f2463/README.md)
