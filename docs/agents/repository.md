# Comandos, automação e publicação

O [Makefile](../../Makefile) é a interface pública de desenvolvimento. Execute `make help` para ver os comandos, agrupados em preparação, execução local, verificação e testes, e publicação e operação. `install`, `build`, `check`, `test` e `probe` recebem `PART="…"` para escolher as partes; sem ela, rodam as partes padrão. As partes ficam em variáveis `install_*`, `check_*`, `test_*` e `probe_*`, e uma parte desconhecida interrompe o make com erro. `check-tree`, `check-space` e `check-docs` continuam como atalhos de `make check PART=…` porque o AGENTS.md os cita. `CARGO_JOBSERVER` repassa o jobserver ao Cargo só fora de `make -n`. Na raiz, [.env.example](../../.env.example) lista as opções que podem ser copiadas para `.env`. O [.gitignore](../../.gitignore) mantém credenciais locais, bancos, uploads, saídas de compilação, relatórios de teste, worktrees de agentes e arquivos de editor fora do repositório.

## Automação no GitHub

- **.github/**
  - **actions/**
    - **bun/**
      - [action.yml](../../.github/actions/bun/action.yml) — Prepara o Bun e restaura seu cache de pacotes. O job de compilação alimenta o cache compartilhado a partir dos três lockfiles.
    - **chromium/**
      - [action.yml](../../.github/actions/chromium/action.yml) — Restaura o Chromium e o FFmpeg da revisão exata do Playwright e da imagem do runner. Abre o navegador e instala dependências oficiais quando o lançamento falha.
    - **nextest/**
      - [action.yml](../../.github/actions/nextest/action.yml) — Instala o executor que arquiva e roda os testes nativos Rust nos runners de compilação e integração.
    - **rust/**
      - [action.yml](../../.github/actions/rust/action.yml) — Prepara a toolchain, seus alvos e o cache de dependências do Cargo para o job que vai compilar.
    - **site/**
      - [action.yml](../../.github/actions/site/action.yml) — Recupera o artefato dos Workers, e instala as dependências Bun necessárias para testes ou publicação.
  - **workflows/**
    - [monitor.yml](../../.github/workflows/monitor.yml) — Quando a instalação habilita a sonda, abre uma aula em navegador temporário e, com a conta de teste, verifica a gravação local do caderno; a mesma conta abre o acervo restrito.
    - [verify.yml](../../.github/workflows/verify.yml) — Coordena lint, compilação, testes de contratos, Playwright e simulação de publicação. Une os resultados antes de aprovar o pacote.
    - [deploy.yml](../../.github/workflows/deploy.yml) — Em um push na branch principal, verifica o commit, confere se ele ainda é a ponta da branch e publica os pacotes aprovados com os destinos do ambiente de produção.

## Ferramentas em Bun

- **scripts/**
  - [package.json](../../scripts/package.json) — Declara a versão do gerenciador e as dependências do runtime local e da publicação.
  - [bun.lock](../../scripts/bun.lock) — Registra as versões resolvidas do Wrangler, Miniflare e suas dependências para reproduzir o ambiente de automação.
  - **src/**
    - [index.ts](../../scripts/src/index.ts) — Encaminha cada comando do Make para execução local, verificação, comparação de fontes, publicação ou configuração de alertas.
    - **alerts/**
      - [index.ts](../../scripts/src/alerts/index.ts) — Distingue o plano local do cadastro real, reutiliza um destino compatível e interrompe a operação quando nome e endereço entram em conflito.
      - [client.ts](../../scripts/src/alerts/client.ts) — Faz as chamadas autenticadas à API de destinos da Cloudflare e trata as respostas sem divulgar credenciais de webhook.
      - [options.ts](../../scripts/src/alerts/options.ts) — Valida conta, Workers, nomes e destinos HTTPS usados pelos comandos de alertas.
      - [plan.ts](../../scripts/src/alerts/plan.ts) — Produz consultas agregadas e instruções de configuração e recuperação para os monitores da instalação.
    - **bootstrap/**
      - [index.ts](../../scripts/src/bootstrap/index.ts) — Reúne a preparação local e a geração do plano de primeiro acesso.
      - [account.ts](../../scripts/src/bootstrap/account.ts) — Valida o endereço, gera credenciais com Argon2id e define as inserções condicionais das contas.
      - [identities.ts](../../scripts/src/bootstrap/identities.ts) — Prepara identificadores, senhas e parâmetros independentes das identidades administrativa e editorial.
      - [plan.ts](../../scripts/src/bootstrap/plan.ts) — Grava o SQL condicionado em arquivo privado novo para aplicação manual no D1 de destino.
    - **local/**
      - [index.ts](../../scripts/src/local/index.ts) — Inicia os serviços ou despacha o provisionamento editorial e as migrações conforme o comando local solicitado.
      - [account.ts](../../scripts/src/local/account.ts) — Provisiona as contas iniciais na instalação D1 local. Abre pelo Miniflare só o banco `DB`, no mesmo estado de `make serve`, sem carregar os Durable Objects do backend.
      - [config.ts](../../scripts/src/local/config.ts) — Obtém a porta e o diretório de estado da instalação local.
      - [host.ts](../../scripts/src/local/host.ts) — Conecta os dois Workers, o binding de serviço, os assets, D1, R2 e a sala do caderno dentro do Miniflare e encaminha ao backend as políticas locais de conta e as chaves locais.
      - [key.ts](../../scripts/src/local/key.ts) — Cria atomicamente uma chave aleatória com o nome pedido no diretório de estado local, como a do segundo fator e a do caderno, e a reutiliza nas próximas execuções.
    - **notices/**
      - [index.ts](../../scripts/src/notices/index.ts) — Reúne o aviso de dependências, a licença do Atlas e os avisos da biblioteca padrão no artefato do backend.
      - [cargo.ts](../../scripts/src/notices/cargo.ts) — Seleciona as dependências normais do grafo Cargo para WebAssembly e localiza seus manifestos fixados no lockfile.
      - [text.ts](../../scripts/src/notices/text.ts) — Agrupa os textos de licença e os avisos idênticos sem remover suas atribuições a cada pacote.
    - **origin/**
      - [index.ts](../../scripts/src/origin/index.ts) — Conduz a conferência com revisões de referência e apresenta o número de coincidências.
      - [compare.ts](../../scripts/src/origin/compare.ts) — Compara o conteúdo e as sequências de tokens para identificar arquivos ou trechos iguais entre revisões.
      - [references.ts](../../scripts/src/origin/references.ts) — Indica as revisões de comparação e torna as fontes de referência disponíveis em clones rasos.
      - [repository.ts](../../scripts/src/origin/repository.ts) — Lista os arquivos do projeto considerados pelo Git, lê as fontes atuais e recupera em lote o conteúdo das revisões históricas.
    - **release/**
      - [index.ts](../../scripts/src/release/index.ts) — Gera configurações temporárias específicas da instalação, declara `ATLAS_NOTEBOOK_KEY` como segredo obrigatório sem valor e chama o Wrangler para migrar, simular ou publicar os serviços na ordem correta.
      - [options.ts](../../scripts/src/release/options.ts) — Valida os identificadores do banco e do bucket, os dois nomes de Worker e a origem HTTPS.
      - [sender.ts](../../scripts/src/release/sender.ts) — Valida o remetente configurado e restringe o binding de envio a esse endereço.
    - **verify/**
      - [crates.ts](../../scripts/src/verify/crates.ts) — Lista as crates do workspace do backend para a verificação de estrutura e recusa as pastas `src/` e `tests/` na raiz do serviço, que devem ficar dentro da crate responsável.
      - [index.ts](../../scripts/src/verify/index.ts) — Aplica os verificadores às árvores dos serviços, scripts, testes e documentação.
      - [layout.ts](../../scripts/src/verify/layout.ts) — Confere profundidade, índices, nomes e diretórios de agrupamento. Detecta pastas versionáveis ao lado de suites/ na raiz dos testes.
      - [manual.ts](../../scripts/src/verify/manual.ts) — Compara os caminhos versionáveis da suíte, dos serviços e das ferramentas com as folhas descritas nos mapas para agentes e confere que todo link relativo desses mapas aponta para um arquivo existente.
      - [spacing.ts](../../scripts/src/verify/spacing.ts) — Encontra blocos de código e declarações que precisam do espaço previsto nas regras de legibilidade.
    - **workers/**
      - [index.ts](../../scripts/src/workers/index.ts) — Expõe a configuração, o monitoramento e a execução do Wrangler compartilhados pelos comandos.
      - [command.ts](../../scripts/src/workers/command.ts) — Executa o Wrangler instalado pelo projeto com Bun e propaga falhas de saída.
      - [config.ts](../../scripts/src/workers/config.ts) — Localiza a raiz do repositório e lê os manifestos dos dois serviços, inclusive os Durable Objects.
      - [monitoring.ts](../../scripts/src/workers/monitoring.ts) — Traduz a escolha de monitoramento em um binding explícito e nas opções de privacidade do Workers Logs.
      - [service.ts](../../scripts/src/workers/service.ts) — Localiza o bundle de cada Worker, inclui os módulos WebAssembly e prepara as opções usadas pelo runtime, com os Durable Objects em SQLite.

- [Mapa para agentes](README.md)
- [Comandos de verificação](../guides/verification.md)
