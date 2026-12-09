# Instruções para agentes de IA

## Antes de qualquer mudança

- Leia [SPEC.md](SPEC.md) e [ARCHITECTURE.md](ARCHITECTURE.md) antes de alterar código, testes, configuração ou documentação. Use a especificação para identificar o comportamento esperado e a arquitetura para localizar a responsabilidade e as dependências.
- Inspecione os módulos que serão alterados e as fronteiras que a mudança afeta. Confirme os contratos e formatos persistidos antes de implementar.
- [Mapa para agentes](docs/agents/README.md) — Localize arquivos na árvore anotada por serviço e acompanhe o percurso de cada recurso até seus testes.

## Planejar e executar

- Atribua cada serviço de `services/` a um subagente responsável. Quando dividir o trabalho entre domínios do mesmo serviço, mantenha um responsável por domínio e coordene a integração com o responsável pelo serviço.
- Comece uma reescrita integral com fontes e testes novos. Consulte contratos públicos, formatos persistidos, migrações e comportamento esperado para manter compatibilidade. Não restaure implementações e suítes descartadas.
- A regra de diretórios cobre fontes, testes e scripts escritos pela equipe. Manifestos de workspace, configuração de ferramenta na raiz do serviço, dados, ativos estáticos e artefatos gerados conservam a organização exigida por suas ferramentas.

## Organização do código

- Use nomes em inglês de uma palavra para arquivos e diretórios. Preserve as convenções de extensão das ferramentas, como `.test.ts`.
- Organize o código por domínio e responsabilidade. Use o caminho mais curto que preserve uma responsabilidade clara em cada grupo. Conte a profundidade a partir de `src/` no frontend, do `src/` de cada crate em `services/backend/crates/` e de `tests/suites/` na suíte de sistema. Prefira um ou dois diretórios. Três são o máximo, inclusive na suíte de sistema. Por exemplo, `src/features/reading/examples/card.tsx` ocupa três níveis.
- Cada diretório de código ou testes contém um índice e no máximo quatro arquivos além dele. Use `index.ts` no TypeScript, `mod.rs` nos módulos Rust e `lib.rs` na raiz da crate. Um diretório de agrupamento contém apenas esse arquivo e subdiretórios. Um diretório final contém apenas arquivos e inclui pelo menos uma implementação além de `index.ts`.
- Use o índice como entrada do módulo. Dê um propósito claro a cada arquivo. Divida arquivos grandes por responsabilidade e mantenha as dependências explícitas.
- Em esquemas e objetos compostos, apresente cada propriedade aninhada em sua própria linha. Separe registros independentes com uma linha em branco e organize consultas longas por cláusula. Aplique o mesmo cuidado às macros Rust, cujo conteúdo pode ficar fora da formatação automática.
- Limite o código quebrável a 88 colunas. Distribua assinaturas, tipos, argumentos e propriedades JSX longos em várias linhas. Literais indivisíveis, como URLs e vetores de teste, podem ocupar uma linha maior.
- Prefira funções de até 25 linhas e arquivos focados de 40 a 80 linhas. Ao ultrapassar 100 linhas, separe responsabilidades coesas. No Rust, o `mod tests` ao fim do arquivo fica fora dessa conta. Preserve nomes legíveis e a continuidade de uma mesma operação.
- Separe com uma linha em branco a preparação, a validação, o processamento e o retorno quando forem etapas distintas. Dentro de um laço, dê espaço entre a leitura, o cálculo e a escrita. Mantenha juntas as declarações que descrevem uma só operação.
- Escreva uma instrução por linha e use chaves em blocos condicionais e laços. Escreva código sem comentários e dê nomes claros a valores intermediários.
- Use classes quando várias operações de uma mesma responsabilidade compartilham estado, dependências ou invariantes. Encapsule nesse objeto o ciclo de vida e as regras comuns. Para operações puras que apenas repetem uma transformação, extraia uma função compartilhada.
- Dedique cada arquivo a uma responsabilidade. Separe persistência, transporte, validação e apresentação quando tiverem motivos independentes para mudar. Mantenha um pequeno grupo de módulos relacionados por diretório.
- Organize as declarações para que seja possível seguir o fluxo do arquivo. Agrupe os imports por origem, apresente os contratos e constantes necessários, e deixe a operação pública principal seguida de seus auxiliares em ordem de uso. Respeite dependências de inicialização.
- Em classes, apresente o estado e o construtor, os métodos públicos na sequência em que o consumidor os usa e os auxiliares privados relacionados. Em testes, ordene os cenários para apresentar o fluxo principal e depois as variações.
- Antes de prosseguir com novas funcionalidades, revise todo o código já existente do domínio. Corrija primeiro o respiro, a organização das funções e os casos concretos de encapsulamento em classes. Registre as verificações e aplique os mesmos critérios aos novos arquivos.
- Priorize segurança, velocidade e facilidade de manutenção. Centralize regras repetidas e valide entradas nas fronteiras do sistema. Verifique autorização, persistência, concorrência e desempenho pelos fluxos que as pessoas usam.

## Plataforma

- Execute o site e a API exclusivamente em Cloudflare Workers. Use D1 para os dados relacionais e R2 para os arquivos. O desenvolvimento local usa o runtime de Workers.
- Publique a plataforma a partir da raiz com `make deploy`. O domínio público pertence ao Worker do frontend, que encaminha `/api/*` ao Worker do backend pelo binding de serviço `API`.
- Use variáveis do ambiente para configurar os dois Workers. Centralize a configuração de publicação em `scripts/src/release/` e mantenha tokens e credenciais S3 fora de configurações geradas e bundles.
- Mantenha Docker e servidores alternativos fora do projeto.
- Antes de uma reconstrução integral, crie e verifique um backup recuperável. Quando a solicitação for começar do zero, remova a implementação anterior em uma operação antes de construir a nova.
- Mantenha monitoramento e alertas opcionais. Nos eventos de erro, use categorias conhecidas e status. Preserve a privacidade dos termos de busca, da sessão editorial e dos dados do cofre.
- Proteja o acervo, as anotações, as respostas, os rascunhos, o progresso e as frases de sincronização dos estudantes.

## Experiência visual

- Trate o Atlas como uma plataforma de estudos para muitos alunos. Use português claro e profissional nos títulos, instruções e ações.
- Siga a direção profissional e institucional descrita no [sistema visual](docs/guides/design.md): a identidade vem do caderno de prova, do cartão-resposta, do livro didático e das marcas de estudo, aplicados com moderação. Evite o visual típico de sites gerados por IA e o visual genérico de modelos de SaaS: nada de brilhos, texto em degradê, sobretítulos em caixa alta sobre todo título, grades de cartões com ícone, título e descrição, etiquetas em pílula por toda parte, faixas alternadas, cursores ornamentais, faixas corridas ou pontilhados.
- Ofereça os temas claro e escuro com o mesmo conjunto de tokens. A preferência do sistema vale por padrão, e o painel **Aparência** grava Claro, Escuro ou Sistema num cookie que o Worker lê antes da primeira pintura. Use o azul de caneta nas ações, branco e tinta nas superfícies, a seleção num tom suave de cinza (`--choice` e `--nav-current`), sem preenchimento preto ou azul, e cores de área legíveis como texto nos dois temas. Mantenha contraste WCAG 2.2 AA nos textos e 3:1 nos controles.
- Use Instrument Sans nos títulos, na navegação, nos rótulos e nos botões, com espaçamento negativo nos títulos, e Schibsted Grotesk no texto corrido e nos campos, com hierarquia forte e espaço de leitura. Use os ícones do IBM Carbon pelo componente `Icon`. Use artes já publicadas na internet com licença de uso e crédito correspondente, preparadas pelo build.
- Aplique a direção visual a todas as páginas, incluindo leitura, busca, provas, redação, treino, caderno, configurações e administração.
- Use uma barra superior fixa com a marca, a busca e **Meu caderno** para quem entrou, ou **Aparência** e **Entrar** para quem visita, e um menu lateral retrátil, da altura da tela sob a barra, com as seções de estudo e suas subpáginas, o grupo **Seu caderno**, o item **Mais** (créditos, documentação da API e acesso da equipe) e, fixa no pé, a linha da conta com avatar, nome e engrenagem, que abre o menu da conta (**Minha conta**, aparência, **Pausar animações**, **Área editorial** para a equipe e **Sair**). O botão **Recolher menu** troca o menu por um trilho de ícones com dicas, e a escolha fica num cookie aplicado antes da primeira pintura. Abaixo de 1024 px o menu lateral vira uma gaveta. Nas páginas de configurações, o menu lateral troca as seções pelo menu de configurações da página. O site não tem rodapé.
- Prefira caixas e botões retangulares com cantos de 2 a 8 px, bordas de 1 px e sombras discretas em camadas. Ponha cada bloco de conteúdo numa caixa com cabeçalho e organize os dados como pares de rótulo e valor. Não use barras, traços ou sublinhados coloridos decorativos. Separe com clareza os botões vizinhos: use grupos com bordas compartilhadas, barras de ferramentas com divisores e espaçamento consistente. Use a barra de filtros compartilhada nos catálogos e as peças de configurações nas páginas de conta e de administração.
- Comece cada página com o cabeçalho de página: o caminho só a partir do segundo nível, o título com uma ação principal, a linha de metadados e, quando houver, as abas locais. Reserve as ilustrações para as páginas de seção, os estados vazios e as páginas de erro.
- Nomeie cada ação de forma explícita, inclusive **Sair** e **Limpar filtros**. Dê destaque visual aos controles de abertura, às perguntas frequentes e aos seletores.
- Faça transições intencionais em botões, mudanças de tamanho e de cor, mudanças de página, menus, painéis, seleção e redimensionamento, seguindo a linguagem de movimento do sistema visual: entrada rápida e retorno suave, menus que se desenrolam na entrada e se recolhem na saída e trocas interrompíveis. Respeite a preferência por movimento reduzido e o botão **Pausar animações**.
- Confira navegação, foco, contraste, legibilidade e dimensões no celular e no desktop, nos dois temas.

## Convenções dos serviços

- A pasta `services/` contém os serviços independentes `backend/` e `frontend/`. Use Rust e Axum no backend e mantenha o TypeScript do site no frontend. Cada serviço tem seu manifesto e lockfile. O Makefile coordena builds e testes a partir da raiz.
- O backend é um workspace Cargo com quatro crates em `crates/`, cada uma uma camada: `application` (entrada `cdylib` do Worker, eventos, manutenção e composição do roteador), `interface` (mecânica HTTP, modelos de resposta e contratos OpenAPI), `infrastructure` (D1, lotes, cache, réplica, criptografia e monitoramento) e `functionality` (as funcionalidades). Dependências, lints e o perfil de release ficam no `Cargo.toml` da raiz do workspace. As dependências seguem a ordem `application` → `functionality` → `infrastructure` → `interface`, sem ciclos.
- Dentro de cada crate, organize o `src/` por papel técnico: `routes/` monta os roteadores, `handlers/` extrai o pedido HTTP e monta a resposta, `services/` guarda as regras, `queries/` reúne o SQL e as instruções do D1 e `models/` define os tipos e a serialização. Em `functionality`, cada papel tem uma pasta por domínio (`accounts`, `catalog`, `editor`, `library` e `notebook`). Use só os papéis que a crate precisa.
- No frontend, separe a composição da aplicação em `application/`, as funcionalidades em `features/` os componentes compartilhados em `ui/` e as folhas de estilo em `styles/`.
- No frontend, use `~/` para importar ou reexportar módulos de outra parte de `src/`. Use `./` para arquivos do mesmo diretório e seus descendentes.
- No Rust, deixe referências qualificadas únicas no local e importe símbolos repetidos no início do módulo. Conte referências em todo o arquivo, inclusive em assinaturas, atributos, derives e macros. Mantenha imports agrupados e glob no início do módulo.

## Verificar e entregar

- Antes de entregar cada serviço, execute a verificação estrutural, a checagem de tipos e os testes próprios. Registre o que foi executado e seus resultados. A integração testa os serviços em conjunto.
- Escreva os testes do frontend em `tests/`, ao lado de `src/`. No backend, escreva os testes unitários de código interno no próprio arquivo, num `#[cfg(test)] mod tests` ao fim do módulo que exercitam, e os testes externos, que usam só a API pública da crate, o banco montado pelas migrações ou os Workers compilados, em `crates/<crate>/tests/`. Cada crate tem um único alvo de testes externos, cujo índice `tests/mod.rs` fica direto em `tests/`, ao lado dos subdiretórios dos cenários, sem uma pasta intermediária. Não mantenha testes soltos em `services/backend/tests/`. Na suíte de sistema em `tests/suites/`, deixe o Bun e o Playwright descobrirem os arquivos `.test.ts` e `.spec.ts`. Agrupe os cenários e seus auxiliares por funcionalidade, com até quatro arquivos de código por pasta. Essas suítes dispensam índices quando o executor descobre os cenários por nome. Em pastas de agrupamento, coloque os cenários e auxiliares em subdiretórios. O único arquivo de código permitido ao lado dos subdiretórios é o índice. Rode `make check-tree` e `make check-space` antes de encerrar uma entrega.
- Depois da implementação e da integração, faça uma revisão independente de todo o repositório. Verifique estrutura, responsabilidades, ordem, legibilidade, segurança, consultas, compatibilidade e fluxos de uso. Corrija os problemas encontrados e repita as verificações relevantes.
- No Rust, execute rustfmt e Clippy para o alvo WebAssembly, com avisos tratados como erros. No TypeScript, verifique o Biome e os tipos. Use `make check` e `make test` para validar o conjunto.
- Escreva testes de sistema independentes em `tests/` na raiz, inclusive fluxos Playwright em desktop e celular.
- Atualize [SPEC.md](SPEC.md) quando mudar um comportamento, contrato ou limite. Atualize [ARCHITECTURE.md](ARCHITECTURE.md) quando mudar o fluxo entre serviços, as responsabilidades, a persistência ou os controles de acesso. Use os guias em `docs/` para comandos operacionais e verificações.
- Na documentação, reúna referências e próximos passos em listas ou tabelas com rótulos que indiquem o destino. Quando um link fizer parte de uma frase, integre-o ao texto. Evite acrescentar links soltos ao fim de um parágrafo.
- Atualize a árvore anotada ao criar, remover ou mover um arquivo e execute `make check-docs`. Quando o fluxo de um recurso mudar, revise também seu percurso na documentação para agentes.
- Use [Conventional Commits](https://www.conventionalcommits.org/pt-br/) em todos os commits. Escreva o prefixo `tipo(escopo):` ou `tipo:` seguido de um assunto breve em português, com verbo no infinitivo. Depois do assunto, insira uma linha em branco e escreva um corpo detalhado em português que explique o que mudou e por quê.
