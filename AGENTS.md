# Instruções para agentes de IA

Estas regras valem para todo o repositório. As seções seguem a ordem em que você precisa delas: antes de mudar, ao planejar, ao escrever código, ao testar e ao entregar.

Responda sempre ao usuário em português.

## 1. Antes de qualquer mudança

- Leia [SPEC.md](SPEC.md) e [ARCHITECTURE.md](ARCHITECTURE.md) antes de alterar código, testes, configuração ou documentação.
- Use o SPEC.md para saber o comportamento esperado, os contratos HTTP e os limites.
- Use o ARCHITECTURE.md para saber qual serviço e qual módulo respondem pela mudança e de quem eles dependem.
- Use o [mapa para agentes](docs/agents/README.md) para localizar arquivos na árvore anotada e seguir o percurso de cada recurso até os testes.
- Abra os módulos que vai alterar e os que dependem deles. Confirme os contratos públicos e os formatos persistidos (tabelas D1, objetos R2, cookies, JSON da API) antes de implementar.

## 2. Planejar e dividir o trabalho

- Atribua a um subagente responsável cada serviço de `services/` que a tarefa altera.
- Quando dividir um serviço por domínios, mantenha um responsável por domínio. O responsável pelo serviço coordena a integração entre eles.
- Numa reescrita integral, escreva fontes e testes novos. Não restaure implementações nem suítes descartadas. Consulte os contratos públicos, os formatos persistidos, as migrações e o comportamento do SPEC.md para manter a compatibilidade.
- Antes de uma reconstrução integral, crie um backup recuperável e confira que ele restaura. Quando o pedido for começar do zero, remova a implementação anterior numa só operação e só depois construa a nova.
- Antes de acrescentar uma funcionalidade a um domínio, revise o código existente desse domínio. Corrija primeiro o espaçamento, a organização das funções e os casos concretos de encapsulamento em classes. Registre o que verificou e aplique os mesmos critérios aos arquivos novos.

## 3. Organização do código

### 3.1 Onde as regras de estrutura valem

As regras desta seção cobrem fontes, testes e scripts escritos pela equipe. `make check PART=tree` confere estas raízes:

| Raiz | Índice obrigatório em cada diretório |
| --- | --- |
| `services/frontend/src/` | Sim (`index.ts`) |
| `services/frontend/scripts/` | Sim (`index.ts`) |
| `services/frontend/tests/` | Não. O Bun descobre os `.test.ts` |
| `services/backend/crates/<crate>/src/` | Sim (`lib.rs` na raiz, `mod.rs` nos módulos) |
| `services/backend/crates/<crate>/tests/` | Sim (`mod.rs`), porque o compilador Rust exige |
| `tests/suites/` | Só nas pastas dentro de `platform/`, como `platform/hosting/`, porque outras suítes as importam. Exceções: `platform/release/` e `platform/structure/`. Em `features/`, o índice é opcional |
| `scripts/src/` | Sim (`index.ts`) |

Ficam fora dessas regras e seguem a organização exigida pela ferramenta: manifestos de workspace, configuração de ferramenta na raiz do serviço (como `wrangler.jsonc`, `biome.json` e `playwright.config.ts`), migrações, dados, ativos estáticos e artefatos gerados.

Não crie código fora dessas raízes. A verificação recusa `services/backend/src/` e `services/backend/tests/`, pastas com arquivos em `tests/` ao lado de `suites/` e código em `scripts/` fora de `scripts/src/`.

### 3.2 Profundidade

- Conte a profundidade em diretórios abaixo da raiz da tabela acima.
- Prefira um ou dois níveis. Três é o máximo.
- Exemplo no frontend: `services/frontend/src/features/lesson/examples/card.tsx` ocupa três níveis (`features`, `lesson`, `examples`). Uma pasta dentro de `examples/` passaria do limite.
- Exemplo no backend: `services/backend/crates/functionality/src/queries/accounts/student/session.rs` ocupa três níveis (`queries`, `accounts`, `student`). A crate e o `src/` não contam.
- Use o caminho mais curto que ainda deixe clara a responsabilidade de cada grupo.

### 3.3 Limite de arquivos por diretório

- Cada diretório tem no máximo quatro arquivos de código além do índice.
- Contam como código os arquivos `.ts`, `.tsx`, `.rs`, `.css` e `.sql`, inclusive `.test.ts` e `.spec.ts`. Arquivos de dados, imagens e Markdown não contam.
- Exemplo: `services/frontend/src/features/lesson/examples/` tem `index.ts` e quatro arquivos (`card.tsx`, `choices.ts`, `opening.tsx`, `worked.tsx`). Um quinto arquivo obriga a dividir a pasta em subdiretórios por responsabilidade.

### 3.4 Diretório de agrupamento e diretório final

Todo diretório é de um destes dois tipos:

- **Agrupamento:** contém subdiretórios e, no máximo, o índice. Nenhum outro arquivo de código fica ao lado dos subdiretórios.
- **Final:** contém só arquivos, sem subdiretórios, e pelo menos uma implementação além do índice.

Exemplos:

- `services/frontend/src/features/` é de agrupamento: tem só `index.ts` e as pastas das funcionalidades.
- `tests/suites/features/access/` é de agrupamento sem índice: tem só `dialog/` e `password/`.
- `services/frontend/src/features/lesson/examples/` é final.
- Errado: um `support.ts` ao lado de subdiretórios. Mova-o para um subdiretório próprio, como `support/`, ou para o índice.

### 3.5 Índices

- Use `index.ts` no TypeScript, `mod.rs` nos módulos Rust e `lib.rs` na raiz da crate.
- Use o índice como entrada do módulo: ele declara ou reexporta o que o diretório oferece.

### 3.6 Nomes

- Nomeie arquivos e diretórios com uma palavra em inglês, só com letras minúsculas: `worked.tsx`, `session.rs`, `examples/`.
- Errado: `workedExample.tsx`, `worked-example.tsx`, `worked_example.rs`.
- Preserve as extensões compostas das ferramentas: `.test.ts`, `.spec.ts`.

### 3.7 Responsabilidade e tamanho

- Organize o código por domínio e responsabilidade. Dedique cada arquivo a uma responsabilidade.
- Separe persistência, transporte, validação e apresentação quando mudam por motivos independentes.
- Prefira funções de até 25 linhas e arquivos de 40 a 80 linhas.
- Quando um arquivo passar de 100 linhas, divida-o em responsabilidades coesas. No Rust, o `#[cfg(test)] mod tests` ao fim do arquivo fica fora dessa conta.
- Ao dividir, preserve nomes legíveis e não quebre uma mesma operação em pedaços sem sentido próprio.
- Use uma classe quando várias operações da mesma responsabilidade compartilham estado, dependências ou invariantes. Encapsule nela o ciclo de vida e as regras comuns.
- Para operações puras que repetem a mesma transformação, extraia uma função compartilhada em vez de uma classe.
- Centralize regras repetidas num só lugar.

### 3.8 Ordem das declarações

- Ordene o arquivo para que o fluxo possa ser lido de cima para baixo: imports agrupados por origem, contratos e constantes, a operação pública principal e, em seguida, seus auxiliares na ordem em que são usados. Respeite dependências de inicialização.
- Numa classe, apresente o estado e o construtor, os métodos públicos na ordem em que o consumidor os chama e depois os auxiliares privados.
- Num arquivo de testes, apresente primeiro o fluxo principal e depois as variações.

### 3.9 Formatação e legibilidade

- Limite as linhas a 88 colunas. O Biome e o rustfmt usam esse limite.
- Distribua em várias linhas assinaturas, tipos, argumentos e propriedades JSX longos.
- Exceção: literais indivisíveis, como URLs e vetores de teste, podem passar de 88 colunas.
- Em esquemas e objetos compostos, ponha cada propriedade aninhada na própria linha.
- Separe registros independentes com uma linha em branco. Organize consultas SQL longas com uma cláusula por linha.
- Aplique esses cuidados também ao conteúdo das macros Rust, como `json!`, que pode ficar fora da formatação do rustfmt.
- Separe com uma linha em branco a preparação, a validação, o processamento e o retorno quando forem etapas distintas.
- Dentro de um laço, separe com uma linha em branco a leitura, o cálculo e a escrita.
- Mantenha juntas, sem linha em branco, as declarações de uma mesma operação.
- Deixe uma linha em branco entre funções e métodos. `make check PART=space` confere esse espaçamento.
- Escreva uma instrução por linha. Use chaves em todo bloco condicional e todo laço.
- Não escreva comentários. Dê nomes claros aos valores intermediários.

## 4. Frontend (`services/frontend/`)

- Escreva o site em TypeScript.
- Organize `src/` assim: `application/` para a composição da aplicação e dos Workers, `features/` para as funcionalidades, `ui/` para os componentes compartilhados e `styles/` para as folhas de estilo.
- Para importar ou reexportar um módulo de outra parte de `src/`, use o atalho `~/`, como `~/ui/page`.
- Para arquivos do mesmo diretório e de seus descendentes, use `./`.
- Em `src/`, não use `../`: um módulo fora do próprio diretório é outra parte de `src/` e usa `~/`.

## 5. Backend (`services/backend/`)

### 5.1 Workspace

O backend é um workspace Cargo em Rust, com Axum, e quatro crates em `crates/`. Cada crate é uma camada:

| Crate | Responsabilidade |
| --- | --- |
| `application` | Entrada `cdylib` do Worker, eventos agendados, manutenção e composição do roteador |
| `functionality` | As funcionalidades |
| `infrastructure` | D1, lotes, cache, réplica, criptografia e monitoramento |
| `interface` | Mecânica HTTP, modelos de resposta e contratos OpenAPI |

- As dependências seguem a ordem `application` → `functionality` → `infrastructure` → `interface`, sem ciclos.
- Exceção: os testes externos de `infrastructure` usam `functionality` como `dev-dependency`. Não use `functionality` no código de `infrastructure/src/`.
- Declare dependências, lints e o perfil de release no `Cargo.toml` da raiz do workspace.
- As migrações D1 ficam em `services/backend/migrations/`.

### 5.2 Pastas dentro de cada crate

Organize o `src/` de cada crate por papel técnico. Use só os papéis de que a crate precisa:

| Pasta | Papel |
| --- | --- |
| `routes/` | Monta os roteadores |
| `handlers/` | Extrai o pedido HTTP e monta a resposta |
| `services/` | Guarda as regras |
| `queries/` | Reúne o SQL e as instruções do D1 |
| `models/` | Define os tipos e a serialização |

- Em `functionality`, cada papel tem uma pasta por domínio: `accounts`, `catalog`, `editor`, `library` e `notebook`. Exemplo: `functionality/src/handlers/accounts/student/`.
- Exceção: `interface/src/contracts/` guarda os contratos OpenAPI e não segue os cinco papéis.

### 5.3 Imports no Rust

A regra é de legibilidade, não de contagem de usos.

- Importe com `use` no início do módulo todo caminho que pesaria na leitura se escrito no local, mesmo que apareça uma só vez.
- Mantenha o caminho qualificado no local só quando ele acrescenta clareza: para desfazer uma ambiguidade entre nomes iguais ou numa chamada avulsa e conhecida.
- Mantenha os imports, inclusive os glob, agrupados no início do módulo.

Certo:

```rust
use rusqlite::types::ValueRef;

match value {
    ValueRef::Integer(number) => number,
    _ => 0,
}
```

Errado: escrever `rusqlite::types::ValueRef::Integer(number)` dentro do `match`.

Certo: `std::mem::take(&mut buffer)` no local, porque é uma chamada avulsa e conhecida.

## 6. Testes

- Cada serviço tem seus testes ao lado de `src/`:
  - Frontend: `services/frontend/tests/`, com arquivos `.test.ts` que o Bun descobre.
  - Backend, testes unitários de código interno: no próprio arquivo, num `#[cfg(test)] mod tests` ao fim do módulo testado.
  - Backend, testes externos: em `services/backend/crates/<crate>/tests/`. São os que usam só a API pública da crate, o banco montado pelas migrações ou os Workers compilados.
- Cada crate tem um só alvo de testes externos. O índice `tests/mod.rs` fica direto em `tests/`, ao lado dos subdiretórios dos cenários, sem pasta intermediária. Os alvos são `http` (`application`), `catalog` (`functionality`) e `database` (`infrastructure`).
- Não crie testes em `services/backend/tests/`.
- Escreva os testes de sistema, independentes dos serviços, em `tests/suites/`, inclusive os fluxos Playwright no computador e no celular.
- Na suíte de sistema, o Bun descobre os `.test.ts` e o Playwright descobre os `.spec.ts`. Agrupe os cenários e seus auxiliares por funcionalidade.
- As regras de estrutura da seção 3 valem para todas as pastas de testes, com os índices indicados na tabela da seção 3.1.

## 7. Experiência visual

O [sistema visual](docs/guides/design.md) detalha tokens, componentes e movimento. As regras abaixo valem para todas as páginas, incluindo leitura, busca, provas, redação, treino, caderno, configurações e administração.

### 7.1 Direção e texto

- Trate o Atlas como uma plataforma de estudos para muitos alunos.
- Escreva títulos, instruções e ações em português claro e profissional.
- Siga a direção profissional e institucional. A identidade vem do caderno de prova, do cartão-resposta, do livro didático e das marcas de estudo, aplicados com moderação.
- Evite o visual típico de sites gerados por IA e de modelos genéricos de SaaS. Não use:
  - brilhos nem texto em degradê;
  - sobretítulos em caixa alta sobre todo título;
  - grades de cartões com ícone, título e descrição;
  - etiquetas em pílula por toda parte;
  - faixas alternadas, faixas corridas, cursores ornamentais nem pontilhados;
  - barras, traços ou sublinhados coloridos decorativos.

### 7.2 Temas e cores

- Ofereça os temas claro e escuro com o mesmo conjunto de tokens.
- Use a preferência do sistema por padrão. O painel **Aparência** grava Claro, Escuro ou Sistema num cookie que o Worker lê antes da primeira pintura.
- Use o azul de caneta nas ações e branco e tinta nas superfícies.
- Marque a seleção com o cinza suave de `--choice` e `--nav-current`. Não use preenchimento preto ou azul na seleção.
- Use cores de área legíveis como texto nos dois temas.
- Mantenha contraste WCAG 2.2 AA nos textos e 3:1 nos controles.

### 7.3 Tipografia, ícones e artes

- Use Instrument Sans nos títulos, na navegação, nos rótulos e nos botões, com espaçamento negativo nos títulos.
- Use Schibsted Grotesk no texto corrido e nos campos.
- Dê hierarquia forte e espaço de leitura ao texto.
- Use os ícones do IBM Carbon pelo componente `Icon` (`~/ui/elements`).
- Use só artes já publicadas na internet com licença de uso, com o crédito correspondente, preparadas pelo build.
- Reserve as ilustrações para as páginas de seção, os estados vazios e as páginas de erro.

### 7.4 Moldura do site

- Use uma barra superior fixa com a marca e a busca. Para quem entrou, a barra mostra **Meu caderno**. Para quem visita, mostra **Aparência** e **Entrar**.
- Use um menu lateral retrátil, da altura da tela sob a barra, com:
  - as seções de estudo e suas subpáginas;
  - o grupo **Seu caderno**;
  - o item **Mais**, com créditos, documentação da API e acesso da equipe;
  - fixa no pé, a linha da conta com avatar, nome e engrenagem. Ela abre o menu da conta: **Minha conta**, aparência, **Pausar animações**, **Área editorial** (só para a equipe) e **Sair**.
- O botão **Recolher menu** troca o menu por um trilho de ícones com dicas. A escolha fica num cookie aplicado antes da primeira pintura.
- Abaixo de 1024 px, o menu lateral vira uma gaveta.
- Nas páginas de configurações, o menu lateral mostra o menu de configurações da página no lugar das seções.
- O site não tem rodapé.

### 7.5 Páginas, caixas e controles

- Comece cada página com o cabeçalho de página: o caminho (só a partir do segundo nível), o título com uma ação principal, a linha de metadados e, quando houver, as abas locais.
- Ponha cada bloco de conteúdo numa caixa com cabeçalho. Organize os dados como pares de rótulo e valor.
- Use caixas e botões retangulares, com cantos de 2 a 8 px, bordas de 1 px e sombras discretas em camadas.
- Separe com clareza os botões vizinhos: use grupos com bordas compartilhadas, barras de ferramentas com divisores e espaçamento consistente.
- Use a barra de filtros compartilhada nos catálogos e as peças de configurações nas páginas de conta e de administração.
- Nomeie cada ação de forma explícita, como **Sair** e **Limpar filtros**.
- Dê destaque visual aos controles de abertura, às perguntas frequentes e aos seletores.

### 7.6 Movimento

- Anime com intenção os botões, as mudanças de tamanho e de cor, as trocas de página, os menus, os painéis, a seleção e o redimensionamento.
- Siga a linguagem de movimento do sistema visual: entrada rápida e retorno suave, menus que se desenrolam na entrada e se recolhem na saída, e trocas que podem ser interrompidas.
- Respeite a preferência por movimento reduzido e o botão **Pausar animações**. Os dois deixam todo movimento imediato.

### 7.7 Conferência visual

- Confira navegação, foco, contraste, legibilidade e dimensões no celular e no computador, nos dois temas.

## 8. Plataforma e segurança

- Execute o site e a API só em Cloudflare Workers. Use D1 para os dados relacionais e R2 para os arquivos.
- No desenvolvimento local, use o runtime de Workers (`make dev` ou `make serve`).
- Não adicione Docker nem servidores alternativos ao projeto.
- O domínio público pertence ao Worker do frontend. Ele encaminha `/api/*` ao Worker do backend pelo binding de serviço `API`.
- Configure os dois Workers por variáveis de ambiente.
- Centralize a configuração de publicação em `scripts/src/release/`.
- Mantenha tokens e credenciais S3 fora das configurações geradas e dos bundles.
- Publique a plataforma a partir da raiz com `make deploy`.
- Mantenha o monitoramento e os alertas opcionais. Nos eventos de erro, registre só categorias conhecidas e o status.
- No monitoramento, preserve a privacidade dos termos de busca, da sessão editorial e do conteúdo do caderno da conta. Não os inclua em eventos, logs ou alertas.
- Proteja o acervo e os dados dos estudantes: anotações, respostas, rascunhos e progresso guardados no caderno da conta.
- Valide as entradas nas fronteiras do sistema.
- Priorize segurança, velocidade e facilidade de manutenção. Confira autorização, persistência, concorrência e desempenho pelos fluxos que as pessoas usam.

## 9. Verificar e entregar

### 9.1 Comandos

Rode todos os comandos na raiz. `make check`, `make test`, `make build`, `make install` e `make probe` aceitam `PART="…"` com uma ou mais partes. Sem `PART`, rodam as partes padrão. `make help` lista tudo.

| Objetivo | Comando |
| --- | --- |
| Estrutura de diretórios, nomes e índices | `make check PART=tree` |
| Espaçamento entre funções e blocos | `make check PART=space` |
| Árvore anotada e links do mapa para agentes | `make check PART=docs` |
| rustfmt e Clippy, nativo e WebAssembly, com avisos como erros | `make check PART=rust` |
| Licenças e avisos das dependências Rust | `make check PART=deny` |
| Biome e tipos do TypeScript | `make check PART=ts` |
| Todas as verificações padrão (`tree space docs rust deny ts`) | `make check` |
| Testes Rust | `make test PART=rust` |
| API por HTTP contra os Workers | `make test PART=http` |
| Testes do frontend | `make test PART=frontend` |
| Todos os testes padrão (`rust http frontend operations recovery browser`) | `make test` |

`make check-tree`, `make check-space` e `make check-docs` são atalhos de `make check PART=tree`, `PART=space` e `PART=docs`. As partes opcionais `origin`, `workflows` e `audit` rodam só quando pedidas. O fluxo `.github/workflows/verify.yml` roda as verificações e os testes em cada pull request. Os detalhes estão no [guia de verificação](docs/guides/verification.md).

### 9.2 Antes de entregar

- Antes de entregar cada serviço, rode a verificação estrutural, a checagem de tipos e os testes do próprio serviço:
  - Frontend: `make check PART="tree space ts"` e `make test PART=frontend`.
  - Backend: `make check PART="tree space rust"` e `make test PART="rust http"`.
- Registre o que rodou e os resultados.
- A integração roda `make check` e `make test` com os serviços juntos.
- Antes de encerrar qualquer entrega, rode `make check PART="tree space docs"`.
- Depois da implementação e da integração, faça uma revisão independente de todo o repositório. Confira estrutura, responsabilidades, ordem, legibilidade, segurança, consultas, compatibilidade e fluxos de uso. Corrija o que encontrar e repita as verificações afetadas.

### 9.3 Trabalhar com eficiência

- Durante o trabalho, rode só os testes que cobrem o que mudou: um arquivo de cenários (`cd tests && bun run browser suites/<caminho>.spec.ts`), um filtro `-g "<nome>"`, `make test PART=frontend` ou um filtro do Cargo (`cargo test <nome>`).
- Rode a suíte completa do navegador e `make test` uma vez, no fim. Não repita uma suíte completa que já passou se o código não mudou desde então.
- Quando um teste falhar, rode de novo só esse teste. Para conferir se ele é instável, use `--repeat-each=<n>` nele, não a suíte inteira.
- Não recompile um serviço que não mudou. Reaproveite o build existente com `PREBUILT=1`, o `node_modules` e o diretório `target` do Cargo. Não reinstale dependências.
- Rode primeiro as verificações baratas e pare na primeira falha: `make check PART="tree space docs ts"` antes de `make check PART=rust` e da suíte do navegador.
- Procure antes de abrir e leia só os trechos necessários dos arquivos. Não releia um arquivo que acabou de escrever.
- Não abra arquivos gerados grandes, logs inteiros nem capturas de tela em tamanho original. Use o fim do log, um filtro ou uma cópia reduzida da imagem.
- Faça o que foi pedido, sem extras. Se um item se mostrar grande e de pouco valor, relate-o em vez de gastar tempo nele.
- Use limites de tempo em comandos longos. Encerre os servidores e navegadores que abriu ao terminar.
- Escreva relatos curtos, com os números reais de testes e verificações. Não repita o pedido inteiro.

### 9.4 Documentação

- Atualize o [SPEC.md](SPEC.md) quando mudar um comportamento, um contrato ou um limite.
- Atualize o [ARCHITECTURE.md](ARCHITECTURE.md) quando mudar o fluxo entre serviços, as responsabilidades, a persistência ou os controles de acesso.
- Registre comandos operacionais e verificações nos guias de `docs/guides/`.
- Ao criar, remover ou mover um arquivo, atualize sua folha na árvore anotada de `docs/agents/` e rode `make check PART=docs`.
- Quando o fluxo de um recurso mudar, revise também seu percurso em [docs/agents/features.md](docs/agents/features.md).
- Reúna referências e próximos passos em listas ou tabelas, com rótulos que indiquem o destino.
- Quando um link fizer parte de uma frase, integre-o ao texto. Não acrescente links soltos ao fim de um parágrafo.

## 10. Commits

- Use [Conventional Commits](https://www.conventionalcommits.org/pt-br/) em todos os commits.
- Escreva a primeira linha como `tipo(escopo): assunto` ou `tipo: assunto`. O assunto é breve, em português, com o verbo no infinitivo. Exemplo: `docs(agentes): reorganizar as instruções por etapa`.
- Deixe uma linha em branco depois do assunto.
- Escreva um corpo detalhado em português, explicando o que mudou e por quê.
