# Sistema visual do Atlas

O Atlas usa uma linguagem retrô e corporativa: superfícies azul-carvão, títulos pixelados, rótulos em Instrument Sans, caixas com borda de 1 px, faixas com borda pontilhada e controles com relevo de tecla. Toda página deve parecer parte do mesmo terminal de estudos. Use este guia ao criar ou revisar qualquer tela.

## Princípios

| Princípio | Como aplicar |
| --- | --- |
| Informação antes de decoração | Cada elemento tem função. Prefira densidade legível a cartões vazios e faixas ilustradas repetidas. |
| Retrô com moderação | Pixels aparecem nos títulos, nos ícones e nas ilustrações; os objetos 3D são desenhados a traço, como figuras de livro didático. A navegação e os rótulos usam Instrument Sans, e o texto corrido e os campos usam IBM Plex Sans. |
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
| Navegação, rótulos, metadados, etiquetas e teclas | Instrument Sans (`--font-ui`) | `--size-nav` (15 px) nas seções e `--size-label` (14 px) nos rótulos, em caixa normal. Use caixa alta só no sobretítulo da faixa de título e na faixa corrida do Início. |
| Código, frases de sincronização e segredos | Fonte monoespaçada do sistema (`--font-code`) | Herdam o tamanho do contexto. Use quando cada caractere precisa ser distinguível. |

Os tamanhos de texto usam o prefixo `--size-`: `micro`, `small`, `label`, `nav`, `ui`, `body`, `read`, `lead` e `title`. Os títulos usam `--display-s`, `--display-m`, `--display-l` e `--display-xl`.

### Espaço, forma e profundidade

- Use a escala `--space-1` a `--space-20`, baseada em 4 px.
- Os raios são `--radius-s` (2 px), `--radius-m` (3 px) e `--radius-l` (4 px). Não use raios maiores.
- `--depth-key` dá o relevo de tecla aos botões. Ao pressionar, o botão desce 2 px e usa `--depth-key-pressed`.
- `--depth-float` serve a menus, sugestões, avisos e painéis ancorados. `--depth-modal` serve às janelas modais.
- `--dither` é a máscara pontilhada das transições entre superfícies, como no topo do rodapé. `--dither-edge` é a borda de três degraus que encerra as faixas, em pixels de 4 px.

### Movimento

| Token | Duração | Uso |
| --- | --- | --- |
| `--duration-instant` | 80 ms | Cor de linha, fundo de opção ativa. |
| `--duration-quick` | 120 ms | Passagem do ponteiro, troca de cor de botões e links. |
| `--duration-base` | 180 ms | Menus, sugestões, avisos, painéis ancorados. |
| `--duration-slow` | 260 ms | Expansão de painéis, deslizamento da seleção, janelas modais. |
| `--duration-page` | 280 ms | Chegada de página. |

Os ritmos repetidos usam `--cadence-blink` (cursor), `--cadence-loading` (faixa de carregamento e reticências), `--cadence-toast` (tempo do aviso, igual ao do script) e `--cadence-marquee` (192 s para cada metade da faixa corrida, com os nomes repetidos quatro vezes, perto de 16 px/s). O botão **Pausar animações** da linha de estado marca a raiz com `data-motion="paused"` e guarda a escolha no aparelho. Toda animação em laço declara a pausa em `styles/ui/status/pause.css` com `animation-play-state: paused`, e as cenas 3D mostram um quadro parado. Use `--ease-out` para entradas e respostas, `--ease-in` para saídas curtas e `--ease-in-out` para trajetos contínuos. Com movimento reduzido, os tokens valem zero e as mudanças ficam imediatas. Anime `transform`, `translate`, `opacity` e cores. Para expandir conteúdo, use `.disclosure` com `<details>` ou a técnica de `grid-template-rows`. Para entrada de elementos, use `@starting-style` ou os quadros-chave `atlas-rise` e `atlas-fade`.

## Componentes compartilhados

| Classe ou componente | Quando usar |
| --- | --- |
| `.button`, `.primary`, `.quiet`, `.danger`, `.small` | Toda ação clicável. Não crie variantes de botão por área. |
| Campos nativos, `.label`, `.hint` | Formulários. Os campos já recebem o aspecto de poço e o foco. |
| Caixas de seleção, opções e `role="switch"` | Escolhas. O aspecto vem de `controls/choice.css`. |
| `.tag`, `.tag.area`, `.led`, `kbd` | Metadados curtos, estados e atalhos de teclado, sempre em caixa normal. |
| `.panel`, `.window`, `.window-title`, `.window-body` | Agrupamentos. Use a janela quando o grupo tiver um título funcional. |
| `.card`, `a.card` | Itens navegáveis. O cartão se ergue com sombra rígida ao receber o ponteiro. |
| `.board`, `.board-head`, `.board-title`, `.board-row`, `.board-stack` | Painel de lista compartilhado: barra de título rebaixada, subtítulo, linhas separadas por fios e pilha de painéis. Use-o nas telas que não têm uma variante de área. |
| `.table`, `.meta` | Tabelas densas e metadados em linha. |
| `.progress`, `.skeleton`, `.notice`, `.loading-dots` | Progresso, carregamento e mensagens de estado. |
| `<dialog>` | Confirmações. A abertura e o fechamento já são animados. |
| `PageHeader` em `~/ui/elements` | Faixa de título de toda página, com `area`, `eyebrow`, descrição e arte opcional. Use `cover` quando a arte for o conteúdo da página, como a capa de um curso, para mantê-la visível no celular. `art` troca a ilustração por um componente, como o ícone da categoria escolhida na biblioteca, e `badge` põe um ícone emoldurado acima do rótulo, como o da disciplina na página do curso. |
| `Emblem` em `~/ui/emblem` | Ícone de categoria ou disciplina recebido da API. Passe as opções em ordem em `sources`, como o ícone da disciplina e depois o da categoria: vale a primeira válida e, sem nenhuma, aparece o livro neutro. O ícone predefinido vira um desenho 3D parado, a traço, com o nome em português, e a imagem própria ocupa a mesma caixa quadrada com o texto alternativo. Use `decorative` quando o texto ao lado já nomeia o item. Em linhas densas, `variant="glyph"` troca a ilustração por um ladrilho compacto de 36 a 40 px, com borda de 1 px, cantos `--radius-m` e fundo `--raised`: o traço de ícone ocupa 60% da caixa e a imagem própria fica recuada, com cantos arredondados e em tons de cinza, e mantém as cores nas caixas maiores. Nas listas de estudo, `CourseIcon` aplica essa ordem a um curso ou trilha. |
| Seletor de ícone em `features/editor/icons` | Escolha do ícone de categorias e disciplinas: um `fieldset` com a legenda na coluna de rótulos e botões de opção nativos numa grade rebaixada que quebra as linhas no celular. Cada opção tem pelo menos 44 px, recebe o foco âmbar inteira e fica em vídeo invertido quando escolhida, com o objeto sobre um fundo escuro. **Imagem própria** abre um painel com prévia, texto alternativo obrigatório e arquivo PNG, JPEG ou WebP. |
| `Crumb` em `~/ui/common` e `.crumb` | Caminho da página, sempre antes da abertura. |
| `Scene` em `~/ui/scene` | Objeto 3D desenhado a traço técnico. `model` aceita uma das chaves de `models`, com o nome em `labels`. Informe `size` em px ou `width` e `height`. `preset="hero"` dá câmera alta, giro lento e sombra hachurada; `still` desenha um ícone parado; `orbit` e `floor` ligam as cópias em órbita e a sombra no chão. Com `label`, a cena vira uma imagem nomeada. `variant="glyph"` desenha, parado e sem sombra, só as linhas de tinta, na cor `--scene-glyph`, que parte de `--text-soft` e aceita `currentColor`, monocromático, com o elemento de destaque num tom claro da mesma cor. Use o traço em linhas e listas densas, ao lado dos ícones Carbon, e a ilustração nas caixas maiores. As cores vêm dos tokens `--scene-*` e o destaque, de `--scene-area`. O próprio componente ativa a cena depois da hidratação; em HTML sem hidratação, a caixa fica vazia. Nas listagens sem raiz React, como a biblioteca, os ícones de `Emblem` são hidratados como ilhas. |
| `.section-head`, `.stack`, `.grid`, `.split`, `.sticky` | Estrutura das seções e colunas laterais. |
| `.empty`, `.rich` | Estados vazios e conteúdo do acervo. |

## Estrutura das páginas

| Peça | Como montar |
| --- | --- |
| Moldura | A linha de estado (`Status`) informa a conexão. Abaixo dela, a caixa do cabeçalho reúne marca, busca e atalhos, e a faixa de seções divide a largura igualmente entre as abas. As duas caixas têm borda de 1 px sobre o fundo pontilhado da moldura. |
| Faixa de título | O caminho (`.crumb`) e o `PageHeader` formam uma faixa contínua, de borda a borda, no tom da área. O texto e a arte ficam centralizados na vertical. A faixa termina com `--dither-edge`. O ritmo é fixo: 24 px até o caminho, 24 px até o sobretítulo, 12 px entre sobretítulo, título e descrição e 40 px até a borda pontilhada. |
| Listas | Uma coleção é um único painel com barra de título (`.section-head` dentro do painel), grupos em `--raised` e itens em `--surface`, separados por linhas de 1 px. O item inteiro é o link, e a passagem do ponteiro inverte as cores. A ação do grupo vira a última linha, alinhada aos títulos. Nunca envolva cada item num cartão. |
| Formulários | O formulário é um painel com barra de título e linhas de campo. Cada linha tem uma coluna de rótulo de 11rem e o campo ao lado, e as ações ficam recuadas sob os campos. Abaixo de 34rem de largura do painel, o rótulo passa para cima do campo. |
| Barras de filtro | Use `.strip` com campos `.strip-field`. Busca, seletores e ações ficam numa faixa de uma linha acima do painel de resultados, com rótulo em Instrument Sans colado a cada campo e 44 px de altura. Filtros extras vão para **Mais filtros**, que lista os campos que guarda. |
| Leitura e detalhe | A coluna principal tem a medida de leitura. A coluna lateral (`.split` com `.sticky`) reúne sumário, ajustes de leitura, progresso, leitura sem rede e o próximo passo. No celular, a coluna lateral vem depois do conteúdo. |
| Início | A abertura põe, à esquerda, a caixa de 560 × 440 px com borda de 1 px, cantos de 3 px, fundo azul-marinho em degradê e marcas em L nos cantos superior esquerdo e inferior direito, onde a pilha de livros gira sobre o piso quadriculado. À direita ficam o título “Seu mundo de estudos.” com “estudos.” em azul-claro, a descrição e as ações **Conhecer o Atlas** e **Explorar aulas**. No celular, a caixa vem antes do título, na largura da coluna. A entrada termina dentro de `--duration-page`, e a faixa corrida com os nomes das seções fecha a abertura. Depois do título central, cada caminho é uma faixa com o objeto 3D da área, título curto de uma linha, linha de apoio, texto e ação. As faixas alternam entre o fundo escuro e o papel (`data-tone="paper"`), com o objeto de lados opostos e bordas pontilhadas entre os tons. O eco do título só aparece a partir de 1100 px, quando o título cabe numa linha. |
| Conclusão | O botão mostra sempre o ícone de confirmação e o rótulo **Concluir**. Concluído, ele fica verde com **Concluída**. O carimbo do ícone só anima depois de um clique. |

## Ícones

- Use `Icon` ou `AtlasIcon` de `~/ui/elements` com os nomes do vocabulário compartilhado. Os desenhos ocupam uma grade de 16 px feita de retângulos inteiros.
- Peça os tamanhos 16 ou 32. Outros valores são ajustados para o múltiplo de 16 mais próximo, e o desenho nunca é reduzido.
- A cor vem de `currentColor`. Não aplique largura, altura nem preenchimento ao `svg`: para criar uma tecla, envolva o ícone em outro elemento ou use `box-sizing: content-box`.
- Gire ícones apenas em múltiplos de 90 graus, como na seta das perguntas frequentes.
- Para identificar categorias e disciplinas, use `Emblem` em vez do vocabulário de 16 px. Nas linhas, o ícone ocupa a coluna do marcador com 40 px. Na faixa de áreas, ele fica ao lado do nome e passa para cima do texto até 480 px. Quando o item se inverte, o ícone ganha um fundo escuro para manter o contraste. Na abertura, a moldura do `badge` tem 64 px, e a arte da área escolhida tem 128 px.

## Ilustrações

O build converte cada obra do catálogo de stickers em arte pixelada de 128 px, ou 96 px nas trilhas, com pontilhado de Bayer e a paleta do Atlas. Exiba a arte em múltiplos inteiros do tamanho original, com `image-rendering: pixelated`. Reserve as ilustrações para a abertura de páginas, estados vazios e o Início. Os créditos do rodapé e das perguntas frequentes devem continuar visíveis.

As cenas 3D são figuras de livro didático em traço técnico. O contorno e as dobras saem em tinta com largura constante na tela, perto de 1,35 px, e linhas finas explicam a forma, como as bordas das folhas, as faixas da lombada, os meridianos e as teclas. A luz vem de cima e da esquerda: os planos de cima ficam no papel, os planos da frente recebem hachura simples e os de sombra, hachura cruzada, sem brilho, degradê nem desfoque. Além da tinta e do papel, cada objeto usa um único destaque, o tom de `--scene-area`, cheio num elemento pequeno ou claro (`--scene-tint`) numa superfície maior. Uma sombra hachurada curta, deslocada para a direita, apoia o objeto. No tema escuro, o traço vira giz claro sobre carvão. Até 64 px, o traço engrossa, as linhas finas somem e só a sombra mais escura recebe hachura. Cada ícone ocupa 78% da caixa, com 11% de margem em cada lado, fica centralizado e é afastado quando a silhueta é cheia, para que todos pareçam do mesmo tamanho; a abertura mede a pilha em toda a volta e fica um pouco abaixo do centro. Em linhas densas, o traço de ícone mantém só o contorno externo, os vincos das peças principais e o destaque num tom claro da cor do traço, sem cores, com contorno de 1 px a 20 px, 1,2 px a 24 px e 1,5 px a 32 px, traços internos a 70% do contorno, uma vista mais frontal e 82% da caixa, para combinar com os ícones Carbon. A resolução acompanha a caixa e a densidade da tela, até duas vezes, com antisserrilhamento. O renderizador só é baixado quando a cena entra na tela e o navegador fica ocioso. A caixa reserva o espaço desde o HTML e continua vazia quando o WebGL não está disponível. O objeto gira enquanto está visível, para fora da tela ou com a aba oculta e mostra um único quadro estático quando a pessoa prefere movimento reduzido ou quando a página está com `data-motion="paused"`, que o botão **Pausar animações** aplica. Os ícones parados são desenhados uma vez num único contexto compartilhado, que é liberado em seguida, e por isso podem aparecer às dezenas na mesma página.

## Responsividade e acessibilidade

A página tem até 1320 px de largura com margens de 16 a 40 px. Use somente os pontos de quebra desta tabela, com a consulta indicada.

| Nome | Consulta | Uso |
| --- | --- | --- |
| Celular estreito | `(max-width: 480px)` | Ajustes de espaço e de rótulos nos celulares menores. |
| Celular | `(max-width: 720px)` | Uma coluna, alvos de 44 px e tabelas empilhadas. |
| Menu | `(max-width: 860px)` e `(min-width: 861px)` | Seções no botão **Menu** ou nas duas faixas do cabeçalho. |
| Colunas | `(max-width: 960px)` e `(min-width: 961px)` | Coluna lateral depois do conteúdo e grades de duas colunas recolhidas. |
| Início largo | `(max-width: 1100px)` e `(min-width: 1100px)` | Eco do título e faixas do Início. |
| Atalhos compactos | `(max-width: 1279px)` | Atalhos pessoais só com o ícone a partir de 861 px, porque abaixo de 1280 px os rótulos deixariam a busca estreita demais. |
| Página larga | `(max-width: 1320px)` | Elementos que só cabem completos numa tela mais larga que a página, como os ícones da navegação editorial. |

- A partir de 861 px o cabeçalho mostra as duas faixas. Abaixo disso, as seções ficam no botão **Menu**.
- Alvos de toque têm pelo menos 44 px nas telas estreitas e com ponteiro de toque. Os controles compartilhados já usam `--control-height` e `--control-compact` com esse valor nesses casos.
- Textos atendem a WCAG 2.2 AA em todas as superfícies. Bordas de controle usam `--control-line`.
- Todo controle mostra o foco âmbar de 2 px. Não remova o contorno sem oferecer outro indicador.

## Estados de correção

Marque a correção com atributos de dados e pinte com os tokens de estado: `--success`, `--success-surface` e `--success-line` para o acerto e o gabarito, e `--danger`, `--danger-surface` e `--danger-line` para a escolha errada. As questões usam `data-grade` e as verificações das aulas e dos treinos usam `data-correct`. Prefira o atributo já usado pela área ao criar uma nova tela e nunca indique o estado só pela cor: mantenha o texto ou o ícone do resultado.

## Transições entre páginas

A chegada da página e a marca de seleção usam View Transitions entre documentos. A permissão `@view-transition` fica num estilo do próprio cabeçalho do documento, para valer mesmo antes de as folhas chegarem. A marca do cabeçalho é um elemento nomeado nos dois documentos, de modo que o navegador a leva da posição em que estava até a aba de destino. O ícone e o rótulo do destino também ganham nome e surgem sobre ela. As faixas de abas marcadas com `data-tab-strip`, como as áreas editoriais e as coleções da oficina de redação, desenham a mesma marca no `::before` de cada aba, recortada pela aba ativa, e a deslizam antes da troca de página. O estilo da marca e o contorno das cores forçadas ficam num único conjunto de regras em `styles/ui/marks/`. Sem View Transitions, a página desliza sem esmaecer e só quando a animação começa antes da primeira pintura, para nunca esconder um conteúdo já exibido.

## Restrições do build

- O empacotador converte `:is()` em `:-webkit-any()`, que o Chromium conta como uma classe. Não use `:is()` com seletores de elemento em regras que competem por estado, como passagem do ponteiro e seleção. Escreva a lista de seletores por extenso.
- O analisador de CSS do empacotador rejeita `@container scroll-state(...)`. Não há estilo para elementos fixos em estado de rolagem.
- O empacotador mantém `@custom-media` sem resolver, e o Chromium não reconhece essa regra. Escreva nas folhas a consulta da tabela de pontos de quebra, e o nome da tabela identifica o ponto na documentação.
- Fontes, ilustrações, o KaTeX e o favicon ficam em cache por um dia, com revalidação em segundo plano. Ao trocar um desses arquivos, mude o caminho ou aceite que parte das pessoas veja a versão anterior por até um dia. Módulos, a entrada da aplicação e as folhas por seção têm hash no nome e cache imutável.
- Cada pasta de `styles/` vira uma folha própria. Uma seção só recebe as folhas listadas em `application/routing/section.ts`; ao criar estilos usados por outra seção, inclua a pasta no grupo dela.

## Evite

- Gradientes decorativos, desfoque, transparência de vidro e sombras difusas fora dos tokens de brilho. O fundo da caixa da cena na abertura do Início é a única exceção ao degradê.
- Raios acima de 4 px, cartões dentro de cartões, um cartão por item de lista e mais de dois tons de fundo no mesmo grupo.
- Caixas vazias que imitam caixas de seleção dentro de botões e rótulos em caixa alta com espaçamento largo fora do sobretítulo.
- Cores literais nas folhas das áreas e durações fora dos tokens.
- Animações que deslocam conteúdo já lido, repetem sem fim fora do carregamento ou ignoram o movimento reduzido. As cenas 3D e a faixa corrida do Início são as únicas exceções, desde que parem com o movimento reduzido e com **Pausar animações**.
