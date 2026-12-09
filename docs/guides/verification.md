# Verificação

Este guia é para quem muda o código do Atlas. Ele explica como rodar os testes no seu computador e o que precisa passar no GitHub antes de uma mudança ir ao ar. Rode todos os comandos na raiz do projeto, depois de `make install`.

## Quero conferir uma mudança antes de abrir a pull request

1. Prepare as ferramentas, uma vez por computador:

   ```sh
   make install PART=chromium
   make install PART=deny
   ```

   O primeiro comando baixa o Chromium usado nos testes de navegador. O segundo instala a versão fixa do cargo-deny, que confere as dependências Rust. Num Linux sem as bibliotecas de sistema do navegador, troque o primeiro por:

   ```sh
   bun run --cwd tests chromium --only-shell --with-deps
   ```

2. Confira o código:

   ```sh
   make check
   ```

   O comando confere a organização dos arquivos, o espaçamento, a documentação para agentes, a formatação e o Clippy do Rust, as dependências Rust, o Biome e os tipos do TypeScript.

3. Rode os testes:

   ```sh
   make test
   ```

   O comando compila o Atlas e roda os testes do backend, do frontend, da publicação, da recuperação e do navegador. Os testes de integração ligam Workers isolados, com um banco e um bucket temporários. Os testes de navegador percorrem o site nas medidas de um computador e de um celular.

## Quero rodar só uma parte

Os comandos `make install`, `make build`, `make check`, `make test` e `make probe` aceitam `PART="…"` com uma ou mais partes, na ordem dada. Sem `PART`, cada um roda as partes padrão listadas em `make help`.

| Quero… | Comando |
| --- | --- |
| Conferir se cada arquivo do projeto aparece no mapa para agentes | `make check PART=docs` |
| Conferir a organização dos módulos e o espaçamento do código | `make check PART="tree space"` |
| Conferir a formatação e rodar o Clippy no código nativo, na suíte HTTP e no WebAssembly | `make check PART=rust` |
| Conferir avisos, licenças, versões e origens das bibliotecas Rust | `make check PART=deny` |
| Conferir o Biome e os tipos do TypeScript | `make check PART=ts` |
| Rodar os testes Rust de domínio e migrações e os testes Bun do frontend | `make test PART="rust frontend"` |
| Testar a API por HTTP contra os Workers, compilando antes; `HTTP_THREADS` limita os cenários em paralelo (2 por padrão) | `make test PART=http` |
| Testar a interface no Chromium, com os Workers já compilados | `make test PART=browser` |
| Testar só um tamanho de tela | `bun run --cwd tests browser --project=celular` ou `--project=computador` |
| Testar a ordem de publicação, os bindings e a parada depois de uma falha | `make test PART=operations` |
| Exportar, restaurar e conferir um acervo de teste em dois ambientes locais | `make test PART=recovery` |
| Conferir a sintaxe dos fluxos do GitHub Actions, com o actionlint instalado | `make check PART=workflows` |
| Consultar os avisos de segurança das dependências, com o cargo-audit instalado | `make check PART=audit` |

O teste de recuperação de senha usa o programa `openssl` para criar um certificado de curta duração para `127.0.0.1`. O navegador confia na chave desse teste, e o cliente da caixa de saída confere o certificado. Os Workers e as mensagens do Miniflare, o simulador local da Cloudflare, ficam no seu computador.

## O que precisa passar no GitHub

O fluxo **Atlas** roda em cada pull request. Num envio para a `master`, o fluxo de publicação roda a mesma verificação antes de publicar. A conferência do código, a compilação e a preparação do navegador começam ao mesmo tempo.

| Etapa | O que precisa passar |
| --- | --- |
| Código e dependências | actionlint nos fluxos, organização e espaçamento, rustfmt, Clippy nativo e WebAssembly, Biome, TypeScript, comparação de origem, cargo-deny, cargo-audit e auditoria dos três lockfiles do Bun (frontend, scripts e testes). |
| Compilação dos testes da API | O Nextest compila e guarda os testes Rust encontrados pelo Cargo. O Cargo também roda os testes da documentação. |
| Compilação dos Workers | Compila o backend em WebAssembly, no modo de produção, prepara o frontend e guarda os arquivos dos dois Workers. |
| Contratos da API e testes Bun | Roda os testes Rust já compilados, os testes do frontend e da publicação, e recupera um acervo em outro banco D1 e outro bucket R2 locais. |
| Navegador no computador e Navegador no celular | Os testes de cada tamanho de tela são divididos em quatro partes com tempo parecido, estimado pela média de cada arquivo em `tests/suites/platform/partition/timings.json`. Oito máquinas rodam as partes ao mesmo tempo, cada uma com um processo por núcleo, até quatro. Todas precisam passar. Um teste Playwright marcado com `.only` faz a verificação falhar. |
| Pacotes de produção | Só roda se tudo acima passar. Baixa os mesmos Workers numa máquina limpa e simula a publicação dos dois com `wrangler deploy --dry-run`. |

Os testes de navegador percorrem as telas de estudo com um acervo temporário, incluindo as quatro abas da aula. Durante a rolagem, conferem o título, os erros de JavaScript, as requisições, as imagens e a largura da página. O atalho **Meu caderno**, na barra superior, é comparado com uma imagem de referência para cada largura de tela. Se uma comparação visual falhar, o GitHub guarda as capturas por sete dias.

Por padrão, os testes de navegador rodam com movimento reduzido, para não esperar animações que o cenário não confere. Um cenário que mede uma animação ou uma transição pede `reducedMotion: "no-preference"` com `test.use` ou `page.emulateMedia` antes de abrir a página.

Depois de mudanças grandes na suíte do navegador, atualize os tempos usados na divisão. Um arquivo ainda sem tempo gravado entra com a mediana do projeto.

```sh
cd tests
PLAYWRIGHT_JSON_OUTPUT_NAME=/tmp/navegador.json bun run browser --reporter=json
bun suites/platform/partition/record.ts /tmp/navegador.json
```

### Como o GitHub reaproveita trabalho

- O job de compilação dos Workers prepara um cache de pacotes do Bun para as outras máquinas. O cache é identificado pelo sistema, pela arquitetura, pela versão do Bun e pelos três lockfiles. Depois de uma mudança nas dependências, a instalação reaproveita o cache anterior e baixa o que falta. Toda instalação usa `--frozen-lockfile`, que recusa versões diferentes das registradas.
- Entre execuções, o cache do Cargo reaproveita as dependências compatíveis com a toolchain e o perfil de cada job.
- Na mesma execução, os testes Rust viajam já compilados dentro do arquivo do Nextest. A máquina de integração roda esses testes sem compilar Rust. O Worker usa bibliotecas compiladas à parte, para WebAssembly. A compilação do frontend começa junto com a do backend.
- As fontes OFL e os avisos de licença têm caches separados. A compilação confere a integridade dos avisos recuperados e baixa os que faltam.
- As auditorias consultam os avisos de segurança atuais em cada execução.

O pacote aprovado é o mesmo que segue para a publicação na `master`.

| Referência | O que consultar |
| --- | --- |
| [Fluxo de verificação](../../.github/workflows/verify.yml) | Etapas do GitHub Actions, as dependências entre elas e os arquivos gerados. |
| [Operação e recuperação](operations.md) | Variáveis e sequência de publicação dos Workers. |

## Regras para as dependências Rust

`make check` inclui a parte `deny`. Ele examina as bibliotecas registradas no lockfile do backend e recusa:

- vulnerabilidades conhecidas;
- versões retiradas do registro;
- licenças fora da lista permitida;
- versões declaradas com curinga;
- registros e repositórios Git fora da lista aprovada.

Versões repetidas de uma mesma biblioteca geram só um aviso. No lockfile atual, elas vêm de gerações diferentes das bibliotecas de criptografia, do roteador Axum e de macros Rust. No GitHub, o binário oficial do cargo-deny fica em cache e tem a impressão digital SHA-256 conferida antes de cada uso.

`make check PART=audit` consulta o banco de avisos RustSec com o cargo-audit e audita os três lockfiles do Bun. O aviso de manutenção do Chrono, uma dependência do SDK de Workers para Rust, continua aparecendo no cargo-audit. A política do cargo-deny abre exceção só para esse aviso, até que o SDK deixe de depender do Chrono ou surja uma versão que o resolva.

| Dependências | O que conferir |
| --- | --- |
| [Política do backend](../../services/backend/deny.toml) | Regras e exceções para as dependências Rust do Atlas. |
| [Release do cargo-deny](https://github.com/EmbarkStudios/cargo-deny/releases/tag/0.22.3) | Versão e binários oficiais usados no GitHub. |
| [Aviso RUSTSEC-2026-0543](https://rustsec.org/advisories/RUSTSEC-2026-0543.html) | Aviso sobre a manutenção do Chrono. |

## Quero conferir a origem do código

O primeiro commit da reconstrução tem só a licença e as instruções de contribuição. O código novo segue os contratos públicos, os formatos do armazenamento e o comportamento observado da plataforma. As ilustrações, as fontes e o conteúdo educacional mantêm a sua identidade e os seus créditos.

```sh
make check PART=origin
```

O comando compara as fontes e os testes com duas versões fixas: a antiga `master` e a pull request de restauração. Num clone parcial, ele baixa de `origin` só as versões que faltam. Para comparar com outras versões, informe-as assim:

```sh
make check PART=origin REFERENCES="base1 base2"
```

A ferramenta compara o conteúdo completo de cada arquivo por SHA-256 e procura trechos de 80 tokens iguais. O número de semelhanças depende da janela, dos arquivos e das versões informadas. Leia cada semelhança no contexto, principalmente em tipos públicos, migrações e configurações de ferramentas.
