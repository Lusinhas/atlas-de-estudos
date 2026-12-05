# Comandos, automação e publicação

O [Makefile](../../Makefile) é a interface pública de desenvolvimento. Execute `make help` para ver os comandos. Na raiz, [.env.example](../../.env.example) lista as opções que podem ser copiadas para `.env`. O [.gitignore](../../.gitignore) mantém credenciais locais, bancos, uploads e saídas de compilação fora do repositório.

## Automação no GitHub

- **.github/**
  - **actions/**
    - **bun/**
      - [action.yml](../../.github/actions/bun/action.yml) — Prepara o Bun e restaura seu cache de pacotes. O job de compilação alimenta o cache compartilhado a partir dos quatro lockfiles.
    - **nextest/**
      - [action.yml](../../.github/actions/nextest/action.yml) — Instala o executor que arquiva e roda os testes nativos Rust nos runners de compilação e integração.
    - **rust/**
      - [action.yml](../../.github/actions/rust/action.yml) — Prepara a toolchain, seus alvos e o cache de dependências do Cargo para o job que vai compilar.
    - **site/**
      - [action.yml](../../.github/actions/site/action.yml) — Recupera o artefato dos Workers, instala as dependências Bun necessárias para testes ou publicação e prepara as ilustrações verificadas no runner.
  - **workflows/**
    - [monitor.yml](../../.github/workflows/monitor.yml) — Quando a instalação habilita a sonda, abre uma aula e verifica a gravação local do caderno em navegador temporário, com conta de teste opcional para acervo restrito.
    - [verify.yml](../../.github/workflows/verify.yml) — Coordena lint, compilação, testes de contratos, Playwright, comparação pública e simulação de publicação. Une os resultados antes de aprovar o pacote.
    - [deploy.yml](../../.github/workflows/deploy.yml) — Em um push na branch principal, verifica o commit, confere se ele ainda é a ponta da branch e publica os pacotes aprovados com os destinos do ambiente de produção.

## Ferramentas em Bun

- **scripts/**
  - [index.ts](../../scripts/index.ts) — Encaminha cada comando do Make para execução local, verificação, comparação de fontes, publicação ou configuração de alertas.
  - [package.json](../../scripts/package.json) — Declara a versão do gerenciador e as dependências do runtime local e da publicação.
  - [bun.lock](../../scripts/bun.lock) — Registra as versões resolvidas do Wrangler, Miniflare e suas dependências para reproduzir o ambiente de automação.
  - **alerts/**
    - [index.ts](../../scripts/alerts/index.ts) — Distingue o plano local do cadastro real, reutiliza um destino compatível e interrompe a operação quando nome e endereço entram em conflito.
    - [client.ts](../../scripts/alerts/client.ts) — Faz as chamadas autenticadas à API de destinos da Cloudflare e trata as respostas sem divulgar credenciais de webhook.
    - [options.ts](../../scripts/alerts/options.ts) — Valida conta, Workers, nomes e destinos HTTPS usados pelos comandos de alertas.
    - [plan.ts](../../scripts/alerts/plan.ts) — Produz consultas agregadas e instruções de configuração e recuperação para os monitores da instalação.
  - **bootstrap/**
    - [index.ts](../../scripts/bootstrap/index.ts) — Reúne a preparação local e a geração do plano de primeiro acesso.
    - [account.ts](../../scripts/bootstrap/account.ts) — Valida o endereço, gera credenciais com Argon2id e define as inserções condicionais das contas.
    - [identities.ts](../../scripts/bootstrap/identities.ts) — Prepara identificadores, senhas e parâmetros independentes das identidades administrativa e editorial.
    - [plan.ts](../../scripts/bootstrap/plan.ts) — Grava o SQL condicionado em arquivo privado novo para aplicação manual no D1 de destino.
  - **identity/**
    - [index.ts](../../scripts/identity/index.ts) — Expõe a configuração de e-mail de produção e a chave de proteção usada pelo ambiente local.
    - [key.ts](../../scripts/identity/key.ts) — Cria atomicamente uma chave aleatória no diretório de estado local e a reutiliza nas próximas execuções.
    - [sender.ts](../../scripts/identity/sender.ts) — Valida o remetente configurado e restringe o binding de envio a esse endereço.
  - **local/**
    - [index.ts](../../scripts/local/index.ts) — Inicia os serviços ou despacha o provisionamento editorial e as migrações conforme o comando local solicitado.
    - [account.ts](../../scripts/local/account.ts) — Aplica a criação inicial das identidades em um lote atômico no D1 local e conduz as migrações desse banco.
    - [config.ts](../../scripts/local/config.ts) — Lê e valida os descritores dos Workers e resolve o diretório de persistência e a porta local.
    - [host.ts](../../scripts/local/host.ts) — Conecta os dois Workers, o binding de serviço, os assets, D1 e R2 dentro do Miniflare.
    - [service.ts](../../scripts/local/service.ts) — Localiza o bundle de cada Worker, inclui os módulos WebAssembly e prepara as opções usadas pelo runtime.
  - **notices/**
    - [index.ts](../../scripts/notices/index.ts) — Reúne o aviso de dependências, a licença do Atlas e os avisos da biblioteca padrão no artefato do backend.
    - [cargo.ts](../../scripts/notices/cargo.ts) — Seleciona as dependências normais do grafo Cargo para WebAssembly e localiza seus manifestos fixados no lockfile.
    - [npm.ts](../../scripts/notices/npm.ts) — Percorre os módulos JavaScript em produção e confere as versões exatas com o lockfile do backend.
    - [text.ts](../../scripts/notices/text.ts) — Agrupa os textos de licença e os avisos idênticos sem remover suas atribuições a cada pacote.
  - **origin/**
    - [index.ts](../../scripts/origin/index.ts) — Conduz a conferência com revisões de referência e apresenta o número de coincidências.
    - [compare.ts](../../scripts/origin/compare.ts) — Compara o conteúdo e as sequências de tokens para identificar arquivos ou trechos iguais entre revisões.
    - [references.ts](../../scripts/origin/references.ts) — Indica as revisões de comparação e torna as fontes de referência disponíveis em clones rasos.
    - [repository.ts](../../scripts/origin/repository.ts) — Lista os arquivos do projeto considerados pelo Git, lê as fontes atuais e recupera em lote o conteúdo das revisões históricas.
  - **release/**
    - [index.ts](../../scripts/release/index.ts) — Gera configurações temporárias específicas da instalação e chama o Wrangler para migrar, simular ou publicar os serviços na ordem correta.
    - [command.ts](../../scripts/release/command.ts) — Executa o Wrangler instalado pelo projeto com Bun e propaga falhas de saída.
    - [options.ts](../../scripts/release/options.ts) — Valida os identificadores do banco e do bucket, os dois nomes de Worker e a origem HTTPS.
    - [monitoring.ts](../../scripts/release/monitoring.ts) — Traduz a escolha de monitoramento em um binding explícito e nas opções de privacidade do Workers Logs.
  - **verify/**
    - [index.ts](../../scripts/verify/index.ts) — Aplica os verificadores às árvores dos serviços, scripts, testes e documentação.
    - [layout.ts](../../scripts/verify/layout.ts) — Confere profundidade, índices, nomes e diretórios de agrupamento. Detecta pastas versionáveis ao lado de suites/ na raiz dos testes.
    - [manual.ts](../../scripts/verify/manual.ts) — Compara os caminhos versionáveis da suíte, dos serviços e das ferramentas com as folhas descritas nos mapas para agentes.
    - [spacing.ts](../../scripts/verify/spacing.ts) — Encontra blocos de código e declarações que precisam do espaço previsto nas regras de legibilidade.

- [Mapa para agentes](README.md)
- [Comandos de verificação](../guides/verification.md)
