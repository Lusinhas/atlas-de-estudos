# Sistema visual do Atlas

O Atlas usa uma linguagem retrô e corporativa: superfícies azul-carvão, títulos pixelados, dados em fonte monoespaçada e controles com relevo de tecla. Toda página deve parecer parte do mesmo terminal de estudos. Use este guia ao criar ou revisar qualquer tela.

## Princípios

| Princípio | Como aplicar |
| --- | --- |
| Informação antes de decoração | Cada elemento tem função. Prefira densidade legível a cartões vazios e faixas ilustradas repetidas. |
| Retrô com moderação | Pixels aparecem nos títulos, na marca, nos ícones e nas ilustrações. O texto corrido usa IBM Plex Sans. |
| Profundidade rígida | Relevo vem de bordas de 1 px e sombras sólidas deslocadas, nunca de desfoque, gradiente ou vidro. |
| Seleção por inversão | O item ativo usa vídeo invertido: retângulo claro com texto escuro. |
| Movimento curto | Microinterações levam de 80 a 180 ms. Painéis e páginas levam de 180 a 280 ms. Nada atrasa uma ação. |

## Tokens

Os tokens ficam em `services/frontend/src/styles/ui/tokens/`. Não escreva cores, durações ou fontes literais nas folhas das áreas.

| Grupo | Tokens principais | Uso |
| --- | --- | --- |
| Superfícies | `--canvas`, `--sunken`, `--surface`, `--raised`, `--overlay` | Fundo da página, poços de campo, painéis, menus e realce de passagem. |
| Linhas | `--line`, `--line-strong`, `--control-line` | Divisórias, bordas de painel e bordas de controle com contraste de 3:1. |
| Texto | `--text`, `--text-read`, `--text-soft`, `--text-faint`, `--text-disabled` | Títulos, leitura longa, apoio, metadados e estados inativos. |
| Azul | `--blue-100` a `--blue-900`, `--accent`, `--link` | Ações principais, links e realces. |
| Estados | `--success`, `--warning`, `--danger`, `--info` e as variantes `-surface` e `-line` | Correção, avisos e erros. |
| Áreas | `--area` com `data-area="study"`, `questions`, `writing`, `exams`, `training` ou `notebook` | Indicador da seção em aberturas, etiquetas e progresso. |
| Papel | `--paper`, `--paper-ink` | Figuras e diagramas desenhados para fundo claro. |
| Seleção | `--select`, `--select-ink`, `--focus` | Vídeo invertido e anel de foco âmbar. |

As áreas seguem a navegação: Aulas em ciano, Questões em âmbar, Redações em magenta, Provas em verde, Treinos em violeta e Caderno em azul.

### Tipografia

| Papel | Família | Tamanhos |
| --- | --- | --- |
| Títulos `h1` e `h2`, marca e números de destaque | Jersey 15 (`--font-display`) | 27, 54 e 81 px no computador. O desenho tem 27 pixels por eme, e esses múltiplos mantêm cada pixel inteiro. No celular, use 40,5 px no `h1`. |
| Texto, botões e `h3` | IBM Plex Sans (`--font-text`) | 15 px nos controles, 16 px na interface e 17 px na leitura. |
| Abas, rótulos, metadados, teclas e números | IBM Plex Mono (`--font-mono`) | 11 a 13 px. Rótulos usam caixa alta e espaçamento `--tracking-label`. |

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

Use `--ease-out` para entradas e respostas, `--ease-in` para saídas curtas e `--ease-in-out` para trajetos contínuos. Com movimento reduzido, os tokens valem zero e as mudanças ficam imediatas. Anime `transform`, `translate`, `opacity` e cores. Para expandir conteúdo, use `.disclosure` com `<details>` ou a técnica de `grid-template-rows`. Para entrada de elementos, use `@starting-style` ou os quadros-chave `atlas-rise` e `atlas-fade`.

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
| `PageHeader` em `~/ui/elements` | Abertura de toda página, com `area`, `eyebrow`, descrição e arte opcional. |
| `Crumb` em `~/ui/common` e `.crumb` | Caminho da página, sempre antes da abertura. |
| `.section-head`, `.stack`, `.grid`, `.split`, `.sticky` | Estrutura das seções e colunas laterais. |
| `.empty`, `.reveal`, `.rich` | Estados vazios, entrada escalonada de listas e conteúdo do acervo. |

## Ilustrações

O build converte cada obra do catálogo de stickers em arte pixelada de 128 px, ou 96 px nas trilhas, com pontilhado de Bayer e a paleta do Atlas. Exiba a arte em múltiplos inteiros do tamanho original, com `image-rendering: pixelated`. Reserve as ilustrações para a abertura de páginas, estados vazios e o Início. Os créditos do rodapé e das perguntas frequentes devem continuar visíveis.

## Responsividade e acessibilidade

- A página tem até 1320 px de largura com margens de 16 a 40 px. Os pontos de quebra usados são 480, 720, 860, 960 e 1320 px.
- A partir de 860 px o cabeçalho mostra as duas faixas. Abaixo disso, as seções ficam no botão **Menu**.
- Alvos de toque têm pelo menos 44 px nas telas estreitas.
- Textos atendem a WCAG 2.2 AA em todas as superfícies. Bordas de controle usam `--control-line`.
- Todo controle mostra o foco âmbar de 2 px. Não remova o contorno sem oferecer outro indicador.

## Evite

- Gradientes decorativos, desfoque, transparência de vidro e sombras difusas.
- Raios acima de 4 px, cartões dentro de cartões e faixas ilustradas repetidas em todas as páginas.
- Cores literais nas folhas das áreas e durações fora dos tokens.
- Animações que deslocam conteúdo já lido, repetem sem fim fora do carregamento ou ignoram o movimento reduzido.
