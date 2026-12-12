# Sistema visual do Atlas

O Atlas é uma plataforma de estudos para o vestibular, e sua interface tem a postura de uma instituição de ensino: folhas brancas sobre fundo marfim no tema claro, giz sobre carvão no escuro, azul de caneta nas ações, tipografia firme e profundidade discreta. A identidade vem do material de estudo — o caderno de prova, o cartão-resposta, o livro didático e as marcas de quem estuda — aplicada com restrição. Use este guia ao criar ou revisar qualquer tela.

## Princípios

| Princípio | Como aplicar |
| --- | --- |
| Conteúdo antes da moldura | O cabeçalho da página ocupa uma faixa curta e o conteúdo começa alto: até 230 px no computador e 200 px no celular. Prefira densidade legível a cartões vazios e ilustrações repetidas. |
| Dois temas, um sistema | Cada token de cor tem um valor claro e um escuro em `light-dark()`. Nunca escreva uma cor literal numa folha de área, nem uma regra só para um tema. |
| Profundidade discreta | O relevo vem das sombras em duas camadas dos tokens `--depth-*` e de bordas de 1 px, nunca de vidro, brilho ou degradê decorativo. |
| Seleção legível | A navegação marca a página aberta com um fundo sutil (`--nav-current`) e peso maior. Os controles de escolha — segmentos, filtros, abas locais, botões pressionados, caixas de seleção, opções e chaves — usam o tom suave de destaque `--choice`, com texto `--choice-ink`, borda `--choice-line` e peso maior, nos dois temas. O preenchimento forte `--select` fica reservado ao que é marca por significado, como a bolha do cartão-resposta nas alternativas, e à dica do trilho. |
| Entrar rápido, voltar devagar | Estados engajados chegam em 80 ms e voltam ao repouso em 280 ms. Superfícies se desenrolam na entrada e se recolhem na saída. |
| Disciplina tipográfica | Dois pesos por tela: 400 na leitura e na navegação, 500 ou 600 nos controles e títulos. Um único título grande por tela. |
| Identidade com restrição | Um recurso de estudo por tela: a letra do cartão-resposta na alternativa, o número da questão, os livros no Início, a correção em vermelho. Nunca empilhe esses recursos. |

## Tokens

Os tokens ficam em `services/frontend/src/styles/ui/tokens/` e as cores de área em `styles/ui/areas/`. Não escreva cores, durações ou fontes literais nas folhas das áreas.

| Grupo | Tokens principais | Uso |
| --- | --- | --- |
| Superfícies | `--canvas`, `--sunken`, `--surface`, `--raised`, `--overlay` | Fundo da página, poços e barras de título, painéis, menus e realce de passagem. Os degraus são curtos: no escuro vão de `#18191b` a `#26272b`. |
| Linhas | `--line`, `--line-strong`, `--control-line` | Divisórias, bordas de painel e bordas de controle com contraste de 3:1. |
| Texto | `--text`, `--text-read`, `--text-soft`, `--text-faint`, `--text-disabled` | Títulos, leitura longa, apoio, metadados e estados inativos. |
| Azul | `--blue-100` a `--blue-900`, `--accent`, `--accent-surface`, `--accent-line`, `--link` | Ações, links e realces. A escala está ordenada por contraste com o fundo: 100 a 300 servem a texto, 400 a 700 a preenchimentos e 800 e 900 a fundos tingidos. |
| Estados | `--success`, `--warning`, `--danger`, `--info` com as variantes `-surface` e `-line` | Correção, avisos e erros. |
| Áreas | `--area`, `--area-surface`, `--area-line`, `--area-solid` com `data-area="study"`, `questions`, `writing`, `exams`, `training` ou `notebook` | Indicador da seção em cabeçalhos, etiquetas e progresso. A cor de cada área é legível como texto nos dois temas. |
| Seleção | `--choice`, `--choice-ink`, `--choice-line`, `--nav-current`, `--select`, `--select-ink`, `--highlight`, `--focus` | Escolha marcada em tom suave de destaque, fundo da navegação atual, preenchimento forte reservado às marcas de cartão-resposta e à dica do trilho, marca-texto da seleção de texto e anel de foco. |
| Papel | `--paper`, `--paper-raised`, `--paper-sunken`, `--paper-line`, `--paper-ink` | Figuras e diagramas desenhados para fundo claro em qualquer tema. |
| Profundidade | `--edge`, `--depth-rest`, `--depth-key`, `--depth-key-hover`, `--depth-key-pressed`, `--depth-raise`, `--depth-float`, `--depth-modal` | Repouso das superfícies, controles, passagem do ponteiro, pressão, cartões erguidos, menus e janelas. |
| Moldura | `--bar-height`, `--side`, `--sticky-top`, `--page-width`, `--page-gutter`, `--measure`, `--clip-bleed` | Altura da barra, largura do menu lateral, topo das colunas fixas, medida da página e folga dos recortes. |
| Ritmo | `--gap-page`, `--gap-box`, `--pad-box`, `--gap-stack`, `--gap-head` | Espaço entre os blocos da página (24 px no computador e 16 px no celular), entre caixas vizinhas (16 e 12 px), dentro das caixas (20 e 16 px), entre o título e o texto de um bloco (8 px) e, no cabeçalho de página, acima e abaixo da linha de metadados (16 e 12 px). |

### Tipografia

| Papel | Família | Tamanhos |
| --- | --- | --- |
| Marca | Plus Jakarta Sans (`--font-brand`), peso 720 | 21 px na barra pública ampla e 18 px na versão compacta. |
| Títulos `h1` e `h2` e números de destaque | Instrument Sans (`--font-display`), peso `--weight-display` e espaçamento `--tracking-display` | `--display-s` (20 px), `--display-m` (28 px), `--display-l` (36 px) e `--display-xl` (52 px). Uma única medida grande por tela. |
| Navegação, rótulos, botões, metadados e etiquetas | Instrument Sans (`--font-ui`) | `--size-nav` (15 px), `--size-label` (14 px) e `--size-small` (13 px), em caixa normal. |
| Texto corrido, campos e `h3` | Schibsted Grotesk (`--font-text`) | `--size-ui` (15 px) nos controles, `--size-body` (16 px) na interface e `--size-read` (17 px) na leitura. |
| Código e segredos | Fonte monoespaçada do sistema (`--font-code`) | Herdam o tamanho do contexto. |

Números em tabelas, horários e contagens usam algarismos tabulares. Não use caixa alta com espaçamento largo. O espaçamento `--tracking-display` acompanha o tamanho do título: cerca de -0,02 em a 56 px, -0,012 em entre 30 e 38 px e -0,005 em a 22 px, sem nunca ficar positivo.

### Espaço, forma e profundidade

- Use a escala `--space-1` a `--space-20`, baseada em 4 px.
- O ritmo da página vem dos tokens `--gap-page`, `--gap-box`, `--pad-box` e `--gap-stack`, já aplicados pela moldura (`.page`, `.stack`, `.detail`), pelas caixas (`.sheet`, `.board`, `.panel`, `.window`, `.card`) e pelo `PageHeader`. As áreas não somam margens entre esses blocos: quando precisarem de um agrupamento novo, usem os mesmos tokens.
- Os raios são `--radius-s` (4 px), `--radius-m` (5 px) e `--radius-l` (6 px). Não use raios maiores.
- Os controles têm 40 px de altura, ou 44 px no toque; as linhas do menu lateral têm 36 px.
- Toda superfície em repouso usa `--depth-rest`; controles usam `--depth-key`, com `--depth-key-hover` ao receber o ponteiro e `--depth-key-pressed` na pressão. Cartões navegáveis sobem para `--depth-raise`, menus e gavetas usam `--depth-float` e janelas modais `--depth-modal`.
- Campos e seleções têm a mesma superfície, 40 px de altura (a dos botões ao lado), 12 px de recuo, a borda de 1 px que se reforça ao passar o ponteiro e um leve poço interno; a seleção mostra a seta de 16 px e corta o texto com reticências. Toda seleção tem um rótulo visível. O botão principal recebe uma sombra tingida de azul.

### Movimento

| Token | Duração | Uso |
| --- | --- | --- |
| `--duration-press` | 60 ms | Geometria da pressão. |
| `--duration-instant` | 80 ms | Estado engajado: passagem do ponteiro, foco, aberto, selecionado. |
| `--duration-quick` | 120 ms | Saídas curtas e trocas de rótulo. |
| `--duration-base` | 180 ms | Entrada de menus e sugestões, mudanças de tamanho, reordenação. |
| `--duration-release` | 280 ms | Retorno das cores ao repouso. |
| `--duration-slow` | 260 ms | Janelas, gaveta do celular, expansão de painéis, deslizamento da seleção. |
| `--duration-page` | 220 ms | Chegada de página: esmaecer e subir 8 px. |

As curvas são `--ease-out` para entradas e cores, `--ease-in` para saídas, `--ease-snap` (`cubic-bezier(0.16, 1, 0.3, 1)`) para tudo que se desenrola, redimensiona ou desliza, `--ease-sheet` para a gaveta e `--ease-in-out` para trajetos contínuos. `--stagger` (24 ms) escalona no máximo seis itens. As cadências em laço são `--cadence-blink`, `--cadence-loading`, `--cadence-shimmer` e `--cadence-toast`. `--delay-busy` (240 ms) adia o esmaecimento de uma lista que espera a próxima resposta, para que respostas rápidas não pisquem; ele não zera com movimento reduzido, que só torna o esmaecimento imediato.

A linguagem deriva da pesquisa sobre kyun.sh, adaptada à direção profissional:

- **Entrar rápido, voltar devagar.** Declare as cores com `var(--tint-time)` e a geometria de tecla com `var(--key-time)`. A regra de `styles/ui/document/motion.css` troca `--tint-time` para 80 ms quando o controle está sob o ponteiro, com foco, aberto, selecionado ou pressionado, e o deixa em 280 ms no repouso. Não use `transition-duration` fixo nos estados.
- **Desenrolar, nunca estourar.** Menus, sugestões, créditos, as subseções do menu lateral e a gaveta do celular abrem por `clip-path` ou por linhas de grade a partir da borda do acionador, sem esmaecer na entrada, e se recolhem com esmaecimento na saída. Um menu aberto se recolhe antes de a página trocar. As janelas `<dialog>` abrem de uma linha central com uma leve escala, e o fundo esmaece. Todo fundo modal (janelas, gaveta, folha de filtros, busca do celular e cartão-resposta) usa a tinta `--backdrop` com o desfoque `--scrim-blur`, que esmaece junto com a janela e some com movimento reduzido ou cores forçadas; com uma janela modal aberta, a página por trás não rola. O brilho de tubo de raios catódicos do kyun.sh foi descartado: num site institucional ele parece erro de impressão.
- Na gaveta, as seções entram a intervalos de `--stagger`. No celular, a janela de acesso sobe a partir da base e desce ao fechar. Reabrir a janela durante a saída cancela o fechamento pendente.
- **Toda entrada tem saída.** Use `transition-behavior: allow-discrete`, `@starting-style` ou `[data-closing]` com `afterMotion`. Nada desaparece com `display: none` sem transição. Um nó que o script remove espera a saída com `afterMotion` ou `useExit`, e numa lista do React `useLeaving` (de `~/ui/interaction`) mantém a linha que saiu, por filtro ou remoção, até ela esmaecer e encolher.
- **Camada global.** `styles/ui/transitions/native.css` dá movimento à marcação nativa sem regras próprias, com especificidade zero, para que as áreas herdem sem editar: todo `[popover]` entra com esmaecimento e queda de 4 px e sai pelo `data-closing` que `watchPopovers` marca no fechamento; todo `<dialog>` usa a abertura de `styles/ui/surfaces/overlay.css`, também ao fechar com Esc; todo `<details>` sem `.disclosure` anima a altura por `::details-content` (sem suporte, abre de imediato); `progress` anima o valor; e `interpolate-size: allow-keywords` na raiz faz transições até `auto` funcionarem. Uma regra própria do componente vence o padrão. Um popover que fica visível fechado, como o menu lateral no computador, nunca recebe `data-closing` e não some.
- **Nada de traços marchando.** A espera de um botão é uma linha fina que corre na base (`[data-busy]` ou `aria-busy="true"`), e o carregamento da página é uma barra suave; ambos param com as animações pausadas.
- **Tamanho sem tranco.** Para abrir e fechar, anime `grid-template-rows` de `0fr` a `1fr` ou `block-size` até `auto`. Mantenha a caixa montada e use `useAnimatedSize` com a etapa ou o estado da resposta. Uma nova troca parte da altura visível. Até 63 px de diferença, o ajuste leva `--duration-base`. A partir de 64 px, leva `--duration-slow`. Para conteúdo que chega em momentos diferentes, como a questão do simulado e os formulários de conta, use `useContentSize` no corpo da caixa. Evite medir de novo uma região que já abre em grade. Para reordenar, use `flip`. Para trocar um bloco inteiro na mesma página, como os resultados e a barra de filtros, use `swapView`, que faz um esmaecimento de View Transition e acompanha o tamanho. O menu lateral recolhe animando a coluna da grade: os rótulos esmaecem no início, os ícones não saem do lugar e os títulos dos grupos encolhem.
- **Rolar com trajeto.** Um link para uma caixa da mesma página com `data-glide`, como os atalhos do Início público, desliza com `--ease-in-out` até o destino, em `--duration-slow` mais um tempo proporcional à distância, no máximo o triplo, e para quando a pessoa rola, toca ou digita. Na chegada, a caixa sobe para `--depth-float` e o cabeçalho acende em `--choice`, voltando ao repouso devagar.
- **Foco imediato.** O anel aparece inteiro no primeiro quadro e só afina de 4 para 2 px, por `snapFocus`.
- Com `prefers-reduced-motion: reduce` todas as durações valem zero, inclusive o atraso de saída do painel de subseções do trilho (`--hover-leave`). O botão **Pausar animações** marca a raiz com `data-motion="paused"`, que tem o mesmo efeito: zera as durações em `styles/ui/tokens/motion.css`, desliga a rolagem suave, pula as transições entre páginas e faz `reducedMotion()` de `~/ui/motion` responder `true`, então todo script de movimento consulta essa função em vez de ler a preferência do sistema. Além disso, as animações em laço param onde estão: toda animação em laço nova precisa declarar a pausa em `styles/ui/status/pause.css`.

## Caixas de conteúdo

Todo bloco de conteúdo mora numa caixa. O fundo da página só aparece entre as caixas.

- Use `.sheet` com `.sheet-head`, `.sheet-body` e, quando houver ações, `.sheet-foot`. `.sheet-label` põe um rótulo discreto à direita do título.
- Toda caixa tem o mesmo cabeçalho, `.sheet-head`, e `.board-head` é desenhado igual: uma faixa rebaixada (`--sunken`) de pelo menos 48 px, com `--pad-box` nas laterais, o título da caixa em `--font-ui` a 16 px e peso 600, que quebra a linha em vez de ser cortado, e, à direita, uma nota discreta em `.meta` ou as ações da caixa. Não crie cabeçalhos próprios, barras coloridas nem títulos de caixa no tamanho de exibição.

  ```html
  <header class="sheet-head">
    <h2>Título da caixa</h2>
    <p class="meta"><span>12 resultados</span></p>
  </header>
  ```

- O estado vazio tem uma só anatomia, `.empty`, dentro do corpo da caixa: o ladrilho `.empty-tile` no tom da área de 40 px com o ícone à esquerda e, na coluna da direita, o título curto, uma frase e as ações opcionais. O título e a frase usam linhas de 20 px, de modo que o título fica no topo do ladrilho e a primeira linha da frase termina na base dele. Dentro de `.sheet-body`, o bloco não soma recuo; logo depois de `.sheet-head`, no lugar do corpo, traz o próprio `--pad-box`. Sem ladrilho, vira uma coluna só. O título é `h3` sob o `h2` da caixa e `h2` quando o estado vazio fica sozinho. **Limpar filtros** fica só na barra de filtros, nunca repetido no estado vazio. O componente `EmptyState` de `~/ui/page` desenha exatamente esta marcação, com `icon`, `title`, `heading`, a frase como filho e `actions`; `action` põe um só botão como filho direto, e `status` faz a frase anunciar a mudança quando a lista é atualizada no lugar. As áreas não criam cópias locais do componente.

  ```html
  <div class="empty">
    <span class="empty-tile" aria-hidden="true"><svg class="icon">…</svg></span>
    <h3>Nenhum estudo recente</h3>
    <p>Uma frase sobre o que aparece aqui.</p>
    <div class="empty-actions"><a class="button small" href="…">Ação</a></div>
  </div>
  ```

- `.sheet.reading` dá ao texto longo a medida de leitura e um recuo generoso. No leitor de aulas, `.st-reader` libera a medida, e o texto ocupa toda a largura da caixa. `.sheet.quiet` serve às caixas secundárias da coluna lateral e dos textos de apoio.
- Dentro de uma caixa, separe grupos com fios ou espaço, nunca com outra caixa: só um nível de aninhamento.
- A hierarquia é: caixa principal do conteúdo, caixas secundárias da coluna lateral e do material relacionado, e grupos divididos por fios dentro de uma caixa.

## Dados e metadados

- Não encadeie fatos com pontos numa linha só. Agrupe por significado com `.facts` (ou `.fact` para um único dado): cada item traz um rótulo curto e um valor, em posições previsíveis. O rótulo termina em dois-pontos, como “Prova: BL 2026”: os primitivos (`Data`, `Facts`, `Fact` e as listas `.facts`) passam o texto por `labelled`, de `~/ui/common`, que acrescenta o sinal sem espaço antes e não o repete. As linhas de configuração com título e descrição não são pares de rótulo e valor e ficam sem o sinal. Em todo par de rótulo e valor (fatos, etiquetas de filtro, filtros escolhidos e dados do cabeçalho de página), o rótulo fica em `--text-soft` de peso normal e o valor, sobretudo o número, em negrito com o contraste pleno de `--text` e algarismos tabulares. O `PageHeader` já destaca o número inicial ou o valor depois de dois-pontos de cada item de `meta`.
- Toda linha simples de metadados usa `.meta`, com um item por elemento filho: o ponto médio é desenhado pelo CSS entre os itens, com 8 px de cada lado em `--text-faint`, nunca abre uma linha quebrada e acompanha algarismos tabulares. Use-a nas linhas de lista e de cartão, nos cabeçalhos de lista, nos subtítulos de resultados e nos identificadores de questão e de caderno (“BL 2026 · Questão 1 · Matemática · Objetiva”). Não escreva o ponto no texto nem monte a linha com espaços. Fatos estruturados continuam em `.facts`, e ações nunca entram nessas linhas.
- A linha de metadados do cabeçalho de página separa os fatos com fios verticais. Ao quebrar a linha, o primeiro item fica alinhado ao título.
- Ações nunca entram na linha de dados: ponha-as no rodapé da caixa, logo depois do conteúdo.
- A referência de uma prova ou de um caderno vira um bloco próprio com `.reference`, no espírito do cabeçalho do caderno de questões.

## Componentes compartilhados

| Classe ou componente | Quando usar |
| --- | --- |
| `.button` com `.primary`, `.quiet`, `.danger`, `.small`, `.square`, `.wide` | Toda ação clicável. Não crie variantes de botão por área. Indisponível, o `.quiet` continua sem borda nem fundo. |
| `.group`, `.toolbar`, `.push` | Botões vizinhos com bordas compartilhadas e barras de ferramentas. Use-os sempre que duas ações ficarem lado a lado. |
| `.segmented` | Escolha entre poucas opções equivalentes, com rádios nativos, links ou botões. |
| `.chip` com `.count` | Filtro aplicado e removível, numa linha acima dos resultados. |
| `FilterBar`, `FacetMenu`, `FilterSheet`, `Chips`, `Select`, `Field` em `~/ui/filters` | Barra de filtros de um catálogo. `FilterBar` recebe `id`, `action`, `url`, `placeholder`, `facets` (cada um com `name`, `label`, `options` com `value`, `label` e `count`, e opcionalmente `all`, `multiple`, `more` e `align: "end"`, que leva um controle como a ordenação ao fim da barra, sempre com o valor atual e fora da contagem e da limpeza dos filtros), `extras` para os campos próprios de `more`, `total` (só anunciado aos leitores de tela depois de cada atualização; mostre a contagem no cabeçalho da lista), `more`, `moreTitle`, `label` e `keep` (parâmetros preservados no envio). Cada opção é um link com a consulta inteira, então tudo funciona sem JavaScript; nas listagens, `hydrateListing` liga `FilterControls`, que atualiza os resultados no lugar, troca a barra pela da página recebida, devolve o foco ao controle de origem e anuncia o novo total. |
| `.tabs` | Abas locais de uma seção, logo abaixo do cabeçalho da página, sempre dentro da margem. Quando as abas não cabem, a faixa rola de lado com encaixe nas bordas, esmaece a borda que ainda tem abas e abre com a aba atual à vista. |
| Campos nativos, `.label`, `.hint`, `.field-error` | Formulários. Os campos já têm borda, foco e estado inválido. |
| Caixas de seleção, opções e `role="switch"` | Escolhas. O aspecto vem de `controls/choice.css`: marcadas, ficam no tom suave de seleção, com o visto (`--check-mark`), o ponto ou o botão da chave em `--choice-ink`, sem preenchimento azul. |
| `.tag`, `.tag.area`, `.led`, `kbd` | Metadados curtos, estados e atalhos de teclado. |
| `.eyebrow.signal` | Sobretítulo do cabeçalho de página (`eyebrow` do `PageHeader`): uma etiqueta pequena no tom da área, com cantos de 4 px e texto de 13 px, sem barra. Pode trazer um ícone pequeno da área e, quando leva a outra página, um link dentro dela. Não repita nele o nome da seção. |
| `.sheet`, `.sheet-head`, `.sheet-body`, `.sheet-foot`, `.sheet-label` | Caixa de conteúdo com cabeçalho, corpo e rodapé. Variantes `.reading` e `.quiet`. |
| `.facts`, `.fact`, `.reference` | Dados rotulados e referência de prova. |
| `.question-options`, `.question-option` | Alternativas de múltipla escolha do componente `ui/question`, uma caixa por alternativa com a bolha `.question-bubble` de cartão-resposta, em toda questão do produto. |
| `.panel`, `.window` | Agrupamentos simples. |
| `.card`, `a.card` | Itens navegáveis soltos. |
| `.board`, `.board-head`, `.row-link` | Painel de lista compartilhado, com o cabeçalho igual a `.sheet-head`, e a linha navegável que o preenche. |
| `.table`, `.meta` | Tabelas densas e metadados em linha. |
| `.notice`, `.progress`, `.skeleton`, `.arrive`, `.loading-dots` | Mensagens de estado, progresso, carregamento e chegada do conteúdo. |
| `<dialog>`, `.dialog-actions` | Confirmações. A abertura e o fechamento já são animados. |
| `.menu`, `.menu-label`, `.menu-item` | Menu flutuante da Popover API, como o da conta e o da aparência. |
| `.next-step` | Último bloco da coluna principal de uma página de detalhe, com o próximo passo. |
| `.empty`, `.empty-tile`, `.empty-actions`, `EmptyState` em `~/ui/page` | Estado vazio dentro do corpo da caixa: o ladrilho de 40 px no tom da área à esquerda, o título curto, uma frase e as ações opcionais na coluna da direita. Veja a anatomia em **Caixas de conteúdo**. |
| `PageHeader` em `~/ui/page` | Cabeçalho de toda página: `eyebrow`, `title`, `description`, `meta`, `actions` e `icon` ou `art`. |
| `Crumb` em `~/ui/page` | Caminho da página, a partir do segundo nível. Até 720 px, vira um só link de volta ao nível anterior, com a seta e o nome inteiro, e a página aberta fica no título. |
| `Citation` em `~/ui/practice` | Citação de uma fonte: o texto seguido do link curto **Ver fonte**, que não quebra a linha, abre em nova aba e leva a citação no nome acessível. Nunca faça da citação inteira um link. |
| `Icon` em `~/ui/elements` | Único componente de ícone, com os nomes do vocabulário de `~/ui/glyphs`. |
| `Appearance` em `~/ui/appearance` | Seletor Claro, Escuro e Sistema com o botão **Pausar animações**. |
| `SettingsPage`, `SettingsSection`, `SettingRow`, `SettingSwitch`, `SettingsFooter` em `~/ui/settings` | Páginas de configurações: coluna centralizada de até 52 rem com título, seções separadas por fios com título opcional e linhas com título e descrição à esquerda e o controle à direita. `SettingRow` recebe `id`, `title`, `description`, o controle como filho, `tone="danger"` e `layout="stack"` para formulários; `SettingSwitch` desenha a chave nativa rotulada pelo título. As ações de um formulário vão no rodapé da caixa: `SettingsSection` recebe `footer={<SettingsFooter note="6 de 6 seções visíveis">…botões…</SettingsFooter>}`, que fecha a caixa com um fio, `--pad-box`, a nota à esquerda e as ações à direita, empilhados no celular. Nunca ponha um divisor solto depois da caixa. |
| `SettingsMenu` em `~/ui/settings` e `application/routing/settings.ts` | Menu de configurações que troca as seções do menu lateral: `label`, `placeholder`, `back` (padrão **Voltar ao Atlas**), `groups` com `links` (`href`, `label`, `icon` e `keywords` para a busca) e, para uma sessão sem conta de estudante, como a editorial própria, `account` com `name`, `role`, `links` e `signout`, que a linha da conta do pé mostra no lugar de **Entrar**. O menu não repete o nome de quem entrou. Registre o construtor do menu pelo prefixo do endereço em `application/routing/settings.ts`. |
| `Scene` em `~/ui/scene` | Objeto 3D desenhado a traço técnico. `model` aceita uma das chaves de `models`, com o nome em `labels`. Informe `size` em px ou `width` e `height`. `preset="hero"` dá câmera alta, giro lento e sombra hachurada; `still` desenha um ícone parado; `orbit` e `floor` ligam as cópias em órbita e a sombra no chão. Com `label`, a cena vira uma imagem nomeada. `variant="glyph"` desenha, parado e sem sombra, só as linhas de tinta, na cor `--scene-glyph`, que parte de `--text-soft` e aceita `currentColor`, monocromático, com o elemento de destaque num tom claro da mesma cor. Use o traço em linhas e listas densas, ao lado dos ícones Carbon, e a ilustração nas caixas maiores. As cores vêm dos tokens `--scene-*` e o destaque, de `--scene-area`. O próprio componente ativa a cena depois da hidratação; em HTML sem hidratação, a caixa fica vazia. Nas listagens sem raiz React, como a biblioteca, os ícones de `Emblem` são hidratados como ilhas. |
| `Emblem` em `~/ui/emblem` | Ícone de categoria ou disciplina recebido da API. Passe as opções em ordem em `sources`, como o ícone da disciplina e depois o da categoria: vale a primeira válida e, sem nenhuma, aparece o livro neutro. O ícone predefinido vira um desenho 3D parado, a traço, com o nome em português, e a imagem própria ocupa a mesma caixa quadrada com o texto alternativo. Use `decorative` quando o texto ao lado já nomeia o item. Em linhas densas, `variant="glyph"` troca a ilustração por um ladrilho compacto de 36 a 40 px, com borda de 1 px, cantos `--radius-m` e fundo `--raised`: o traço de ícone ocupa 60% da caixa e a imagem própria fica recuada, com cantos arredondados e em tons de cinza, e mantém as cores nas caixas maiores. Nas listas de estudo, `CourseIcon` aplica essa ordem a um curso ou trilha. |
| `.detail` com `.detail-main` e `.detail-rail`, `.sticky` | Página de detalhe com coluna principal e coluna lateral. |
| `.stack`, `.grid` | Estrutura das seções. |
| `[data-invert]`, `.swap` | Linha cujos descendentes mudam de cor junto e troca de rótulo sem mudar a largura. |
| `Island` e `mountIslands` em `~/ui/islands` | Componente interativo numa listagem servida só em HTML, como a biblioteca. Desenhe `<Island name="course-progress" component={CourseProgress} props={{ slug, total }} />` no servidor e registre o mesmo nome em `islands`, em `application/client/view.ts`, com o carregamento sob demanda do componente. As ilhas também são montadas nos resultados atualizados no lugar. |
| `animateSize`, `useAnimatedSize`, `flip`, `afterMotion`, `useExit`, `swapView` em `~/ui/motion` | Mudanças de tamanho, reordenação, saída e troca de conteúdo. |

## Estrutura das páginas

Na abertura das seções, use `cover` em `PageHeader` para identificar a área com um ícone sobre folhas sobrepostas. O papel quadriculado aparece na parte livre da capa e das caixas de resultado. Nas páginas de detalhe, deixe o espaço para o título e os dados da leitura. A pauta dos rascunhos, das anotações e das respostas discursivas acompanha a altura da linha e a rolagem do texto.

| Peça | Como montar |
| --- | --- |
| Moldura | Uma barra superior fixa de `--bar-height` com a marca, a busca centralizada, **Meu caderno** para quem entrou, **Aparência** e **Entrar** para quem visita, e o aviso de falta de conexão. À esquerda, o menu lateral é uma coluna da altura da tela sob a barra, com a navegação rolável no alto e a conta fixa no pé, e se estica até o fim da página com o fundo e o fio colados à borda. **Recolher menu** o reduz a um trilho de ícones a partir de 1280 px, e abaixo de 1024 px ele vira a gaveta do botão **Menu**. O conteúdo fica à direita, na mesma grade. |
| Cabeçalho de página | O caminho só a partir do segundo nível, o título, a descrição, a linha de metadados e a ação principal à direita, fechados por uma linha fina, sem barra colorida. O espaço acima e abaixo da linha de metadados é o mesmo (`--gap-head`), e as áreas não acrescentam margens ao cabeçalho. Reserve as ilustrações para as páginas de seção e os estados de erro. |
| Listas | Uma coleção é um único `.board` com barra de título, linhas separadas por fios e o item inteiro como link. Nunca envolva cada item num cartão. |
| Formulários | O formulário é um painel com barra de título e linhas de campo, com a coluna de rótulo à esquerda e as ações recuadas sob os campos. |
| Barras de filtro | Use `FilterBar` de `~/ui/filters`: uma caixa com a busca de lupa interna, enviada pelo Enter, e um botão discreto por filtro (**Área**, **Disciplina**, **Formato**) que mostra o valor escolhido (**Área: Matemática**, unido ao botão de remover num só controle, com o fio no meio, a 16 px da seta e do ×) e abre um menu ancorado com as opções, as contagens, a marca na escolhida e uma busca nas listas longas. Todos os controles têm a mesma altura e o mesmo intervalo, e **Limpar filtros** vem depois de um fio, só quando limpa mais do que o × de um filtro: com busca, com dois filtros ou com um filtro de **Mais filtros**. A contagem de resultados não fica na barra: ela pertence à barra de título da lista de resultados. Filtros secundários vão para **Mais filtros**. Alinhe cada rótulo à esquerda das opções quando houver espaço. Duas alternativas exclusivas dividem uma moldura com fundo deslizante. Um visto identifica a escolhida e a quantidade fica junto ao nome. A ordenação usa uma lista com o mesmo visto. Preserve as caixas quadradas para seleção múltipla. No celular, a primeira linha traz a busca e, ao lado, na mesma altura, o botão **Filtros (n)**, que abre uma folha inferior com **Limpar** e **Aplicar filtros**; a segunda linha só aparece com filtro ativo e reúne as etiquetas removíveis (**Área: Matemática**, com dois-pontos e espaço comum) e, com busca ou mais de um filtro, **Limpar filtros**. Quando o texto de apoio da busca passa de 18 caracteres, ou abaixo de 360 px, o botão encolhe para o ícone e a contagem, com o nome acessível completo, em vez de descer para outra linha. Sem busca, a barra do celular é uma só linha, sem moldura. Não use faixas de fichas de área: a área é um filtro. Sem campo de busca próprio, como em /busca, onde a busca é a da barra superior, passe `search={false}` e `keep={["busca"]}`: a barra perde a moldura e encolhe até o conteúdo, alinhada ao início, para não desenhar uma caixa larga e vazia, e o termo da página não liga **Limpar filtros**, que o conserva. Com busca, o campo cresce até ocupar o espaço livre, e os controles terminam no recuo da caixa. |
| Leitura e detalhe | `.detail` com a medida de leitura na coluna principal e o contexto na lateral. Toda ação principal da lateral precisa existir também no fim da coluna principal, para chegar ao celular. |
| Próximo passo | Toda página de detalhe termina a coluna principal com `.next-step`. |
| Início | Quem já entrou vê o painel com **Continuar estudando** e **Para hoje**. Uma caixa da largura das listas reúne a apresentação e os livros. O título, o texto e as ações têm recuo proporcional. Uma linha separa o texto dos livros, que ocupam a área de fundo azul-acinzentado. Até 860 px a ilustração fica abaixo do texto centralizado. |
| Acesso obrigatório | A barra pública alinha a marca, seis links de texto para estudar e as ações de conta. Em telas estreitas, **Estudar** reúne as áreas e os atalhos. Abaixo da apresentação, uma lista única organiza **Seções de estudo**. O link **Perguntas frequentes** leva a **Sobre o Atlas**. Os títulos ficam acima das listas, que ocupam a largura disponível. |
| Rodapé | Não há rodapé. **Mais**, no pé do menu lateral, reúne **Créditos das artes** (que leva à seção Sobre o Atlas do Início), **Documentação da API** e **Acesso da equipe** nas instalações abertas. Não crie mapas do site no fim das páginas. |
| Conclusão | O botão da aula mostra o ícone de confirmação e o rótulo **Concluir aula**; concluído, vira **Concluída** em verde preenchido (`--success-fill`), com o texto e o visto em branco (`--success-ink`), um verde um pouco mais escuro na passagem e a troca de cor em `--duration-base`. É a única marca de conclusão verde, sem carimbo, caixa alta ou etiqueta. Nas listas, na trilha, nos treinos e no caderno, um item concluído mostra só um ícone de confirmação discreto e preenchido, em cinza. |

## Conta e configurações

- Use o mesmo cabeçalho na janela e na página de acesso. O marcador traz o ícone da etapa. Reserve a marca verde para uma conclusão confirmada. No celular, o texto de apoio pode passar para baixo do marcador e do título.
- Ao mostrar o endereço de confirmação, permita quebrar endereços compridos. Separe os passos de verificação em uma lista numerada e deixe a ação logo abaixo.
- Em **Aparência**, mantenha nome e amostra de leitura juntos. O tema da amostra acompanha a opção correspondente e a seleção também se distingue pelo contorno e pelo peso do texto.

- A conta mora no pé do menu lateral: avatar com a inicial, nome com reticências e a engrenagem das configurações. O menu da conta abre para cima e reúne **Minha conta**, **Área editorial** para a equipe, a aparência, **Pausar animações**, o estado da sincronização e **Sair**, em linhas de pelo menos 44 px. A seleção ocupa a linha inteira, de uma borda à outra. No trilho, só o avatar; na gaveta, a mesma linha no pé.
- Uma área com configurações (como **Minha conta** ou a área editorial) registra um `SettingsMenu` em `application/routing/settings.ts`. Nessas páginas, o menu lateral mostra **Voltar ao Atlas**, a busca compacta e os grupos com ícone, com a página aberta no fundo suave `--nav-current`, e o trilho e a gaveta acompanham. A busca tem a altura compacta, 32 px no computador e 44 px com toque, texto de 13 px, lupa de 16 px e fundo suave, com borda só sob o ponteiro e no foco; a caixa fica recuada metade do recuo dos rótulos dos grupos, com a mesma distância nos dois lados, e tem o raio da linha do menu, a lupa fica na coluna dos ícones e o texto começa na coluna dos nomes. Os nomes dos itens cabem numa linha da coluna: prefira um nome curto, como **Importar e exportar**, às reticências. O texto de apoio da busca é **Buscar configurações**; cada menu pode trocá-lo em `placeholder`, como **Buscar no caderno**.
- Monte o conteúdo com `SettingsPage`, `SettingsSection` e `SettingRow`. Uma ação perigosa usa `tone="danger"` e o botão `.button.danger`; um formulário curto usa `layout="stack"`; uma chave usa `SettingSwitch`. Não envolva cada linha numa caixa própria: as linhas de uma seção dividem uma só caixa, com fios entre elas. Entre duas seções, o fio tem o mesmo espaço acima e abaixo (`--gap-box`), e a seção não soma recuo inferior à margem do bloco seguinte.

## Ícones

- Use `Icon` de `~/ui/elements` com os nomes do vocabulário de `~/ui/glyphs`. Os desenhos vêm do pacote `@carbon/icons` do IBM Carbon, sob Apache 2.0, creditado em `/icons/LICENSE.txt`.
- Peça 16, 20, 24 ou 32 px. A cor vem de `currentColor`.
- O ícone é decorativo por padrão; passe `label` quando ele for a única informação.
- Para acrescentar um nome ao vocabulário, escolha o ícone do Carbon correspondente e registre-o no grupo certo de `ui/glyphs`.

## Ilustrações e objetos 3D

As cenas 3D são figuras de livro didático em traço técnico. O contorno e as dobras saem em tinta com largura constante na tela, perto de 1,35 px, e linhas finas explicam a forma, como as bordas das folhas, as faixas da lombada, os meridianos e as teclas. A luz vem de cima e da esquerda: os planos de cima ficam no papel, os planos da frente recebem hachura simples e os de sombra, hachura cruzada, sem brilho, degradê nem desfoque. Além da tinta e do papel, cada objeto usa um único destaque, o tom de `--scene-area`, cheio num elemento pequeno ou claro (`--scene-tint`) numa superfície maior. Uma sombra hachurada curta, deslocada para a direita, apoia o objeto. No tema escuro, o traço vira giz claro sobre carvão. Até 64 px, o traço engrossa, as linhas finas somem e só a sombra mais escura recebe hachura. Cada ícone ocupa 78% da caixa, com 11% de margem em cada lado, fica centralizado e é afastado quando a silhueta é cheia, para que todos pareçam do mesmo tamanho; a abertura mede a pilha em toda a volta e fica um pouco abaixo do centro. Em linhas densas, o traço de ícone mantém só o contorno externo, os vincos das peças principais e o destaque num tom claro da cor do traço, sem cores, com contorno de 1 px a 20 px, 1,2 px a 24 px e 1,5 px a 32 px, traços internos a 70% do contorno, uma vista mais frontal e 82% da caixa, para combinar com os ícones Carbon. A resolução acompanha a caixa e a densidade da tela, até duas vezes, com antisserrilhamento. O renderizador só é baixado quando a cena entra na tela e o navegador fica ocioso e, numa troca de página, depois que a View Transition termina. A caixa reserva o espaço desde o HTML. Se a renderização 3D falhar, o Início mostra um desenho estático dos livros e as demais cenas usam ícones Carbon no mesmo espaço. O objeto gira enquanto está visível, para fora da tela ou com a aba oculta e mostra um único quadro estático quando a pessoa prefere movimento reduzido ou quando a página está com `data-motion="paused"`, que o botão **Pausar animações** aplica. Os ícones parados são desenhados uma vez num único contexto compartilhado, que é liberado em seguida, e por isso podem aparecer às dezenas na mesma página.

O estúdio da abertura do Início fica em `styles/home/landing/stage.css`: uma luz suave vindo do alto à esquerda e um plano de apoio. As cenas mostram o objeto da área: `preset="hero"` na apresentação do Início e `still` nos emblemas e nos cartões.

## Responsividade e acessibilidade

A página tem até 1320 px de largura com margens de 16 a 40 px. Use somente os pontos de quebra desta tabela.

| Nome | Consulta | Uso |
| --- | --- | --- |
| Celular estreito | `(max-width: 480px)` | Ajustes de espaço e de rótulos nos celulares menores. |
| Celular | `(max-width: 720px)` | Uma coluna, alvos de 44 px e tabelas empilhadas. |
| Colunas | `(max-width: 860px)` e `(max-width: 960px)` | Uma coluna no Início e nas perguntas, e coluna lateral depois do conteúdo. |
| Gaveta | `(max-width: 1023px)` e `(min-width: 1024px)` | Menu lateral na gaveta ou fixo ao lado do conteúdo. |
| Trilho | `(min-width: 1024px) and (max-width: 1279px)` | Menu lateral reduzido a ícones. |
| Início largo | `(max-width: 1100px)` | Apresentação do Início em uma coluna. |
| Rótulos da barra | `(max-width: 1599px)` | Atalhos da barra só com o ícone. |

- Alvos de toque têm pelo menos 44 px nas telas estreitas e com ponteiro de toque.
- Textos atendem a WCAG 2.2 AA nos dois temas. Bordas de controle usam `--control-line`.
- Todo controle mostra o anel de foco de 2 px em `--focus`: o azul de caneta no tema claro e um azul-claro (`#7aa2ff`) no escuro, com pelo menos 5:1 sobre as superfícies e o fundo de seleção. Não remova o contorno sem oferecer outro indicador.
- A raiz declara `scroll-padding-top` com a altura da barra, para o foco e as âncoras nunca ficarem sob ela.

## Estados de correção

Use `AnswerKey` para separar o resultado dos passos da resolução em exemplos, exercícios e questões. O marcador verde sinaliza o gabarito. As respostas curtas ganham destaque tipográfico e as longas conservam o tamanho de leitura. A correção da escolha tem mensagem e marca próprias para distinguir acertos e erros.

Marque a correção com atributos de dados e pinte com os tokens de estado: `--success`, `--success-surface` e `--success-line` para o acerto e o gabarito, e `--danger`, `--danger-surface` e `--danger-line` para a escolha errada. As questões usam `data-grade` e as verificações usam `data-correct`. Nunca indique o estado só pela cor: mantenha o texto ou o ícone do resultado. Essas cores ficam só no retorno de uma resposta, dentro da questão, da verificação e das bolhas da correção do simulado, e nos erros e avisos reais. O botão **Concluída** da aula é a única exceção fora da correção. Linhas de lista, etiquetas e fichas são neutras, inclusive o desfecho **Incorreta** da correção do simulado e o resultado das respostas no caderno, e o gabarito da resolução comentada fica numa faixa neutra, porque a resolução abre também antes de a pessoa responder.

## Transições entre páginas

A chegada da página e a marca de seleção usam View Transitions entre documentos. A permissão `@view-transition` fica num estilo do próprio cabeçalho do documento, também na documentação da API, para a troca animar nos dois sentidos. A partir de 1024 px, a barra (`atlas-bar`, acima de tudo) e o menu lateral (`atlas-side`) ficam parados; só o conteúdo (`atlas-page`, no `main` da página, `#conteudo`, porque um `main` interno como o do Swagger repetiria o nome e cancelaria a transição) muda: o antigo some em 80 ms e, só depois, o novo esmaece e sobe 8 px em `--duration-page`, para as duas páginas nunca aparecerem juntas. Um link escolhido com um menu aberto (a conta, **Mais**, **Aparência** ou a gaveta do celular) recolhe os menus com a animação de saída antes de a navegação começar. Na chegada, os grupos do menu lateral partem do estado da página anterior e se dobram ou desdobram, e a faixa de abas retoma com atraso negativo o deslizamento que a troca interrompeu, a partir do ponto medido na saída e antes da primeira pintura; durante a troca, a faixa recebe o nome `atlas-tabs`, sem animação própria, para ser pintada ao vivo. As cenas 3D da página nova só desenham depois que a troca termina, para não travar esse movimento. Sem View Transition, `.arriving` repete a mesma subida antes da primeira pintura. A marca da seção é um elemento nomeado nos dois documentos, de modo que o navegador a leve até a seção de destino; na gaveta do celular ela não recebe nome, para não voar até um alvo invisível. As trocas na mesma página usam os tipos `atlas-swap` e `atlas-theme`, que mantêm o conteúdo e as marcas da navegação no mesmo plano. Ao escolher o tema, o novo conjunto de cores se revela a partir da opção escolhida até alcançar o canto mais distante. Com movimento reduzido ou pausado, a troca é imediata.

## Migração das áreas

As folhas de cada área ainda usam recursos da fase retrô. Ao converter uma área, siga esta lista.

| Em vez de | Use |
| --- | --- |
| Sombras duras deslocadas (`3px 3px 0`) | `--depth-rest` nas superfícies e `--depth-key` nos controles |
| `--glow-title`, `--glow-led`, `--echo-title`, `--backdrop-dots` | Nada: os tokens continuam existindo, mas são neutros |
| `--dither`, `--dither-edge` | Uma borda de 1 px ou o traço do cabeçalho de página |
| `image-rendering: pixelated` nas folhas das áreas | Nada: as artes e as cenas já têm o tratamento próprio |
| Vídeo invertido na passagem do ponteiro | `--overlay` no fundo e `data-invert` na linha |
| `--font-display` nos títulos de painel | `--font-ui` com `--weight-strong`, como em `.board-head` |
| `transition-duration` fixo nos estados | `var(--tint-time)` nas cores e `var(--key-time)` na geometria |
| `display: none` para trocar um rótulo | `.swap` |
| Painéis que somem sem saída | `allow-discrete`, `@starting-style` ou `[data-closing]` com `afterMotion` |
| `top: var(--space-3)` em coluna fixa | `top: var(--sticky-top)` |
| Sobretítulo repetindo a seção | `meta` no `PageHeader` |
| Caminho em página de seção | Nada: o menu lateral já marca a seção |
| `AtlasIcon` | `Icon` |
| `.split` novo | `.detail` com `.detail-main` e `.detail-rail` |
| Uma busca própria na página | A busca da barra superior |
| `.strip`, faixa de fichas de área e botão **Buscar** ao lado da busca | `FilterBar` de `~/ui/filters`, com a área como filtro |
| `Select` e `Field` de `~/ui/practice` | Os de `~/ui/filters`, com rótulo visível, dentro de `more` |
| Página de conta ou de administração com navegação própria | `SettingsPage`, `SettingsSection` e `SettingRow` de `~/ui/settings`, com o `SettingsMenu` da área registrado em `application/routing/settings.ts` |
| Menu **Minha conta** na barra e o painel de aparência na gaveta | Nada: a conta, a aparência e **Pausar animações** ficam na linha da conta, no pé do menu lateral |
| Mapa do site ou créditos no rodapé | Nada: não há rodapé; os créditos e a documentação ficam no item **Mais** |
| Pontos escritos no texto ou espaços entre metadados | `.meta`, com um item por elemento |
| Rótulo e valor no mesmo peso | `.facts`, ou `<strong>` no valor, que o primitivo destaca |
| Sobretítulo com barra ou traço colorido | `eyebrow` do `PageHeader`, que vira a etiqueta `.eyebrow.signal` |
| `image="/art/..."` no `PageHeader` | `icon` com uma chave de cena, ou nada: o build não gera mais ilustrações em `/art/` |
| Componente interativo numa listagem servida em HTML | `Island` de `~/ui/islands`, registrado em `application/client/view.ts` |

## Restrições do build

- O empacotador converte `:is()` em `:-webkit-any()`, que o Chromium conta como uma classe. Não use `:is()` com seletores de elemento em regras que competem por estado. Escreva a lista de seletores por extenso.
- `light-dark()` é convertido em variáveis de alternância. Declare os valores dos dois temas no mesmo token e nunca duplique a regra por tema.
- O analisador de CSS do empacotador rejeita `@container scroll-state(...)` e mantém `@custom-media` sem resolver. Escreva nas folhas a consulta da tabela de pontos de quebra.
- Fontes, o KaTeX e o favicon ficam em cache por um dia. Ao trocar um desses arquivos, mude o caminho.
- Cada pasta de `styles/` vira uma folha própria. Uma seção só recebe as folhas listadas em `application/routing/section.ts`.

## Evite

- Degradês decorativos, desfoque, vidro, texto em degradê e brilho de néon.
- Barras e traços coloridos decorativos: o traço curto em cabeçalhos de caixa, a barra antes do sobretítulo, sublinhados de aba e faixas laterais coloridas em avisos, citações e cartões. O estado aparece no fundo, na borda de 1 px, no ícone ou no texto.
- Sobretítulo em caixa alta sobre todo título, grades de cartões com ícone, título e descrição repetidas, etiquetas em pílula por toda parte, faixas alternadas, cursores ornamentais, faixas corridas e pontilhados.
- Raios acima de 8 px, cartões dentro de cartões, um cartão por item de lista e mais de dois tons de fundo no mesmo grupo.
- Cores literais nas folhas das áreas e durações fora dos tokens.
- Duas buscas na mesma tela e mais de um título grande por tela.
- Animações que deslocam conteúdo já lido, repetem sem fim fora do carregamento ou ignoram o movimento reduzido.
