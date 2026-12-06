# Verificar código, comportamento e aparência

## O que bloqueia a publicação

O workflow **Atlas** roda nas pull requests. Em um push na `master`, o workflow de publicação chama a mesma verificação para o commit que vai ao ar. A verificação de código, a compilação e a preparação do navegador começam em paralelo.

| Etapa | O que precisa passar |
| --- | --- |
| Código e dependências | Validação dos workflows com actionlint, estrutura e espaçamento, rustfmt, Clippy nativo e WebAssembly, Biome, TypeScript, comparação de origem, cargo-deny, cargo-audit e auditoria dos três lockfiles Bun (frontend, scripts e testes). |
| Compilação dos testes da API | Nextest compila e arquiva os executáveis das suítes Rust descobertas pelo Cargo. O Cargo também executa os testes de documentação. |
| Compilação dos Workers | Compila o backend WebAssembly em release, prepara o frontend e guarda os arquivos dos dois Workers. As ilustrações são recuperadas nos runners que as usam. |
| Contratos da API e testes Bun | Executa os binários Rust já compilados, os testes do frontend e da publicação, e recupera um acervo em outro banco D1 e bucket R2 locais. |
| Navegador no computador e Navegador no celular | O CI descobre os arquivos de cada dispositivo e os distribui em quatro partes, equilibrando o número de casos de cada área. Oito runners executam a matriz em paralelo. Cada um usa até quatro processos, de acordo com os núcleos disponíveis, e todas as partes precisam passar. Um teste Playwright marcado com `.only` faz o CI falhar. |
| Pacotes de produção | Exige o sucesso de todas as etapas, baixa os mesmos Workers em um runner limpo e executa `wrangler deploy --dry-run` para o backend e o frontend. |

Os testes de renderização percorrem as telas de estudo com um acervo temporário, incluindo as quatro abas da aula. Durante a rolagem, verificam o título, os erros de JavaScript, as requisições, as imagens e a largura da página. O botão de sincronização tem uma imagem de referência para cada tamanho de tela. Em caso de falha visual, o GitHub guarda as capturas para inspeção por sete dias.

O job de compilação dos Workers prepara o cache de pacotes do Bun para os demais runners. O GitHub identifica o cache pelo sistema, pela arquitetura, pela versão do Bun e pelos três lockfiles. Depois de uma mudança nas dependências, a instalação pode recuperar pacotes do cache anterior e busca as versões que faltam. Cada instalação continua usando `--frozen-lockfile`.

Entre execuções, o cache do Cargo reaproveita as dependências compatíveis com a toolchain e o perfil de cada job. Na mesma execução, os testes nativos viajam com suas bibliotecas já vinculadas no arquivo do Nextest. O runner de integração pode executá-los sem compilar Rust. O Worker usa bibliotecas geradas separadamente para WebAssembly. A compilação do frontend começa junto com a do backend. O CI mantém caches separados para as fontes OFL e os avisos de licença. O build verifica a integridade dos avisos recuperados e baixa as versões que faltarem. As ilustrações ficam fora do cache e do ZIP dos Workers. Os runners de integração, navegador, empacotamento e publicação recuperam as imagens das fontes oficiais e conferem o SHA-256 antes de usar o frontend. As auditorias consultam os avisos disponíveis a cada execução. O pacote aprovado é o que segue para a publicação na `master`.

| Referência | O que consultar |
| --- | --- |
| [Workflow de verificação](../../.github/workflows/verify.yml) | Etapas executadas pelo CI, suas dependências e os artefatos gerados. |
| [Configuração da produção](operations.md) | Variáveis e sequência de publicação dos Workers. |

## Verificações de desenvolvimento

```sh
make chromium
make install-deny
make check
make test
```

Os dois primeiros comandos preparam o Chromium do Playwright e instalam a versão fixada do cargo-deny. Em Linux sem as bibliotecas de sistema, use `bun run --cwd tests chromium --only-shell --with-deps`. Os testes de integração iniciam Workers isolados e usam um banco e um bucket temporários. Os testes de navegador percorrem o frontend nas dimensões de um computador e de um celular.

| Tarefa | Comando |
| --- | --- |
| Verificar se cada arquivo do projeto tem uma entrada no mapa para agentes | `make check-docs` |
| Conferir a árvore de módulos ou o espaçamento | `make check-tree`, `make check-space` |
| Verificar a formatação e executar Clippy nos testes nativos e no Worker WebAssembly | `make check-rust` |
| Conferir avisos, licenças, versões e origens das crates do backend | `make check-deny` |
| Verificar Biome e tipos | `make check-ts` |
| Executar testes Rust de domínio e migrações e testes Bun do frontend | `make test-unit` |
| Testar a API via HTTP em Rust e a interface em Chromium após compilar | `make test-http`, `make test-browser` |
| Auditar a interface a partir do build local | `bun run --cwd tests audit-design` |
| Conferir a sintaxe e as expressões do GitHub Actions | `make check-workflows`, com actionlint instalado |
| Testar a ordem de publicação, os bindings e a interrupção após falha | `make test-operations` |
| Exportar, restaurar e verificar um acervo de teste em dois ambientes locais | `make test-recovery` |
| Testar só um dispositivo | `bun run --cwd tests browser --project=celular` ou `--project=computador` |
| Consultar avisos das dependências | `make audit`, com cargo-audit instalado |

O cenário de recuperação de senha usa o executável `openssl` para emitir um certificado de curta duração para `127.0.0.1`. O navegador reconhece a chave desse cenário e o cliente da caixa de saída verifica o certificado. Os Workers e as mensagens do Miniflare ficam no computador do teste.

## Auditoria visual

Compile o projeto com `make build` e prepare o Chromium com `make chromium`. A auditoria abre os Workers locais com um acervo temporário e visita as rotas públicas e os estados autenticados de conta e administração em quatro larguras. O relatório inclui o HTML renderizado, a árvore de acessibilidade, medidas, fontes, estilos, capturas completas e detalhes dos elementos interativos. As jornadas da questão e da conta também registram os quadros e as dimensões durante as animações, com e sem movimento reduzido.

```sh
bun run --cwd tests audit-design
bun run --cwd tests audit-design --current http://127.0.0.1:8791 \
  --reference http://127.0.0.1:8792 --width 390 --follow-links --out /tmp/atlas-auditoria
```

As sessões de teste são criadas quando a auditoria inicia o próprio fixture. Para comparar versões, sirva o mesmo acervo sintético nas duas origens locais. Use `--route` e `--width` quantas vezes forem necessárias para limitar o recorte. O modo `--follow-links` explora links internos e lista as rotas restantes quando alcança `--limit`. O processo retorna código 1 quando há diferenças, erros na execução ou rotas pendentes no modo de exploração. O caminho do `relatorio.json` aparece ao final da execução.

## Política de dependências Rust

`make check` inclui `make check-deny`. A política examina o grafo resolvido a partir do lockfile do backend e rejeita vulnerabilidades, versões retiradas do registro, licenças fora da lista permitida, versões declaradas com curinga e registros ou repositórios Git fora da lista aprovada. As versões transitivas duplicadas geram avisos. No lockfile atual, elas vêm de gerações distintas das dependências criptográficas, do roteador Axum e de macros Rust. No CI, o arquivo binário oficial do cargo-deny fica em cache e tem seu SHA-256 conferido antes de cada uso.

`make audit` continua consultando o RustSec com cargo-audit e os três lockfiles Bun. O aviso de manutenção do Chrono, dependência do Workers Rust SDK, continua aparecendo em cargo-audit. A política do cargo-deny registra somente a exceção desse aviso até que o SDK deixe de depender do Chrono ou haja outra versão que resolva o aviso.

| Dependências | O que conferir |
| --- | --- |
| [Política do backend](../../services/backend/deny.toml) | Regras e exceções aplicadas às dependências Rust do Atlas. |
| [Release do cargo-deny](https://github.com/EmbarkStudios/cargo-deny/releases/tag/0.22.3) | Versão e binários oficiais usados no CI. |
| [Aviso RUSTSEC-2026-0543](https://rustsec.org/advisories/RUSTSEC-2026-0543.html) | Aviso sobre a manutenção do Chrono. |

## Origem da implementação

O primeiro commit da reconstrução tem somente a licença e as instruções de contribuição. Os contratos públicos, os metadados do armazenamento e a observação da plataforma orientam o código novo. As ilustrações, as fontes e o conteúdo educacional conservam sua identidade e seus créditos.

`make check-origin` compara arquivos de fontes e testes contra duas revisões fixas, a antiga `master` e a PR de restauração. Em um clone raso, o comando busca em `origin` apenas as revisões que faltam. Para escolher outras revisões, use `make check-origin REFERENCES="base1 base2"`. A ferramenta compara o conteúdo completo por SHA-256 e procura sequências de 80 tokens iguais. A contagem de semelhanças depende da janela, dos arquivos e das revisões informadas. Uma correspondência merece leitura no contexto, especialmente em tipos públicos, migrações e configurações de ferramentas.
