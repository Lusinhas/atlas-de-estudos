# Verificar código, comportamento e aparência

## O que bloqueia a publicação

O workflow **Atlas** roda nas pull requests. Em um push na `master`, o workflow de publicação chama a mesma verificação para o commit que vai ao ar. As três primeiras etapas começam em paralelo.

| Etapa | O que precisa passar |
| --- | --- |
| Código e dependências | Validação dos workflows com actionlint, estrutura e espaçamento, rustfmt, Clippy nativo e WebAssembly, Biome, TypeScript, comparação de origem, auditorias de Cargo e dos três lockfiles Bun. |
| Compilação dos testes da API | Nextest compila e arquiva os executáveis das suítes Rust descobertas pelo Cargo. O Cargo também executa os testes de documentação. |
| Compilação dos Workers | Compila o backend WebAssembly em release, prepara o frontend e guarda os arquivos dos dois Workers. |
| Contratos da API e testes Bun | Executa os binários Rust já compilados contra os Workers com D1 e R2 locais, os testes do frontend e os dos comandos de publicação. |
| Navegador no computador e Navegador no celular | Cada runner percorre a suíte Playwright completa de um dispositivo. As duas execuções rodam em paralelo e ambas precisam passar. Um teste Playwright marcado com `.only` faz o CI falhar. |
| Pacotes de produção | Exige o sucesso de todas as etapas, baixa os mesmos Workers em um runner limpo e executa `wrangler deploy --dry-run` para o backend e o frontend. |

Os testes de renderização percorrem 33 telas e estados com um acervo temporário, incluindo as quatro abas da aula. Durante a rolagem, verificam o título, os erros de JavaScript, as requisições, as imagens e a largura da página. O botão de sincronização tem uma imagem de referência para cada tamanho de tela. Em caso de falha visual, o GitHub guarda as capturas para inspeção por sete dias.

Entre execuções, o cache do Cargo reaproveita as dependências compatíveis com a toolchain e o perfil de cada job. Na mesma execução, os testes nativos viajam com suas bibliotecas já vinculadas no arquivo do Nextest. O runner de integração pode executá-los sem compilar Rust. O Worker usa bibliotecas geradas separadamente para WebAssembly. A compilação do frontend começa junto com a do backend e confere o SHA-256 das fontes e ilustrações recuperadas do cache. As auditorias consultam os avisos disponíveis a cada execução. O pacote aprovado é o que segue para a publicação na `master`.

[Workflow de verificação](../.github/workflows/verify.yml) · [Configuração da produção](operations.md)

## Verificações de desenvolvimento

```sh
make chromium
make check
make test
```

O primeiro comando prepara o Chromium do Playwright. Em Linux sem as bibliotecas de sistema, use `bun run --cwd tests chromium --only-shell --with-deps`. Os testes de integração iniciam Workers isolados e usam um banco e um bucket temporários. Os testes de navegador percorrem o frontend nas dimensões de um computador e de um celular.

| Tarefa | Comando |
| --- | --- |
| Conferir a árvore de módulos ou o espaçamento | `make check-tree`, `make check-space` |
| Verificar a formatação e executar Clippy nos testes nativos e no Worker WebAssembly | `make check-rust` |
| Verificar Biome e tipos | `make check-ts` |
| Executar testes Rust de domínio e migrações e testes Bun do frontend | `make test-unit` |
| Testar a API via HTTP em Rust e a interface em Chromium após compilar | `make test-http`, `make test-browser` |
| Conferir a sintaxe e as expressões do GitHub Actions | `make check-workflows`, com actionlint instalado |
| Testar a ordem de publicação, os bindings e a interrupção após falha | `make test-operations` |
| Testar só um dispositivo | `bun run --cwd tests browser --project=celular` ou `--project=computador` |
| Consultar avisos das dependências | `make audit`, com cargo-audit instalado |

## Origem da implementação

O primeiro commit da reconstrução, `e98e480`, tem somente a licença e as instruções de contribuição. Os contratos públicos, os metadados do armazenamento e a observação da plataforma orientam o código novo. As ilustrações, as fontes e o conteúdo educacional conservam sua identidade e seus créditos.

`make check-origin` compara arquivos de fontes e testes contra duas revisões fixas, a antiga `master` e a PR de restauração. Em um clone raso, o comando busca em `origin` apenas as revisões que faltam. Para escolher outras revisões, use `make check-origin REFERENCES="base1 base2"`. A ferramenta compara o conteúdo completo por SHA-256 e procura sequências de 80 tokens iguais. A contagem de semelhanças depende da janela, dos arquivos e das revisões informadas. Uma correspondência merece leitura no contexto, especialmente em tipos públicos, migrações e configurações de ferramentas.

## Comparar duas interfaces

Use duas instâncias com acervos equivalentes. O exemplo compara a página inicial e a de curso.

```sh
make visual VISUAL_REFERENCE=http://127.0.0.1:8800 \
  VISUAL_CANDIDATE=http://127.0.0.1:8787 VISUAL_SCREENS="inicio curso"
```

Sem `VISUAL_SCREENS`, o comando percorre todas as páginas cadastradas na suíte. Para conferir o conteúdo após a rolagem, use `VISUAL_POSITION=middle` ou `VISUAL_POSITION=bottom`. O padrão é `top`. O comparador abre cada tela em 1440 × 900 e 390 × 844. Ele espera as fontes e as imagens visíveis e captura a janela com movimento reduzido. As imagens de referência, a página candidata, os mapas de diferença e o relatório JSON ficam em `.atlas/visual`. O relatório separa pixels alterados de diferenças maiores que 16 níveis em algum canal de cor. O comando sinaliza falha quando uma origem não retorna o status esperado, falta o título principal, uma imagem visível não carrega, existe transbordamento horizontal ou o navegador registra um erro. O relatório identifica a origem e a posição da rolagem de cada problema.

O tamanho e o conteúdo dos catálogos afetam a comparação. Confira também a abertura e o fechamento dos painéis, a navegação por teclado e a leitura após desligar a rede. Esses comportamentos podem mudar mesmo com uma imagem estática idêntica.

[Casos visuais](../tests/visual/cases.ts) · [Fluxos Playwright](../tests/browser) · [Verificadores de origem](../scripts/origin)
