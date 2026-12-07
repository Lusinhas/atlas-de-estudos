# Sistema visual do Atlas

O Atlas usa uma linguagem retrô e corporativa: superfícies azul-carvão, títulos pixelados, dados em fonte monoespaçada e controles com relevo de tecla. Toda página deve parecer parte do mesmo terminal de estudos. Use este guia ao criar ou revisar qualquer tela.

## Princípios

| Princípio | Como aplicar |
| --- | --- |
| Informação antes de decoração | Cada elemento tem função. Prefira densidade legível a cartões vazios e faixas ilustradas repetidas. |
| Retrô com moderação | Pixels aparecem nos títulos, na marca, nos ícones e nas ilustrações. O texto corrido usa IBM Plex Sans. |
| Profundidade rígida | Relevo vem de bordas de 1 px e sombras sólidas deslocadas, nunca de desfoque, gradiente ou vidro. A única luz difusa permitida é o brilho de fósforo dos tokens `--glow-title` e `--glow-led`. |
| Seleção por inversão | O item ativo usa vídeo invertido: retângulo claro com texto escuro. |
| Movimento curto | Microinterações levam de 80 a 180 ms. Painéis e páginas levam de 180 a 280 ms. Nada atrasa uma ação. |

## Tokens

Os tokens ficam em `services/frontend/src/styles/ui/tokens/`. Não escreva cores, durações ou fontes literais nas folhas das áreas.

| Grupo | Tokens principais | Uso |
| --- | --- | --- |
| Superfícies | `--canvas`, `--sunken`, `--surface`, `--raised`, `--overlay` | Fundo da página, poços de campo, painéis, menus e realce de passagem. |
| Linhas | `--line`, `--line-strong`, `--control-line` | Divisórias, bordas de painel e bordas de controle com contraste de 3:1. |
| Texto | `--text`, `--text-read`, `--text-soft`, `--text-faint`, `--text-disabled` | Cores de títulos, leitura longa, apoio, metadados e estados inativos. O prefixo `--text-` é reservado às cores. |
| Azul | `--blue-100` a `--blue-900`, `--accent`, `--link` | Ações principais, links e realces. |
| Estados | `--success`, `--warning`, `--danger`, `--info` e as variantes `-surface` e `-line` | Correção, avisos e erros. |
| Áreas | `--area` com `data-area="study"`, `questions`, `writing`, `exams`, `training` ou `notebook` | Indicador da seção em aberturas, etiquetas e progresso. |
| Papel | `--paper`, `--paper-raised`, `--paper-sunken`, `--paper-line`, `--paper-line-soft`, `--paper-shade`, `--paper-ink`, `--paper-ink-soft` | Faixas claras, figuras e diagramas desenhados para fundo claro. |
| Brilho | `--glow-title`, `--glow-led` | Brilho de fósforo nos títulos de exibição, na cor da área, e nos indicadores LED, na cor do próprio indicador: defina `color` no indicador e use `background: currentColor`. |
| Apoio | `--well-shadow`, `--backdrop`, `--backdrop-dots`, `--shimmer`, `--select-ink-soft`, `--danger-hover` | Poços dos campos, fundo das janelas modais, esqueletos, texto de apoio sobre a seleção e passagem do ponteiro em ações de perigo. |
| Seleção | `--select`, `--select-ink`, `--focus` | Vídeo invertido e anel de foco âmbar. |

As áreas seguem a navegação: Aulas em ciano, Questões em âmbar, Redações em magenta, Provas em verde, Treinos em violeta e Caderno em azul.

### Tipografia

| Papel | Família | Tamanhos |
| --- | --- | --- |
| Títulos `h1` e `h2`, marca e números de destaque | Jersey 15 (`--font-display`) | 27, 54 e 81 px no computador. O desenho tem 27 pixels por eme, e esses múltiplos mantêm cada pixel inteiro. No celular, use 40,5 px no `h1`. |
| Texto, botões e `h3` | IBM Plex Sans (`--font-text`) | `--size-ui` (15 px) nos controles, `--size-body` (16 px) na interface e `--size-read` (17 px) na leitura. |
| Abas, rótulos, metadados, teclas e números | IBM Plex Mono (`--font-mono`) | `--size-micro` (11 px) e `--size-small` (13 px). Rótulos usam caixa alta e espaçamento `--tracking-label`. |

Os tamanhos de texto usam o prefixo `--size-`: `micro`, `small`, `ui`, `body`, `read`, `lead` e `title`. Os títulos usam `--display-s`, `--display-m`, `--display-l` e `--display-xl`.

### Espaço, forma e profundidade

- Use a escala `--space-1` a `--space-20`, baseada em 4 px.
- Os raios são `--radius-s` (2 px), `--radius-m` (3 px) e `--radius-l` (4 px). Não use raios maiores.
- `--depth-key` dá o relevo de tecla aos botões. Ao pressionar, o botão desce 2 px e usa `--depth-key-pressed`.
- `--depth-float` serve a menus, sugestões, avisos e painéis ancorados. `--depth-modal` serve às janelas modais.
- `--dither` é a máscara pontilhada das transições entre superfícies, como no topo do rodapé.

### Movimento

| Token | Duração | Uso |
| --- | --- | --- |
| `--duration-instant` | 80 ms | Cor de linha, fundo de opção ativa. |
| `--duration-quick` | 120 ms | Passagem do ponteiro, troca de cor de botões e links. |
| `--duration-base` | 180 ms | Menus, sugestões, avisos, painéis ancorados. |
| `--duration-slow` | 260 ms | Expansão de painéis, deslizamento da seleção, janelas modais. |
| `--duration-page` | 280 ms | Chegada de página. |

Os ritmos repetidos usam `--cadence-blink` (cursor), `--cadence-loading` (faixa de carregamento e reticências) e `--cadence-toast` (tempo do aviso, igual ao do script). Use `--ease-out` para entradas e respostas, `--ease-in` para saídas curtas e `--ease-in-out` para trajetos contínuos. Com movimento reduzido, os tokens valem zero e as mudanças ficam imediatas. Anime `transform`, `translate`, `opacity` e cores. Para expandir conteúdo, use `.disclosure` com `<details>` ou a técnica de `grid-template-rows`. Para entrada de elementos, use `@starting-style` ou os quadros-chave `atlas-rise` e `atlas-fade`.

## Componentes compartilhados

| Classe ou componente | Quando usar |
| --- | --- |
| `.button`, `.primary`, `.quiet`, `.danger`, `.small` | Toda ação clicável. Não crie variantes de botão por área. |
| Campos nativos, `.label`, `.hint` | Formulários. Os campos já recebem o aspecto de poço e o foco. |
| Caixas de seleção, opções e `role="switch"` | Escolhas. O aspecto vem de `controls/choice.css`. |
| `.tag`, `.tag.area`, `.led`, `kbd` | Metadados curtos, estados e atalhos de teclado. |
| `.panel`, `.window`, `.window-title`, `.window-body` | Agrupamentos. Use a janela quando o grupo tiver um título funcional. |
| `.card`, `a.card` | Itens navegáveis. O cartão se ergue com sombra rígida ao receber o ponteiro. |
| `.list`, `.list-row`, `.table`, `.meta` | Coleções densas e metadados em linha. |
| `.progress`, `.skeleton`, `.notice`, `.loading-dots` | Progresso, carregamento e mensagens de estado. |
| `<dialog>` | Confirmações. A abertura e o fechamento já são animados. |
| `PageHeader` em `~/ui/elements` | Abertura de toda página, com `area`, `eyebrow`, descrição e arte opcional. Use `cover` quando a arte for o conteúdo da página, como a capa de um curso, para mantê-la visível no celular. |
| `Crumb` em `~/ui/common` e `.crumb` | Caminho da página, sempre antes da abertura. |
| `Scene` em `~/ui/scene` | Objeto 3D pixelado das faixas de abertura e do Início. Escolha `model` entre `book`, `clipboard`, `pencil`, `stopwatch`, `target`, `notebook`, `padlock`, `magnifier`, `globe` e `gear` e informe `size` em px. A cor vem de `--area`. Nas listagens sem hidratação, chame `playScenes(root)`. |
| `.section-head`, `.stack`, `.grid`, `.split`, `.sticky` | Estrutura das seções e colunas laterais. |
| `.empty`, `.rich` | Estados vazios e conteúdo do acervo. |

## Ícones

- Use `Icon` ou `AtlasIcon` de `~/ui/elements` com os nomes do vocabulário compartilhado. Os desenhos ocupam uma grade de 16 px feita de retângulos inteiros.
- Peça os tamanhos 16 ou 32. Outros valores são ajustados para o múltiplo de 16 mais próximo, e o desenho nunca é reduzido.
- A cor vem de `currentColor`. Não aplique largura, altura nem preenchimento ao `svg`: para criar uma tecla, envolva o ícone em outro elemento ou use `box-sizing: content-box`.
- Gire ícones apenas em múltiplos de 90 graus, como na seta das perguntas frequentes.

## Ilustrações

O build converte cada obra do catálogo de stickers em arte pixelada de 128 px, ou 96 px nas trilhas, com pontilhado de Bayer e a paleta do Atlas. Exiba a arte em múltiplos inteiros do tamanho original, com `image-rendering: pixelated`. Reserve as ilustrações para a abertura de páginas, estados vazios e o Início. Os créditos do rodapé e das perguntas frequentes devem continuar visíveis.

As cenas 3D seguem a mesma linguagem. O objeto é desenhado em um quarto do tamanho da caixa, com sombreamento em faixas pontilhadas, ampliado com `image-rendering: pixelated` e envolvido pelo brilho `--glow-title` da área. O renderizador só é baixado quando a cena entra na tela e o navegador fica ocioso. A caixa reserva o espaço desde o HTML e continua vazia quando o WebGL não está disponível. O objeto gira enquanto está visível, para fora da tela ou com a aba oculta e mostra um único quadro estático quando a pessoa prefere movimento reduzido.

## Responsividade e acessibilidade

- A página tem até 1320 px de largura com margens de 16 a 40 px. Os pontos de quebra usados são 480, 720, 860, 960 e 1320 px.
- A partir de 861 px o cabeçalho mostra as duas faixas. Abaixo disso, as seções ficam no botão **Menu**.
- Alvos de toque têm pelo menos 44 px nas telas estreitas e com ponteiro de toque. Os controles compartilhados já usam `--control-height` e `--control-compact` com esse valor nesses casos.
- Textos atendem a WCAG 2.2 AA em todas as superfícies. Bordas de controle usam `--control-line`.
- Todo controle mostra o foco âmbar de 2 px. Não remova o contorno sem oferecer outro indicador.

## Estados de correção

Marque a correção com atributos de dados e pinte com os tokens de estado: `--success`, `--success-surface` e `--success-line` para o acerto e o gabarito, e `--danger`, `--danger-surface` e `--danger-line` para a escolha errada. As questões usam `data-grade` e as verificações das aulas e dos treinos usam `data-correct`. Prefira o atributo já usado pela área ao criar uma nova tela e nunca indique o estado só pela cor: mantenha o texto ou o ícone do resultado.

## Transições entre páginas

A chegada da página e a marca de seleção usam View Transitions entre documentos. A permissão `@view-transition` fica num estilo do próprio cabeçalho do documento, para valer mesmo antes de as folhas chegarem. A marca do cabeçalho é um elemento nomeado nos dois documentos, de modo que o navegador a leva da posição em que estava até a aba de destino. O ícone e o rótulo do destino também ganham nome e surgem sobre ela. Sem View Transitions, a página desliza sem esmaecer e só quando a animação começa antes da primeira pintura, para nunca esconder um conteúdo já exibido.

## Restrições do build

- O empacotador converte `:is()` em `:-webkit-any()`, que o Chromium conta como uma classe. Não use `:is()` com seletores de elemento em regras que competem por estado, como passagem do ponteiro e seleção. Escreva a lista de seletores por extenso.
- O analisador de CSS do empacotador rejeita `@container scroll-state(...)`. Não há estilo para elementos fixos em estado de rolagem.
- Fontes, ilustrações, o KaTeX e o favicon ficam em cache por um dia, com revalidação em segundo plano. Ao trocar um desses arquivos, mude o caminho ou aceite que parte das pessoas veja a versão anterior por até um dia. Módulos, a entrada da aplicação e as folhas por seção têm hash no nome e cache imutável.
- Cada pasta de `styles/` vira uma folha própria. Uma seção só recebe as folhas listadas em `application/routing/section.ts`; ao criar estilos usados por outra seção, inclua a pasta no grupo dela.

## Evite

- Gradientes decorativos, desfoque, transparência de vidro e sombras difusas fora dos tokens de brilho.
- Raios acima de 4 px, cartões dentro de cartões e faixas ilustradas repetidas em todas as páginas.
- Cores literais nas folhas das áreas e durações fora dos tokens.
- Animações que deslocam conteúdo já lido, repetem sem fim fora do carregamento ou ignoram o movimento reduzido. As cenas 3D são a única exceção ao giro contínuo, nas condições descritas em Ilustrações.
