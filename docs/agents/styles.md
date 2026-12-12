# Estilos do frontend

Para ajustar um componente, comece pela área em que ele aparece. Os índices mostram quais folhas são carregadas juntas. A seção `ui/` reúne a tipografia, a navegação e os controles que as páginas compartilham.

- [Arquivos na raiz](#raiz)
- [Área editorial](#editor)
- [Acesso de estudantes](#identity)
- [Segundo fator e recuperação](#factors)
- [Documentação da API](#documentation)
- [Página inicial](#home)
- [Caderno e leitor offline](#notebook)
- [Provas, questões e redação](#practice)
- [Busca](#search)
- [Cursos e treinos](#study)
- [Leitor de aulas](#reader)
- [Textos e exemplos da aula](#lesson)
- [Laboratórios](#labs)
- [Verificação e exercícios](#exercises)
- [Componentes compartilhados](#ui)

## Raiz

- [index.ts](../../services/frontend/src/styles/index.ts) — Lista as pastas de estilo na ordem da cascata. O build compila em folha própria cada pasta listada em `application/routing/section.ts`, a de **Minha conta** a partir de `identity/account/`, e o documento liga as folhas da seção aberta. As pastas `reader/`, `lesson/`, `labs/` e `exercises/` entram na folha `study`.

## [documentation/](../../services/frontend/src/styles/documentation/)

- [index.ts](../../services/frontend/src/styles/documentation/index.ts) — Carrega a moldura da página de documentação, as operações e os esquemas do Swagger, depois da folha própria do leitor.

### [documentation/frame/](../../services/frontend/src/styles/documentation/frame/)

- [index.ts](../../services/frontend/src/styles/documentation/frame/index.ts) — Reúne a página, o bloco de informações, a faixa de ferramentas e os campos do Swagger.
- [layout.css](../../services/frontend/src/styles/documentation/frame/layout.css) — Dispõe o conteúdo do leitor em grade, que empilha no celular. Aplica a fonte de texto, a fonte de código nos exemplos e a fonte de interface com algarismos tabulares nos caminhos, tipos, modelos e códigos de resposta, além da cor dos links, do contorno de foco e do carregamento nas cores do Atlas.
- [info.css](../../services/frontend/src/styles/documentation/frame/info.css) — Apresenta o título do contrato no cabeçalho de caixa comum (faixa rebaixada de 48 px, título a 15 px e peso 600), as etiquetas neutras de versão, inclusive a do OpenAPI, à direita e a descrição.
- [toolbar.css](../../services/frontend/src/styles/documentation/frame/toolbar.css) — Reúne servidores e filtro por tag numa faixa de ferramentas, com o aviso de erro do contrato e o empilhamento no celular.
- [fields.css](../../services/frontend/src/styles/documentation/frame/fields.css) — Dá aos seletores, aos campos e ao filtro por tag a superfície, a borda que se reforça ao passar o ponteiro, o foco azul e o poço dos campos do Atlas, com a seta de 16 px nas seleções, e mantém o seletor nativo nas cores forçadas.

### [documentation/operations/](../../services/frontend/src/styles/documentation/operations/)

- [index.ts](../../services/frontend/src/styles/documentation/operations/index.ts) — Reúne grupos, operações, parâmetros e respostas.
- [tags.css](../../services/frontend/src/styles/documentation/operations/tags.css) — Reúne as tags em um painel de linhas com passagem do ponteiro e botões de abertura com área de toque ampla.
- [summary.css](../../services/frontend/src/styles/documentation/operations/summary.css) — Apresenta cada operação como linha separada por fios, sem faixa lateral, com o método numa etiqueta neutra, organiza o caminho e a descrição do resumo, que desce para a linha seguinte no celular, e tira o contorno nativo do clique, mantendo o anel de foco do teclado.
- [params.css](../../services/frontend/src/styles/documentation/operations/params.css) — Converte os cabeçalhos de seção em faixas de título e estiliza descrições e tabelas de parâmetros sem caixa alta, com algarismos proporcionais no texto, para que a pontuação fique junto da palavra, o tipo em `--text-soft`, a marca **obrigatório** em tom discreto e a aba aberta, como **Parâmetros**, num grupo rebaixado com o segmento de 30 px no tom suave de seleção, sem sublinhado.
- [responses.css](../../services/frontend/src/styles/documentation/operations/responses.css) — Fixa as colunas das respostas, com o código numa coluna que não quebra a palavra, mostra o tipo de mídia e a nota do cabeçalho `Accept` em tons neutros e empilha as colunas no celular para manter os links dentro da tela. A coluna **Vínculos** tem largura para **Sem vínculos** numa linha.

### [documentation/schemas/](../../services/frontend/src/styles/documentation/schemas/)

- [index.ts](../../services/frontend/src/styles/documentation/schemas/index.ts) — Reúne exemplos e esquemas do contrato.
- [examples.css](../../services/frontend/src/styles/documentation/schemas/examples.css) — Ajusta as abas de exemplo, os blocos de código sobre o fundo do Atlas e os botões de cópia e download, com o ícone de cópia desenhado em máscara.
- [models.css](../../services/frontend/src/styles/documentation/schemas/models.css) — Apresenta a seção de esquemas em um painel com o botão de abertura na altura dos controles e cada modelo JSON Schema em uma linha com tipos e restrições, sem o contorno nativo no clique.

## [factors/](../../services/frontend/src/styles/factors/)

- [index.ts](../../services/frontend/src/styles/factors/index.ts) — Gera a folha `factors`, ligada em todas as páginas, e reúne a segunda etapa, a recuperação de senha, o vínculo com autenticador e os diálogos de segurança.
- [methods.css](../../services/frontend/src/styles/factors/methods.css) — Desenha cada opção de segundo fator como um cartão com sombra de tecla, o método único sobre fundo rebaixado, a escolhida com as cores de seleção, o foco do rádio nativo e o contorno nas cores forçadas.
- [groups.css](../../services/frontend/src/styles/factors/groups.css) — Organiza o grupo de opções de segundo fator, com a legenda acima das alternativas.
- [provision.css](../../services/frontend/src/styles/factors/provision.css) — Apresenta o QR sobre papel claro ao lado do guia de vínculo, a chave manual selecionável num detalhe expansível e a confirmação do código em linha própria, com o QR acima do guia no celular.
- [dialog.css](../../services/frontend/src/styles/factors/dialog.css) — Ancora as janelas de segurança no topo, com o título ao lado do ícone, que recebe o tom de perigo na remoção, e as ações à direita depois de um fio, empilhadas no celular. Esmaece o fundo ao fechar essas janelas e **Apagar meu caderno**.

## [identity/](../../services/frontend/src/styles/identity/)

- [index.ts](../../services/frontend/src/styles/identity/index.ts) — Gera a folha `identity`, ligada em todas as páginas, e carrega os ícones e estados, os formulários, o cartão das telas de conta e a janela de acesso e, por fim, os estilos de entrada e cadastro de `enrollment/`. A subpasta `account/` fica fora deste índice e gera a folha `account`.

### [identity/panel/](../../services/frontend/src/styles/identity/panel/)

- [index.ts](../../services/frontend/src/styles/identity/panel/index.ts) — Carrega os ícones, os estados e o desafio de segundo fator das telas de conta.
- [instructions.css](../../services/frontend/src/styles/identity/panel/instructions.css) — Numera as instruções para verificar o e-mail ou recuperar o acesso quando o envio de mensagens está desligado.
- [notes.css](../../services/frontend/src/styles/identity/panel/notes.css) — Organiza os avisos da conta, o andamento da verificação e o cabeçalho do segundo fator.
- [themes.css](../../services/frontend/src/styles/identity/panel/themes.css) — Mostra uma amostra de leitura em cada opção de tema e marca a opção escolhida.

### [identity/form/](../../services/frontend/src/styles/identity/form/)

- [index.ts](../../services/frontend/src/styles/identity/form/index.ts) — Reúne as linhas de campo, a linha de ações e o campo de senha.
- [rows.css](../../services/frontend/src/styles/identity/form/rows.css) — Empilha os campos dos formulários de conta em largura total, com o envio ocupando a linha no cartão, o texto de abertura, os conjuntos com legenda e ícone, como a confirmação do autenticador, e o campo espaçado do código de seis dígitos.
- [actions.css](../../services/frontend/src/styles/identity/form/actions.css) — Alinha os botões da linha de ações, centraliza a troca do rótulo por **Aguarde…**, mostra o cursor de espera nos botões ocupados e alinha o ícone da recusa abaixo do botão.
- [secret.css](../../services/frontend/src/styles/identity/form/secret.css) — Apresenta o campo de senha com botão de visibilidade e a regra de comprimento das senhas novas, que se desenrola em altura e opacidade ao aparecer e se recolhe ao sumir, imediata com movimento reduzido ou com as animações pausadas, com o estado adequado em tinta e o longo demais em vermelho.

### [identity/screen/](../../services/frontend/src/styles/identity/screen/)

- [index.ts](../../services/frontend/src/styles/identity/screen/index.ts) — Carrega a composição das telas de conta.
- [heading.css](../../services/frontend/src/styles/identity/screen/heading.css) — Alinha o marcador da etapa, o título e o texto de apoio sobre papel quadriculado. No celular a descrição usa a largura do cartão.
- [layout.css](../../services/frontend/src/styles/identity/screen/layout.css) — Centraliza o cartão, organiza o retorno e as ações e anima a troca de etapa.

### [identity/dialog/](../../services/frontend/src/styles/identity/dialog/)

- [index.ts](../../services/frontend/src/styles/identity/dialog/index.ts) — Carrega a janela de acesso depois do cartão das telas de conta, que ela reaproveita.
- [access.css](../../services/frontend/src/styles/identity/dialog/access.css) — Trava a rolagem da página enquanto a janela de acesso está aberta e reserva espaço para avisos acima do cartão quando a altura permite, com até 27,5 rem de largura, altura limitada à tela e rolagem interna, com **Fechar** no canto superior direito, o cartão sem borda nem sombra próprias, o título menor e a altura reservada ao carregamento. Esmaece o fundo ao fechar.
- [mobile.css](../../services/frontend/src/styles/identity/dialog/mobile.css) — No celular, transforma a janela de acesso numa folha que desliza a partir do pé da tela, com a altura do conteúdo, sem faixa vazia, e os cantos de cima arredondados, que se revela de baixo para cima, com a regra da senha nova já visível sob o campo. A ação fica depois da mensagem de erro para manter o botão na mesma posição durante o ajuste de altura.

### [identity/account/](../../services/frontend/src/styles/identity/account/)

- [index.ts](../../services/frontend/src/styles/identity/account/index.ts) — Gera a folha `account`, ligada nas telas de conta e na área editorial, e reúne as folhas que completam a moldura de configurações em **Minha conta** e na área editorial: o cabeçalho, as seções e as linhas, os formulários e os métodos de verificação.
- [settings.css](../../services/frontend/src/styles/identity/account/settings.css) — Acrescenta à moldura compartilhada de configurações a largura ampla de 76 rem, o caminho e as abas em linha própria no cabeçalho, o título focável sem contorno e, no celular, o título menor e as ações de largura total.
- [rows.css](../../services/frontend/src/styles/identity/account/rows.css) — Completa as seções e as linhas compartilhadas com o cabeçalho de seção que tem conteúdo lateral, os blocos, os valores à direita com o ícone discreto, a marca `.quiet-check` (confirmação cinza num círculo no tom de seleção, usada também na área editorial), os fios entre grupos e linhas expansíveis, o botão de abertura com sombra, pressão e seta que gira, a nota de opção travada e os avisos dentro das linhas, com o controle de largura total no celular.
- [forms.css](../../services/frontend/src/styles/identity/account/forms.css) — Define a grade de seis colunas dos campos, com larguras de duas, três ou quatro colunas, em que o rodapé de ações, a recusa e a **Senha** de **Criar conta** ocupam a linha inteira. Organiza os formulários abertos nas linhas, com medida de leitura fora da grade, sem recuo dentro de um bloco, com o recuo da caixa no alto quando o formulário ocupa a caixa sozinho e com o rodapé estendido até as bordas da caixa, e o formulário de configurações em grade, tudo em coluna única no celular.
- [methods.css](../../services/frontend/src/styles/identity/account/methods.css) — Organiza a lista de passkeys, o estado de carregamento e a janela de exclusão do caderno. Centraliza o símbolo e o rótulo visível de pausar ou retomar em um botão compacto de largura estável.

### [identity/enrollment/](../../services/frontend/src/styles/identity/enrollment/)

- [index.ts](../../services/frontend/src/styles/identity/enrollment/index.ts) — Carrega os estilos específicos das telas de entrada, cadastro e confirmação do e-mail.
- [forms.css](../../services/frontend/src/styles/identity/enrollment/forms.css) — Alinha **Lembrar de mim** e **Esqueci minha senha** na linha de opções da entrada, com alvos de 44 px no celular e nos ponteiros de toque.
- [status.css](../../services/frontend/src/styles/identity/enrollment/status.css) — Destaca e permite quebrar o endereço informado na confirmação do e-mail e alinha o ícone dos avisos do cartão de conta à primeira linha do texto.

## [editor/](../../services/frontend/src/styles/editor/)

- [index.ts](../../services/frontend/src/styles/editor/index.ts) — Agrupa tabelas, campos, pergunta rápida, relações, textos, ícones e ferramentas do editor.

### [editor/tables/](../../services/frontend/src/styles/editor/tables/)

- [index.ts](../../services/frontend/src/styles/editor/tables/index.ts) — Reúne a caixa das tabelas, as células e os estados das listas editoriais.
- [table.css](../../services/frontend/src/styles/editor/tables/table.css) — Envolve as tabelas editoriais numa caixa com borda, rolagem lateral e sombra de repouso, com o cabeçalho numa linha, fios entre as linhas e o foco do link na linha inteira. No celular, cada linha vira um cartão em grade com o rótulo de cada célula.
- [cells.css](../../services/frontend/src/styles/editor/tables/cells.css) — Desenha a célula do registro com miniatura ou ícone, título em até duas linhas e link que cobre a linha, os atalhos e as ações acima desse link, o travessão dos valores ausentes, o sinal **Editar**, um botão discreto que ignora o ponteiro e ganha o fundo de passagem quando o ponteiro está sobre a linha, e os identificadores com reticências, e reorganiza as ações no celular.
- [states.css](../../services/frontend/src/styles/editor/tables/states.css) — Dispõe o conteúdo das páginas editoriais em grade, com `--gap-box` entre as caixas e o mesmo espaço acima e abaixo do fio entre duas seções, e define a situação neutra com ícone discreto, vermelha só na conta desativada, a ação do histórico em texto, a contagem no título das caixas, a paginação centralizada, as abas da questão, o cadastro de `#criar` num espaço que desdobra a altura ao abrir e a recolhe ao fechar, com o espaço até a lista dentro da dobra e a coluna `.editor-catalog` sem intervalo, para que a dobra fechada some exatamente 0 px, e a barra de filtros sem margem. Nos cartões das tabelas no celular, a situação quebra a linha dentro da própria coluna.

### [editor/form/](../../services/frontend/src/styles/editor/form/)

- [index.ts](../../services/frontend/src/styles/editor/form/index.ts) — Reúne a grade do formulário, a coluna lateral, os controles e as alternativas.
- [controls.css](../../services/frontend/src/styles/editor/form/controls.css) — Estiliza o campo de arquivo e seu botão nos formulários editoriais e de configurações, os campos somente para leitura sobre fundo rebaixado, os campos numéricos com algarismos tabulares e sem as setas nativas e o erro de campo em vermelho com ícone de alerta e entrada animada.
- [choices.css](../../services/frontend/src/styles/editor/form/choices.css) — Apresenta as alternativas em lista, cada uma com a letra numa tecla rebaixada, que recebe as cores de seleção com o foco no campo ou com a alternativa marcada, o campo que cresce com o texto e fica tracejado enquanto vazio e o botão **Correta**, com contorno de foco e as cores de seleção quando marcado. Alinha **Sem gabarito** e o gabarito importado abaixo da lista e, no celular, põe **Correta** sob o campo.
- [layout.css](../../services/frontend/src/styles/editor/form/layout.css) — Dispõe o formulário com a coluna principal, cujas seções têm o mesmo espaço acima e abaixo do fio e a grade de campos recuada dentro da caixa, e a coluna lateral fixa durante a rolagem, ajusta as áreas de texto e a janela de exclusão, cujo fundo esmaece ao fechar, espaça o campo de confirmação, na largura da janela, e as ações da exclusão em massa e abaixo de 960 px empilha as colunas e fixa o botão principal ao pé da tela.
- [side.css](../../services/frontend/src/styles/editor/form/side.css) — Desenha os blocos da coluna lateral com título, as etiquetas de situação, os botões de largura total, a zona de exclusão depois de um fio e o aviso de conflito com a versão remota, que abre com a seta girada.

### [editor/answers/](../../services/frontend/src/styles/editor/answers/)

- [index.ts](../../services/frontend/src/styles/editor/answers/index.ts) — Reúne os estilos da pergunta rápida no editor de aulas.
- [check.css](../../services/frontend/src/styles/editor/answers/check.css) — Alinha a orientação ao título da pergunta rápida, fora da caixa. Organiza enunciado, alternativas e explicação e dimensiona os campos pelo conteúdo.
- [choices.css](../../services/frontend/src/styles/editor/answers/choices.css) — Alinha cada letra, texto, seletor e ação de remover, destaca a resposta correta e compacta os controles nas telas estreitas.

### [editor/relation/](../../services/frontend/src/styles/editor/relation/)

- [index.ts](../../services/frontend/src/styles/editor/relation/index.ts) — Carrega a lista de opções do campo de vínculo.
- [list.css](../../services/frontend/src/styles/editor/relation/list.css) — Dá ao campo de vínculo a seta das listas de escolha e desenha a lista suspensa elevada, que se desenrola na entrada e se recolhe na saída como os outros menus, a opção ativa sobre a sobreposição, a escolhida no cinza de seleção e o contexto em texto suave.

### [editor/texts/](../../services/frontend/src/styles/editor/texts/)

- [index.ts](../../services/frontend/src/styles/editor/texts/index.ts) — Carrega o editor dos textos de apoio.
- [list.css](../../services/frontend/src/styles/editor/texts/list.css) — Organiza os textos de apoio em caixas rebaixadas com o título, o conteúdo, os blocos preservados numa linha com **Remover** e as ações de adicionar alinhadas ao início.

### [editor/icons/](../../services/frontend/src/styles/editor/icons/)

- [index.ts](../../services/frontend/src/styles/editor/icons/index.ts) — Carrega a grade de opções do seletor de ícone, o painel da imagem própria e a página **Identidade do site** depois dos formulários.
- [picker.css](../../services/frontend/src/styles/editor/icons/picker.css) — Organiza a galeria pelo espaço disponível e agrupa **Imagem própria** e **Sem ícone**. No celular os nomes ficam ao lado das figuras, em duas colunas.
- [option.css](../../services/frontend/src/styles/editor/icons/option.css) — Dá a cada opção um alvo de pelo menos 44 px, contorno de foco, resposta ao ponteiro e marca de seleção com visto, borda e nome em negrito. Mantém a borda nas cores forçadas.
- [upload.css](../../services/frontend/src/styles/editor/icons/upload.css) — Alinha a prévia da imagem com os campos e o botão de envio. No celular, empilha os campos e amplia o botão até as bordas do formulário.
- [brand.css](../../services/frontend/src/styles/editor/icons/brand.css) — Faz os campos de nome ocuparem a linha até a medida de leitura, também no celular, põe o ícone atual num ladrilho rebaixado ao lado de **Escolher imagem**, que recebe o contorno de foco do campo de arquivo oculto, e da situação do ícone, e organiza a prévia em três quadros rebaixados da mesma altura (a faixa da barra superior, a aba presa ao pé do quadro e a tela inicial do celular), com as legendas na mesma linha, que cortam nomes longos com reticências, ganham borda e sombra sob o ponteiro e empilham no celular.

### [editor/tools/](../../services/frontend/src/styles/editor/tools/)

- [index.ts](../../services/frontend/src/styles/editor/tools/index.ts) — Reúne a visão geral, o menu de criação, a transferência e as pistas.
- [create.css](../../services/frontend/src/styles/editor/tools/create.css) — Gira a seta de **Criar registro** ao abrir a lista de coleções. A lista aproveita a altura disponível e acompanha a largura do botão no celular.
- [overview.css](../../services/frontend/src/styles/editor/tools/overview.css) — Destaca as contagens do acervo e organiza os links da família do registro. No celular, compacta cada linha da tabela com a ação à direita.
- [transfer.css](../../services/frontend/src/styles/editor/tools/transfer.css) — Desenha a área de soltar o pacote, tracejada sobre o fundo rebaixado, com o ladrilho do ícone, o texto, os formatos e o botão empilhados e centralizados, que realça a borda sob o ponteiro e no foco, ganha borda contínua em tinta suave e o fundo de sobreposição, sem azul, com transição enquanto um arquivo passa por cima e fica com borda contínua depois da escolha, o formulário de importação na largura da caixa, com o espaço do progresso e do recibo dentro da dobra, para que se desenrolem sem salto, o progresso, o recibo neutro sobre fundo rebaixado com os avisos dos registros criados e a lista numerada dos volumes de exportação, que abre com transição sob um fio dentro da caixa.
- [hints.css](../../services/frontend/src/styles/editor/tools/hints.css) — Apresenta as pistas numeradas, recuadas dentro da caixa, com a etiqueta neutra do número, o enunciado de referência com rolagem própria no computador e o aviso animado da versão atual.

## [home/](../../services/frontend/src/styles/home/)

- [index.ts](../../services/frontend/src/styles/home/index.ts) — Une os estilos do painel e da apresentação do Início aos das seções de caminhos, caderno e perguntas.

### [home/about/](../../services/frontend/src/styles/home/about/)

- [index.ts](../../services/frontend/src/styles/home/about/index.ts) — Carrega **Continuar estudando**, **Para hoje**, a coluna das dúvidas e o painel das perguntas frequentes.
- [resume.css](../../services/frontend/src/styles/home/about/resume.css) — Ajusta a caixa **Continuar estudando** às linhas navegáveis de 64 px, com as linhas de espera da mesma altura, com o ladrilho neutro `.home-tile` de 36 px, que **Para hoje** também usa, o título em seminegrito cortado em uma linha e, abaixo, o tipo do registro em tom suave, a mesma anatomia de título e subtítulo das outras caixas do Início, e o esqueleto do estado vazio, com o ladrilho, o texto e o botão transparentes sobre barras de espera.
- [today.css](../../services/frontend/src/styles/home/about/today.css) — Organiza **Para hoje** numa caixa com linhas navegáveis: o ladrilho `.home-tile` de **Continuar estudando** com o ícone, o nome sobre a frase, como nas outras caixas do Início, a contagem numa etiqueta neutra, com a espera do mesmo tamanho, e a seta.
- [faq.css](../../services/frontend/src/styles/home/about/faq.css) — Reserva a coluna dos ícones das perguntas e a alinha aos emblemas das seções de estudo na página pública.
- [items.css](../../services/frontend/src/styles/home/about/items.css) — Separa as perguntas frequentes por fios, em linhas de 60 px com ícone discreto, que passa a `--text-soft` ao abrir, fundo `--overlay` no ponteiro e enquanto a pergunta está aberta, seta giratória e resposta recuada sob o texto da pergunta, com cada link da resposta numa linha só.

### [home/bands/](../../services/frontend/src/styles/home/bands/)

- [index.ts](../../services/frontend/src/styles/home/bands/index.ts) — Carrega os cartões dos caminhos.
- [paths.css](../../services/frontend/src/styles/home/bands/paths.css) — Organiza os caminhos de estudo em uma lista com ícones no tom de cada área. Alinha os nomes e as descrições em duas colunas separadas por espaço no computador e coloca a descrição sob o nome no celular. Anima a entrada do ponteiro e do foco.
- [catalog.css](../../services/frontend/src/styles/home/bands/catalog.css) — Alinha os títulos públicos de **Seções de estudo** e **Sobre o Atlas** acima das respectivas listas de largura inteira. As listas herdam a cor da borda da seção para o destaque de chegada.

### [home/landing/](../../services/frontend/src/styles/home/landing/)

- [index.ts](../../services/frontend/src/styles/home/landing/index.ts) — Carrega o painel de estudo, a apresentação, os livros e as animações de entrada.
- [dash.css](../../services/frontend/src/styles/home/landing/dash.css) — Empilha o título do painel e a região de **Continuar estudando** e **Para hoje** no ritmo `--gap-page` e, com movimento reduzido ou animações pausadas, deixa invisíveis no lugar as seções abaixo enquanto a região espera o caderno na primeira visita.
- [welcome.css](../../services/frontend/src/styles/home/landing/welcome.css) — Organiza a abertura em uma caixa da largura das demais seções. O recuo do texto acompanha a largura da caixa e, até 860 px, as ações e o título ficam centralizados.
- [stage.css](../../services/frontend/src/styles/home/landing/stage.css) — Separa a ilustração com fundo azul-acinzentado e um fio vertical que passa a horizontal em telas estreitas. Reserva o mesmo espaço para os livros em 3D e o desenho estático mostrado sem WebGL.
- [motion.css](../../services/frontend/src/styles/home/landing/motion.css) — Anima a chegada dos textos e dos livros em sequência dentro de `--duration-page`. Ao seguir um atalho, realça brevemente a cor do título e da borda da lista, mantendo o fundo do cabeçalho intacto.

## [notebook/](../../services/frontend/src/styles/notebook/)

- [index.ts](../../services/frontend/src/styles/notebook/index.ts) — Reúne as folhas do caderno, da conta, dos filtros, dos registros, das marcas, das revisões, da biblioteca offline e do leitor independente, com a base e a moldura antes das telas.

### [notebook/account/](../../services/frontend/src/styles/notebook/account/)

- [index.ts](../../services/frontend/src/styles/notebook/account/index.ts) — Carrega o estado da sincronização.
- [status.css](../../services/frontend/src/styles/notebook/account/status.css) — Desenha o aviso da sincronização que pede atenção e o estado com ícone na página Sincronização.

### [notebook/base/](../../services/frontend/src/styles/notebook/base/)

- [index.ts](../../services/frontend/src/styles/notebook/base/index.ts) — Carrega a tipografia comum, os painéis expansíveis e a confirmação do caderno; os estados vazios usam o `.empty` compartilhado.
- [dialog.css](../../services/frontend/src/styles/notebook/base/dialog.css) — Ajusta a largura, o título e o texto da confirmação, que entra e sai pela animação compartilhada do diálogo.
- [fold.css](../../services/frontend/src/styles/notebook/base/fold.css) — Anima a abertura e o fechamento de painéis por linhas de grade e veste os capítulos expansíveis do leitor sem rede.
- [type.css](../../services/frontend/src/styles/notebook/base/type.css) — Define campos, ícones de tipo monocromáticos, índices e os grupos numerados em quadros neutros das listas do caderno.

### [notebook/calendar/](../../services/frontend/src/styles/notebook/calendar/)

- [index.ts](../../services/frontend/src/styles/notebook/calendar/index.ts) — Carrega Para hoje, os grupos de habilidade e as etapas da revisão espaçada.
- [plans.css](../../services/frontend/src/styles/notebook/calendar/plans.css) — Separa os grupos de habilidade do calendário e estica as ações do rodapé no celular.
- [session.css](../../services/frontend/src/styles/notebook/calendar/session.css) — Organiza as questões que vencem hoje com entrada escalonada.
- [steps.css](../../services/frontend/src/styles/notebook/calendar/steps.css) — Liga as etapas por um fio neutro de linha do tempo e distingue as concluídas, com a marca cinza sobre `--choice`, disponíveis e futuras com transições de cor.

### [notebook/exercise/](../../services/frontend/src/styles/notebook/exercise/)

- [index.ts](../../services/frontend/src/styles/notebook/exercise/index.ts) — Carrega o material de apoio, as alternativas e a correção das questões do leitor sem rede.
- [answer.css](../../services/frontend/src/styles/notebook/exercise/answer.css) — Dá ao painel da questão a barra de título, organiza a resposta, o aviso de resultado, as cores de acerto e erro e a nota para o visitante.
- [passage.css](../../services/frontend/src/styles/notebook/exercise/passage.css) — Formata o corpo, as citações, a atribuição e a troca animada entre Ler texto e Recolher texto.
- [support.css](../../services/frontend/src/styles/notebook/exercise/support.css) — Emoldura o material de apoio e a resolução expansíveis, com cabeçalho destacado e rotação do indicador.

### [notebook/filters/](../../services/frontend/src/styles/notebook/filters/)

- [index.ts](../../services/frontend/src/styles/notebook/filters/index.ts) — Carrega a faixa de filtros dos registros.
- [bar.css](../../services/frontend/src/styles/notebook/filters/bar.css) — Achata o `FilterBar` compartilhado numa faixa rebaixada dentro da caixa dos registros e centraliza a mensagem sem resultados.

### [notebook/layout/](../../services/frontend/src/styles/notebook/layout/)

- [index.ts](../../services/frontend/src/styles/notebook/layout/index.ts) — Carrega a moldura e as caixas.
- [box.css](../../services/frontend/src/styles/notebook/layout/box.css) — Recorta as caixas do caderno, separa as linhas por 1 px e define as notas e os avisos.
- [frame.css](../../services/frontend/src/styles/notebook/layout/frame.css) — Afasta o aviso da sincronização das caixas, deixa o espaço entre as seções de configuração só com o fio compartilhado e estende a ação principal no celular.

### [notebook/marks/](../../services/frontend/src/styles/notebook/marks/)

- [index.ts](../../services/frontend/src/styles/notebook/marks/index.ts) — Carrega o marca-texto.
- [highlight.css](../../services/frontend/src/styles/notebook/marks/highlight.css) — Pinta em marca-texto os trechos encontrados e faz piscar a linha alterada em outro aparelho.

### [notebook/offline/](../../services/frontend/src/styles/notebook/offline/)

- [index.ts](../../services/frontend/src/styles/notebook/offline/index.ts) — Carrega a biblioteca do aparelho, o formulário de download e as etapas do conjunto.
- [library.css](../../services/frontend/src/styles/notebook/offline/library.css) — Lista os conjuntos salvos com o ícone num quadro neutro, Abrir sem rede e Remover separados e empilha as ações quando a caixa estreita.
- [picker.css](../../services/frontend/src/styles/notebook/offline/picker.css) — Põe as etapas no topo, a aula e a ação ao lado dos dados do conjunto e empilha tudo em caixas estreitas.
- [stepper.css](../../services/frontend/src/styles/notebook/offline/stepper.css) — Mostra as três etapas do download lado a lado, destaca a atual em cinza suave e marca as concluídas com a marca cinza, que entra com escala.

### [notebook/overview/](../../services/frontend/src/styles/notebook/overview/)

- [index.ts](../../services/frontend/src/styles/notebook/overview/index.ts) — Carrega a escrita da anotação e o estado inicial do caderno.
- [compose.css](../../services/frontend/src/styles/notebook/overview/compose.css) — Gira o sinal de mais de **Nova anotação** ao abrir a faixa de escrita e organiza os controles acima dos registros.
- [start.css](../../services/frontend/src/styles/notebook/overview/start.css) — Deixa o estado vazio Nenhum registro no caderno com a altura do próprio conteúdo, esconde-o enquanto os registros abrem, com as linhas de espera compartilhadas por cima, divididas por igual na mesma altura, e o revela com esmaecimento.

### [notebook/reader/](../../services/frontend/src/styles/notebook/reader/)

- [index.ts](../../services/frontend/src/styles/notebook/reader/index.ts) — Carrega a barra, a coluna de leitura, o conteúdo e os exemplos resolvidos do leitor independente.
- [bar.css](../../services/frontend/src/styles/notebook/reader/bar.css) — Fixa a barra do leitor sem rede com marca, indicador do modo e retorno às aulas baixadas.
- [content.css](../../services/frontend/src/styles/notebook/reader/content.css) — Emoldura os capítulos com a barra de título e formata passagens, conceitos da unidade, figuras `.visual` e figuras SVG adaptadas ao tema escuro no leitor sem rede.
- [examples.css](../../services/frontend/src/styles/notebook/reader/examples.css) — Aplica às janelas de exemplos do leitor sem rede o tamanho de leitura e a barra expansível da resolução que o leitor online reserva à sua página.
- [page.css](../../services/frontend/src/styles/notebook/reader/page.css) — Centraliza a coluna de leitura na mesma medida da barra, com o conteúdo alinhado à marca, espaça capítulos e questões, define o aviso de indisponibilidade sem recuo próprio e, nas aulas baixadas, as linhas navegáveis com o título e o tamanho dentro da caixa **Neste aparelho**, e deixa a ação do estado vazio quebrar a linha em vez de passar da caixa no celular.

### [notebook/records/](../../services/frontend/src/styles/notebook/records/)

- [index.ts](../../services/frontend/src/styles/notebook/records/index.ts) — Carrega o link das linhas, a lista de registros, as ferramentas de cada linha e as transições de entrada e saída.
- [link.css](../../services/frontend/src/styles/notebook/records/link.css) — Estende o link de cada linha à linha inteira, usa o fundo de passagem do ponteiro, empurra a seta e mostra o foco na linha, mantendo os botões acima do link.
- [list.css](../../services/frontend/src/styles/notebook/records/list.css) — Distribui o ícone num quadro neutro, o tipo, a data, os estados com ícone cinza, o título e o texto de cada registro em três linhas no máximo.
- [motion.css](../../services/frontend/src/styles/notebook/records/motion.css) — Faz o registro novo ou o que volta depois de limpar um filtro desdobrar por linhas de grade e esmaecer, inclusive nas linhas com link, e o removido recolher antes de sair da lista.
- [tools.css](../../services/frontend/src/styles/notebook/records/tools.css) — Separa Remover por um fio da altura da linha, centraliza a ação na linha, na mesma altura da seta de abrir, e, em caixas estreitas, põe Abrir e Remover em lados opostos.

### [notebook/review/](../../services/frontend/src/styles/notebook/review/)

- [index.ts](../../services/frontend/src/styles/notebook/review/index.ts) — Carrega o filtro por causa, as questões classificadas e a edição da classificação.
- [classify.css](../../services/frontend/src/styles/notebook/review/classify.css) — Alinha o motivo e as ações da classificação numa faixa rebaixada abaixo das ações da questão.
- [errors.css](../../services/frontend/src/styles/notebook/review/errors.css) — Organiza cada questão classificada com as linhas de metadados, o título, os valores de **Sua resposta** e **Motivo** em `--text` com o × em tom discreto, Praticar de novo e o botão de edição aberto.
- [stats.css](../../services/frontend/src/styles/notebook/review/stats.css) — Põe numa faixa rebaixada as causas como etiquetas de seleção compartilhadas com contagem, na altura dos controles, e a escolhida em cinza suave.

## [practice/](../../services/frontend/src/styles/practice/)

- [index.ts](../../services/frontend/src/styles/practice/index.ts) — Carrega a entrada ordenada dos estilos de prática e, depois dela, a oficina de redação, as páginas de proposta, rascunho e modelo e o repertório, que ficam com a palavra final sobre as próprias telas.

### [practice/base/](../../services/frontend/src/styles/practice/base/)

- [index.ts](../../services/frontend/src/styles/practice/base/index.ts) — Agrupa a moldura das páginas de prática, a grade das páginas de detalhe, a leitura dos blocos de conteúdo e os contornos de cores forçadas.
- [access.css](../../services/frontend/src/styles/practice/base/access.css) — Mantém perceptíveis em cores forçadas a seleção, o foco das alternativas e dos controles, a passagem do ponteiro nas linhas, a correção, as bolhas e marcas de caneta e as bordas dos painéis abertos.
- [frame.css](../../services/frontend/src/styles/practice/base/frame.css) — Ajusta a quebra de palavras das telas de prática, os rótulos, a rolagem e o foco dos resultados, marca a linha de destino ao voltar à lista com fundo e borda de 1 px no tom de destaque, mostra só a visitantes ou só a estudantes os convites e as ações do caderno e desenha o aviso discreto para entrar.
- [kit.css](../../services/frontend/src/styles/practice/base/kit.css) — Define as ações em linha e a grade das páginas de detalhe, com a coluna principal ao lado da coluna lateral e as duas empilhadas em telas estreitas, separadas por `--gap-page`.
- [reading.css](../../services/frontend/src/styles/practice/base/reading.css) — Define o componente de leitura compartilhado com a oficina, com espaçamento, citações em caixa com borda de 1 px, legendas e subitens, e as figuras com borda nas páginas de prática.

### [practice/catalog/](../../services/frontend/src/styles/practice/catalog/)

- [index.ts](../../services/frontend/src/styles/practice/catalog/index.ts) — Agrupa as linhas dos catálogos, a ação de cada linha, os estados vazio e de carregamento e a paginação.
- [action.css](../../services/frontend/src/styles/practice/catalog/action.css) — Apresenta números e ícones no tom da área e mantém a ação em azul. No celular, o verbo fica disponível para o leitor de tela.
- [lists.css](../../services/frontend/src/styles/practice/catalog/lists.css) — Organiza as linhas dos catálogos de provas, questões e propostas com altura mínima de 72 px, espaço entre título e metadados e realce ao passar o ponteiro.
- [pager.css](../../services/frontend/src/styles/practice/catalog/pager.css) — Fecha o painel com o intervalo exibido e as teclas de página, a página atual no tom suave `--choice`, o recuo `--pad-box` e a centralização no celular.
- [states.css](../../services/frontend/src/styles/practice/catalog/states.css) — Esmaece as linhas durante o carregamento e escalona a entrada inicial com múltiplos de `--stagger`; o estado vazio das coleções usa o `.empty` compartilhado.

### [practice/coaching/](../../services/frontend/src/styles/practice/coaching/)

- [index.ts](../../services/frontend/src/styles/practice/coaching/index.ts) — Agrupa as pistas progressivas, a classificação de erros e a resolução comentada da questão.
- [explanation.css](../../services/frontend/src/styles/practice/coaching/explanation.css) — Organiza o gabarito, os passos, as partes e a justificativa da resolução comentada. As parcelas de uma soma ficam em segundo plano em relação ao resultado.
- [hints.css](../../services/frontend/src/styles/practice/coaching/hints.css) — Numera as pistas, destaca a última revelada e anima a altura e o espaçamento de cada pista em conjunto com o fechamento do rodapé na última.
- [reason.css](../../services/frontend/src/styles/practice/coaching/reason.css) — Apresenta **Por que você errou?** dentro da folha, com as opções em fichas no tom suave de escolha, foco visível e **Salvar motivo** na mesma linha.
- [solution.css](../../services/frontend/src/styles/practice/coaching/solution.css) — Transforma o cabeçalho `.sheet-head` da resolução em controle expansível, com o rótulo trocado por `.swap`, a seta que gira e o fio inferior só com o painel aberto, conservado pelo painel comum enquanto ele recolhe.

### [practice/controls/](../../services/frontend/src/styles/practice/controls/)

- [index.ts](../../services/frontend/src/styles/practice/controls/index.ts) — Inclui os ajustes da prática à barra de filtros compartilhada.
- [filters.css](../../services/frontend/src/styles/practice/controls/filters.css) — Separa por `--gap-box` as abas, a barra de filtros e os resultados.

### [practice/document/](../../services/frontend/src/styles/practice/document/)

- [index.ts](../../services/frontend/src/styles/practice/document/index.ts) — Carrega o material de apoio da questão e a fonte da resolução.
- [context.css](../../services/frontend/src/styles/practice/document/context.css) — Desenha o material de apoio da questão como documento expansível dentro da folha, com barra de título e citações em caixa com borda de 1 px.
- [source.css](../../services/frontend/src/styles/practice/document/source.css) — Formata os créditos no rodapé dos documentos de apoio, com o link curto **Ver fonte**, e o atalho para a fonte da resolução, com ícone e legenda.

### [practice/entry/](../../services/frontend/src/styles/practice/entry/)

- [index.ts](../../services/frontend/src/styles/practice/entry/index.ts) — Importa a folha que ordena a aplicação dos estilos de prática.
- [style.css](../../services/frontend/src/styles/practice/entry/style.css) — Define a ordem dos estilos de moldura, painéis e coluna lateral, controles, catálogos, questão, resposta, orientação, simulado e resultado e aplica por último os contornos de cores forçadas.

### [practice/essay/](../../services/frontend/src/styles/practice/essay/)

- [index.ts](../../services/frontend/src/styles/practice/essay/index.ts) — Reúne as folhas de documento, as páginas de proposta e rascunho e o modelo comentado da oficina, carregados depois das folhas da oficina.
- [draft.css](../../services/frontend/src/styles/practice/essay/draft.css) — Mantém o rascunho ao lado da proposta, ajusta o recuo da pauta e fixa o rodapé de gravação no celular. Indica o estado da gravação e o número de palavras no cabeçalho.
- [model.css](../../services/frontend/src/styles/practice/essay/model.css) — Dá ao corpo do texto do modelo o recuo e a medida das caixas de leitura, sob o cabeçalho **Texto do modelo**, e numera em tom neutro os comentários expansíveis da coluna lateral, cujo cabeçalho usa `.sheet-head`.
- [prompt.css](../../services/frontend/src/styles/practice/essay/prompt.css) — Formata o tema numa caixa neutra com borda de 1 px, a fonte original como dado rotulado e a lista de orientações da proposta com letras em `--text-soft`.
- [sheet.css](../../services/frontend/src/styles/practice/essay/sheet.css) — Desenha as folhas da proposta como documentos com cabeçalho `.sheet-head`, corpo de leitura com recuo `--pad-box` e crédito no rodapé.

### [practice/layout/](../../services/frontend/src/styles/practice/layout/)

- [index.ts](../../services/frontend/src/styles/practice/layout/index.ts) — Agrupa os painéis com barra de título, a coluna lateral e as linhas de dados das páginas de prática.
- [panel.css](../../services/frontend/src/styles/practice/layout/panel.css) — Desenha o painel de lista com borda e sombra de repouso, cujo cabeçalho usa `.sheet-head`, o rodapé com recuo `--pad-box` e o bloco **Próximo passo**, cuja volta discreta recua o próprio respiro para alinhar o ícone ao título da caixa.
- [compact.css](../../services/frontend/src/styles/practice/layout/compact.css) — Agrupa ícone, título e orientação em **Próximo passo** na questão única, no modelo e no repertório. A largura do painel determina se as ações ficam ao lado do texto, abaixo dele ou empilhadas.
- [rail.css](../../services/frontend/src/styles/practice/layout/rail.css) — Fixa a coluna lateral durante a rolagem, separa seus blocos por `--gap-box`, desenha os blocos com cabeçalho `.sheet-head` e atalhos com recuo `--pad-box` e passagem em `--overlay` e a coloca abaixo da coluna principal em telas estreitas.

### [practice/outcome/](../../services/frontend/src/styles/practice/outcome/)

- [index.ts](../../services/frontend/src/styles/practice/outcome/index.ts) — Agrupa os totais, as linhas da correção por questão e as respostas de cada linha do resultado do simulado.
- [answers.css](../../services/frontend/src/styles/practice/outcome/answers.css) — Mostra a resposta e o gabarito de cada questão como bolhas, em vermelho quando errada, em verde no gabarito e tracejada quando em branco, ao lado do tempo.
- [correction.css](../../services/frontend/src/styles/practice/outcome/correction.css) — Organiza a página de resultados, o filtro e a correção por questão com a numeração, o título e a situação de cada resposta.
- [metrics.css](../../services/frontend/src/styles/practice/outcome/metrics.css) — Destaca a porcentagem de acertos em papel quadriculado e diferencia os quatro totais por nome e ícone. No celular dispõe os totais em duas colunas.

### [practice/question/](../../services/frontend/src/styles/practice/question/)

- [index.ts](../../services/frontend/src/styles/practice/question/index.ts) — Agrupa a dificuldade, a folha da questão, os blocos da coluna lateral e as alternativas.
- [identity.css](../../services/frontend/src/styles/practice/question/identity.css) — Desenha o cabeçalho de caderno de prova da questão, com o rótulo compartilhado `.question-sheet-number`, a prova por banca e ano e os demais dados na linha `.meta`, separados por pontos médios.
- [reader.css](../../services/frontend/src/styles/practice/question/reader.css) — Desenha a folha da questão como uma única caixa com recuo `--pad-box`, com o enunciado no mesmo recuo do cabeçalho, filetes entre cabeçalho, apoio, enunciado, alternativas e rodapé, e alinha a resposta discursiva.
- [sidebar.css](../../services/frontend/src/styles/practice/question/sidebar.css) — Dimensiona as anotações e os avisos da coluna lateral e desenha as anotações dobradas no lugar no celular, com o cabeçalho `.sheet-head` como controle.

### [practice/repertoire/](../../services/frontend/src/styles/practice/repertoire/)

- [index.ts](../../services/frontend/src/styles/practice/repertoire/index.ts) — Agrupa a linha expansível do repertório e a ficha com a ideia, os usos, o alcance e a fonte.
- [summary.css](../../services/frontend/src/styles/practice/repertoire/summary.css) — Alinha o título do repertório à seta de abrir, sem moldura, na mesma linha da coleção, com a passagem do ponteiro e o estado aberto.
- [idea.css](../../services/frontend/src/styles/practice/repertoire/idea.css) — Alinha a ideia central ao título da ficha e aproxima a ação **Abrir repertório**. Reserva uma linha para a fonte quando disponível e amplia os botões em telas estreitas.
- [uses.css](../../services/frontend/src/styles/practice/repertoire/uses.css) — Organiza os usos na dissertação e o alcance da referência na coleção e nos painéis da página própria.

### [practice/response/](../../services/frontend/src/styles/practice/response/)

- [index.ts](../../services/frontend/src/styles/practice/response/index.ts) — Carrega as ações de resposta, as cores da correção, o aviso de resultado e a somatória.
- [actions.css](../../services/frontend/src/styles/practice/response/actions.css) — Agrupa a dica da resposta, a ação de registrar e o link de entrada. Nas telas estreitas, reserva uma linha para a dica e mantém as ações juntas.
- [controls.css](../../services/frontend/src/styles/practice/response/controls.css) — Fixa o rodapé da folha à base da tela enquanto a questão estiver visível. Destaca **Revisar depois** com a seleção em cinza suave e o visto após o clique. Expande o resultado da correção.
- [feedback.css](../../services/frontend/src/styles/practice/response/feedback.css) — Aplica os tons de correção à marca de caneta e à mensagem da folha. Quando há gabarito numérico, alinha o resultado à direita ou abaixo da mensagem no celular.
- [sum.css](../../services/frontend/src/styles/practice/response/sum.css) — Mostra a soma da seleção das proposições de somatória numa faixa rebaixada da folha.

### [practice/setup/](../../services/frontend/src/styles/practice/setup/)

- [index.ts](../../services/frontend/src/styles/practice/setup/index.ts) — Reúne os estilos do formulário de simulado, dos ajustes numéricos e do interruptor de tempo.
- [pace.css](../../services/frontend/src/styles/practice/setup/pace.css) — Alinha o tempo por questão ao botão de início. Na confirmação, separa os totais de respostas e de questões em branco.
- [form.css](../../services/frontend/src/styles/practice/setup/form.css) — Apresenta banca e disciplina lado a lado e os demais ajustes em linhas de um painel com recuo `--pad-box`, com o início numa faixa rebaixada e as regras na coluna lateral.
- [timer.css](../../services/frontend/src/styles/practice/setup/timer.css) — Alinha o interruptor de tempo livre na linha do painel e mantém o controle nativo em cores forçadas.
- [quantity.css](../../services/frontend/src/styles/practice/setup/quantity.css) — Desenha os ajustes de questões e minutos como campo com redução e aumento, com botões de 44 px de largura no toque, e os atalhos como controle segmentado da mesma altura do campo, inclusive no toque, com a dica, a mensagem do limite ou o erro logo abaixo, numa área sem intervalo quando vazia, e a borda vermelha no campo recusado.

### [practice/simulation/](../../services/frontend/src/styles/practice/simulation/)

- [index.ts](../../services/frontend/src/styles/practice/simulation/index.ts) — Agrupa a sessão do simulado, a barra do modo de prova, o cartão-resposta e o carregamento.
- [bar.css](../../services/frontend/src/styles/practice/simulation/bar.css) — Desenha a barra fixa do modo de prova com título, posição, progresso, relógio e **Entregar simulado**, que vira faixa de ponta a ponta com progresso fino no celular.
- [loading.css](../../services/frontend/src/styles/practice/simulation/loading.css) — Mostra blocos de carregamento discretos enquanto o caderno e a questão são preparados.
- [navigation.css](../../services/frontend/src/styles/practice/simulation/navigation.css) — Desenha o cartão-resposta com cabeçalho `.sheet-head`, bolhas por questão, a atual no tom suave de seleção e traço nas em branco, na coluna lateral do computador e como folha inferior no celular, com **Fechar cartão-resposta** de 44 px. O fundo do cartão-resposta no celular desfoca com `--scrim-blur`.
- [session.css](../../services/frontend/src/styles/practice/simulation/session.css) — Organiza a prova, a paginação da folha, os rótulos curtos dos celulares menores, a confirmação da entrega e o aviso de caderno incompleto e anima a troca de etapas.

### [practice/writing/](../../services/frontend/src/styles/practice/writing/)

- [index.ts](../../services/frontend/src/styles/practice/writing/index.ts) — Reúne a página da oficina, as abas das coleções e a mesa de escrita, carregadas depois da entrada de prática.
- [desk.css](../../services/frontend/src/styles/practice/writing/desk.css) — Divide a mesa de escrita em duas colunas iguais no computador e, no celular, mostra o seletor **Proposta | Rascunho** fixo e só a vista escolhida.
- [page.css](../../services/frontend/src/styles/practice/writing/page.css) — Define a cor e a leitura dos textos da oficina.
- [copy.css](../../services/frontend/src/styles/practice/writing/copy.css) — Desenha a cópia de rascunho aberta acima do campo numa caixa rebaixada, com o título, a data, o texto rolável em tom suave e as ações **Restaurar este texto** e **Fechar cópia**, o aviso de cópia ausente e o aviso de conflito, que dividem a mesma vaga dentro da dobra compartilhada e entram com esmaecimento ao trocar de lugar.
- [tabs.css](../../services/frontend/src/styles/practice/writing/tabs.css) — Ajusta a faixa `.tabs` da oficina com `--tab-radius`, divide a largura no celular e, até 480 px, esconde ícone e contagem e deixa o rótulo quebrar para nunca cortar.

## [search/](../../services/frontend/src/styles/search/)

- [index.ts](../../services/frontend/src/styles/search/index.ts) — Carrega o menu de sugestões do cabeçalho e, depois dele, a página de busca.

### [search/menu/](../../services/frontend/src/styles/search/menu/)

- [index.ts](../../services/frontend/src/styles/search/menu/index.ts) — Agrupa a janela das sugestões, as linhas das opções, o texto de cada opção e o acesso a todos os resultados.
- [panel.css](../../services/frontend/src/styles/search/menu/panel.css) — Abre as sugestões numa janela flutuante revelada de cima para baixo, com o rótulo de situação, e esmaece a lista enquanto a próxima consulta chega depois de `--delay-busy`, também com movimento reduzido, quando o esmaecimento é imediato; as opções antigas, com `aria-disabled`, perdem o cursor de link.
- [rows.css](../../services/frontend/src/styles/search/menu/rows.css) — Alinha as opções e o link de todos os resultados e destaca a opção ativa e sua seta com as cores de seleção.
- [match.css](../../services/frontend/src/styles/search/menu/match.css) — Mostra o ícone num ladrilho neutro, o título em até duas linhas e o tipo e o contexto separados pelos pontos da linha `.meta`.
- [footer.css](../../services/frontend/src/styles/search/menu/footer.css) — Separa por um fio o link **Ver todos os resultados** e faz as opções e esse link entrarem com esmaecimento e uma leve queda.

### [search/page/](../../services/frontend/src/styles/search/page/)

- [index.ts](../../services/frontend/src/styles/search/page/index.ts) — Agrupa a página de busca, as linhas de resultado e as caixas de grupo.
- [page.css](../../services/frontend/src/styles/search/page/page.css) — Separa a barra de filtros dos resultados e apresenta a situação da consulta como texto simples, sem marcador de cor.
- [results.css](../../services/frontend/src/styles/search/page/results.css) — Desenha cada resultado com ícone na cor da seção, título em até duas linhas, uma linha de contexto e a seta de navegação.
- [groups.css](../../services/frontend/src/styles/search/page/groups.css) — Espaça as caixas de resultados e atalhos, recorta os cantos de cada caixa e mantém numa linha a contagem do cabeçalho.

## [exercises/](../../services/frontend/src/styles/exercises/)

- [index.ts](../../services/frontend/src/styles/exercises/index.ts) — Reúne a verificação da aula e os exercícios do leitor. A folha `study` carrega a verificação antes dos laboratórios e os exercícios por último.

### [exercises/verification/](../../services/frontend/src/styles/exercises/verification/)

- [assessment.css](../../services/frontend/src/styles/exercises/verification/assessment.css) — Alinha a ação inicial à esquerda sob as regras e a estende à largura do painel em espaços estreitos. Organiza o contador e a barra de progresso do cabeçalho, as folhas, que entram em sequência, e a barra de ações flutuante que acompanha a rolagem até a correção.
- [check.css](../../services/frontend/src/styles/exercises/verification/check.css) — Distribui o total, o mínimo de acertos e o acesso à Aula rápida em três colunas. Em espaços estreitos o acesso ocupa a segunda linha. Separa a pergunta rápida do texto com o título **Confira o que você leu**. Anima a entrada da correção e da ação **Responder de novo**.
- [index.ts](../../services/frontend/src/styles/exercises/verification/index.ts) — Carrega a verificação da aula, a pergunta rápida, o resumo da correção e os marcos da Aula rápida.
- [quick.css](../../services/frontend/src/styles/exercises/verification/quick.css) — Distingue na Aula rápida as etapas pendentes pelo número e as concluídas por uma marca de confirmação verde. Acomoda a ação em outra linha nos painéis estreitos.
- [result.css](../../services/frontend/src/styles/exercises/verification/result.css) — Destaca a nota, o veredito e o próximo passo sobre papel quadriculado e abre espaço para o resumo enquanto as questões se expandem.

### [exercises/actions/](../../services/frontend/src/styles/exercises/actions/)

- [index.ts](../../services/frontend/src/styles/exercises/actions/index.ts) — Carrega a janela de exercício, as anotações, o retorno da resolução e a questão de aplicação.
- [feedback.css](../../services/frontend/src/styles/exercises/actions/feedback.css) — Numera os passos das resoluções de exemplos e práticas, preserva as listas internas, destaca o bloco de resposta e organiza as afirmações em algarismos romanos.
- [notes.css](../../services/frontend/src/styles/exercises/actions/notes.css) — Mantém a pauta das anotações e deixa o campo de resposta crescer com o texto. O controle da resolução e o botão de salvar dividem a linha quando há espaço.
- [application.css](../../services/frontend/src/styles/exercises/actions/application.css) — Ajusta o enunciado da questão de prova vinculada dentro da caixa **Aplique na prova**.
- [task.css](../../services/frontend/src/styles/exercises/actions/task.css) — Alinha o número ao título da prática e organiza o enunciado, a pergunta, a revisão e a explicação em destaque abaixo das ações.

## [labs/](../../services/frontend/src/styles/labs/)

- [index.ts](../../services/frontend/src/styles/labs/index.ts) — Entra na folha `study` entre a verificação e os exemplos e carrega as janelas dos laboratórios, suas medidas, o laboratório guiado e as etapas de cada escolha.
- [lab.css](../../services/frontend/src/styles/labs/lab.css) — Estiliza o laboratório do estudo guiado e as escolhas com a seleção em cinza suave compartilhadas com o polinômio.
- [measures.css](../../services/frontend/src/styles/labs/measures.css) — Desenha o circuito sobre papel e organiza o campo de raciocínio, os controles deslizantes, a tabela de medidas com rolagem horizontal e as mensagens dos laboratórios.
- [pilots.css](../../services/frontend/src/styles/labs/pilots.css) — Compõe as caixas dos laboratórios de circuito e de juros com corpo focável em uma coluna, títulos e opções de escolha com a seleção em cinza suave e a troca de fundo, borda e cor com transição.
- [steps.css](../../services/frontend/src/styles/labs/steps.css) — Anima a troca de etapa do laboratório guiado e do polinômio e organiza os termos e a interpretação de cada etapa, empilhados até 720 px.

## [lesson/](../../services/frontend/src/styles/lesson/)

- [index.ts](../../services/frontend/src/styles/lesson/index.ts) — Reúne os textos, os complementos e os exemplos da aula. A folha `study` carrega os textos e os complementos antes da verificação e os exemplos depois dos laboratórios, para manter a ordem da cascata.

### [lesson/content/](../../services/frontend/src/styles/lesson/content/)

- [index.ts](../../services/frontend/src/styles/lesson/content/index.ts) — Carrega a tipografia de leitura, os títulos das seções, os lembretes e as tabelas comparativas.
- [comparison.css](../../services/frontend/src/styles/lesson/content/comparison.css) — Estiliza as tabelas comparativas que ocupam toda a coluna de leitura, com legenda, cabeçalhos sobre um fio e células. A legenda não leva margem própria e a tabela que abre uma seção fica colada ao título dela, no espaço da grade interna.
- [material.css](../../services/frontend/src/styles/lesson/content/material.css) — Estiliza lembretes e retomadas da aula como caixas rebaixadas de borda fina, com título e ícone monocromático e sem faixa colorida. O recuo interno fica na caixa, para que as listas mantenham o próprio recuo e os marcadores dentro da borda, e os blocos do texto seguem um espaçamento único.
- [paper.css](../../services/frontend/src/styles/lesson/content/paper.css) — Define os três tamanhos de texto, libera a medida de leitura para o texto ocupar toda a caixa, o ritmo entre parágrafos, os links do conteúdo e as fórmulas, com o grupo que prende parênteses, aspas e pontuação à fórmula numa linha só.
- [prose.css](../../services/frontend/src/styles/lesson/content/prose.css) — Ritma as seções dentro da caixa de leitura com um espaço acima de cada uma, cola ao título a seção que só traz um subtítulo ou ficou vazia, amplia o título numerado da seção, e formata os subtítulos, o parágrafo de abertura e o prefácio.

### [lesson/materials/](../../services/frontend/src/styles/lesson/materials/)

- [index.ts](../../services/frontend/src/styles/lesson/materials/index.ts) — Carrega a janela de fórmulas, os conceitos da unidade, as figuras da teoria e a seção de método.
- [figures.css](../../services/frontend/src/styles/lesson/materials/figures.css) — Desenha as barras de frações e o polinômio em molduras e as versões para impressão.
- [formulas.css](../../services/frontend/src/styles/lesson/materials/formulas.css) — Aplica a tipografia de leitura às caixas de fórmulas e conceitos e organiza o rótulo das equações e o poço que as apresenta.
- [method.css](../../services/frontend/src/styles/lesson/materials/method.css) — Numera as etapas do método em círculos dentro da caixa e põe as notas numa caixa rebaixada com o ícone de aviso.
- [terms.css](../../services/frontend/src/styles/lesson/materials/terms.css) — Lista os termos da unidade em duas colunas e separa as seções da matéria em detalhe.

### [lesson/examples/](../../services/frontend/src/styles/lesson/examples/)

- [index.ts](../../services/frontend/src/styles/lesson/examples/index.ts) — Reúne o corpo dos exemplos, a linha de origem, a revelação da solução e os exemplos autorais.
- [card.css](../../services/frontend/src/styles/lesson/examples/card.css) — Separa apoio, **Enunciado** e **Ponto de partida**. A nota de leitura mantém a dica ao lado do título quando há espaço e abaixo dele nos painéis estreitos.
- [citation.css](../../services/frontend/src/styles/lesson/examples/citation.css) — Alinha a origem ao título, destaca **Exemplo** com marca-texto e diferencia o texto de apoio da pergunta. Mantém as âncoras na linha do exemplo.
- [solution.css](../../services/frontend/src/styles/lesson/examples/solution.css) — Realça o controle de abertura da resolução, gira a seta e preserva a largura na troca de rótulo. Separa os passos numerados e adapta a resposta ao painel.
- [worked.css](../../services/frontend/src/styles/lesson/examples/worked.css) — Formata os exemplos autorais, a definição em duas colunas entre fios, empilhada em colunas estreitas, e as cenas dos exemplos guiados em caixas rebaixadas.

## [study/](../../services/frontend/src/styles/study/)

- [index.ts](../../services/frontend/src/styles/study/index.ts) — Carrega, nesta ordem, a base das páginas de estudo, a biblioteca com as linhas de catálogo, as prateleiras de cursos, o curso, as unidades e os treinos e, de outras pastas, o leitor (`reader/`), os textos e os complementos da aula (`lesson/`), a verificação (`exercises/`), os laboratórios (`labs/`), os exemplos (`lesson/`) e os exercícios (`exercises/`), compilados juntos numa só folha.

### [study/base/](../../services/frontend/src/styles/study/base/)

- [index.ts](../../services/frontend/src/styles/study/base/index.ts) — Carrega o ritmo das páginas de estudo, os painéis, as linhas de lista e as marcas compartilhadas.
- [marks.css](../../services/frontend/src/styles/study/base/marks.css) — Define o marcador das linhas, o ponto de estado, o título e o detalhe da linha, o rótulo em caixa normal, a marca **Concluída** com o círculo cinza preenchido em `--choice`, que entra com escala, a ficha neutra com o número da etapa, que clareia quando a etapa abre, e a seta giratória.
- [panel.css](../../services/frontend/src/styles/study/base/panel.css) — Recorta o fim das caixas de lista, alinha os símbolos aos títulos e organiza o convite para entrar depois das atividades. Também desenha a moldura neutra dos ícones pequenos.
- [rows.css](../../services/frontend/src/styles/study/base/rows.css) — Dispõe as linhas de item e de rodapé com a coluna de número estreita e o número alinhado ao título, deixa a aula numa só linha com o título cortado por reticências e o tempo e a marca no fim, separa as linhas com fios de 1 px, realça a linha sob o ponteiro com a sobreposição e a seta que avança, colore o tempo com relógio e a etiqueta de curso e, no celular, deixa só o círculo da marca Concluída.
- [shell.css](../../services/frontend/src/styles/study/base/shell.css) — Dá às páginas de estudo, ao leitor e ao treino surpresa uma só grade com 24 px entre os blocos (16 px no celular), aproxima o caminho da abertura, zera a margem da abertura dentro da grade, fixa a coluna lateral a partir de 961 px, aproveita a largura da página quando a coluna está vazia e formata o convite ao visitante.

### [study/course/](../../services/frontend/src/styles/study/course/)

- [index.ts](../../services/frontend/src/styles/study/course/index.ts) — Reúne os estilos da coluna lateral do curso, dos indicadores de progresso e da espera pelo caderno.
- [about.css](../../services/frontend/src/styles/study/course/about.css) — Desenha a caixa **Sobre o curso** ou **Sobre o treino** da coluna lateral, com o ícone junto ao título só no treino e a descrição em toda a largura da caixa, as linhas de link da coluna (**Outros cursos** e a primeira ou a próxima aula, com rótulo e título) e a barra **Seu progresso**, ou “Carregando o progresso…”, que o treino põe sob a ação principal do cabeçalho, numa coluna da largura do botão.
- [pending.css](../../services/frontend/src/styles/study/course/pending.css) — Desenha a ação principal do curso e do treino enquanto o progresso carrega como um botão neutro com esqueleto e largura reservada, o esqueleto do medidor do treino e a contagem de concluídas oculta que reserva o lugar na etapa.
- [sheet.css](../../services/frontend/src/styles/study/course/sheet.css) — Organiza o progresso da coluna lateral com a porcentagem e o medidor nativo na cor da área, o texto de apoio e o rótulo de **Continuar**, truncado no computador e quebrado em duas linhas no celular.

### [study/directory/](../../services/frontend/src/styles/study/directory/)

- [index.ts](../../services/frontend/src/styles/study/directory/index.ts) — Agrupa o resumo expansível das unidades e a lista de aulas.
- [summary.css](../../services/frontend/src/styles/study/directory/summary.css) — Fixa o resumo enquanto a unidade está aberta e organiza o ícone, o título, as quantidades, a barra de progresso e a seta.
- [rows.css](../../services/frontend/src/styles/study/directory/rows.css) — Alinha números, conclusão e duração nas unidades e nos resultados da biblioteca, com espaço para as descrições completas.
- [compact.css](../../services/frontend/src/styles/study/directory/compact.css) — Em telas estreitas, põe o progresso abaixo do título da unidade e a duração da aula abaixo da descrição.

### [study/library/](../../services/frontend/src/styles/study/library/)

- [index.ts](../../services/frontend/src/styles/study/library/index.ts) — Carrega as linhas e contagens das disciplinas, o progresso dos cursos e treinos e a paginação da biblioteca.
- [cards.css](../../services/frontend/src/styles/study/library/cards.css) — Organiza a linha do treino conforme a largura do catálogo. Em telas estreitas, alinha o ícone ao título e às contagens e põe a descrição abaixo, de margem a margem.
- [counts.css](../../services/frontend/src/styles/study/library/counts.css) — Destaca as quantidades de etapas e atividades, a ação da trilha e a barra de progresso. Na largura de celular, a barra ocupa o espaço livre no rodapé junto à ação.
- [status.css](../../services/frontend/src/styles/study/library/status.css) — Estende o link do título sobre a linha de treino ou cartão de curso, inclusive a seta. Estiliza o progresso, a resposta ao foco e ao ponteiro e o rodapé do cartão de curso.
- [results.css](../../services/frontend/src/styles/study/library/results.css) — Organiza os resultados da biblioteca, o foco ao atualizar a lista e a paginação com a página atual destacada.

### [study/shelves/](../../services/frontend/src/styles/study/shelves/)

- [index.ts](../../services/frontend/src/styles/study/shelves/index.ts) — Carrega as prateleiras da biblioteca e os cartões de curso.
- [shelves.css](../../services/frontend/src/styles/study/shelves/shelves.css) — Monta as prateleiras numa grade de três colunas a partir de 1280 px, duas até 360 px e uma abaixo disso, em que cada prateleira ocupa as colunas dos seus cartões e herda as colunas e as linhas por subgrade, para as pequenas ficarem lado a lado com os títulos e os cartões alinhados; no celular, cada prateleira ocupa a linha inteira para o título caber numa linha, e o cartão sozinho na prateleira ocupa as duas colunas; mostra uma linha de cartões, com **Ver todos** quando a linha esconde cursos, e alinha o ícone, o nome e a etiqueta da quantidade no título. Mantém o mesmo intervalo entre fileiras e entre colunas dos cartões.
- [card.css](../../services/frontend/src/styles/study/shelves/card.css) — Desenha o cartão de curso com a ilustração à direita do título e da descrição, o título que cobre o cartão, a descrição em duas linhas, os dados e a faixa de rodapé com o placar e a indicação, com elevação na passagem, que não desloca o cartão com movimento reduzido nem com as animações pausadas, e foco no cartão inteiro; no celular, compacta o ícone, o título e o rodapé e estica a indicação.

### [study/training/](../../services/frontend/src/styles/study/training/)

- [index.ts](../../services/frontend/src/styles/study/training/index.ts) — Carrega as abas das seções e as etapas, as linhas de atividade, as ações da linha e o treino surpresa.
- [actions.css](../../services/frontend/src/styles/study/training/actions.css) — Define o link sublinhado só ao passar o ponteiro e a caixa de seleção circular da atividade, com alvo de 44 px, a marca cinza preenchida em `--choice` ao concluir, a borda neutra na passagem, o foco na caixa inteira e a entrada animada da marca.
- [activities.css](../../services/frontend/src/styles/study/training/activities.css) — Alinha cada atividade ao título da etapa e destaca a linha inteira quando o link recebe foco ou o ponteiro. O número integra o link do visitante. Para quem entrou, a caixa de seleção fica separada do link. No celular, o tipo e os minutos descem sob o título.
- [challenge.css](../../services/frontend/src/styles/study/training/challenge.css) — Limita a largura do treino surpresa e do bloco da pausa, estica o botão de corrigir no celular e distribui as caixas das estratégias por módulo na largura da página.
- [overview.css](../../services/frontend/src/styles/study/training/overview.css) — Ajusta a faixa de abas das seções, com rótulos curtos no celular, e desenha os links compactos das etapas sobre um trilho rebaixado, com a etapa aberta em superfície elevada, o número no tom suave de seleção e rolagem no celular.

## [reader/](../../services/frontend/src/styles/reader/)

- [index.ts](../../services/frontend/src/styles/reader/index.ts) — Reúne as folhas do leitor de aulas na ordem da cascata: a moldura e o cabeçalho, a trilha de etapas, o painel da etapa com as anotações, a sequência, o encerramento e as fontes da aula. A folha `study` as carrega depois dos treinos.

### [reader/screen/](../../services/frontend/src/styles/reader/screen/)

- [index.ts](../../services/frontend/src/styles/reader/screen/index.ts) — Carrega a moldura do leitor, o cabeçalho da página, as ferramentas de leitura e o menu de tamanho do texto.
- [frame.css](../../services/frontend/src/styles/reader/screen/frame.css) — Organiza o leitor em contêiner, a grade com o painel da etapa à esquerda, as fontes da aula logo abaixo dele, quando a teoria está aberta, e a trilha à direita, que vira uma coluna única abaixo de 46rem, com o painel, as fontes e a sequência nessa ordem, o espaço de cabeçalho entre o título e o corpo e o cabeçalho das caixas fora do painel, com ícones monocromáticos.
- [head.css](../../services/frontend/src/styles/reader/screen/head.css) — Organiza o título da trilha, a contagem e a porcentagem de conclusões e a barra segmentada que ocupa a largura do resumo. Reduz o título e o subtítulo da aula quando o leitor fica estreito.
- [tools.css](../../services/frontend/src/styles/reader/screen/tools.css) — Separa as ferramentas de leitura com linhas finas e destaca o botão do painel aberto. Adapta os rótulos ao espaço disponível e mostra dicas ao passar o ponteiro ou receber o foco.
- [sizes.css](../../services/frontend/src/styles/reader/screen/sizes.css) — Alinha o menu **Tamanho do texto** ao botão **Aa** dentro das margens da tela. Mostra a marca da escolha no início da linha e a amostra de cada tamanho no fim.

### [reader/trail/](../../services/frontend/src/styles/reader/trail/)

- [compact.css](../../services/frontend/src/styles/reader/trail/compact.css) — Transforma a trilha, abaixo de 46rem, num seletor com o número e o nome curto das etapas, ajusta os nomes nas telas mais estreitas e põe o avanço abaixo dos segmentos.
- [index.ts](../../services/frontend/src/styles/reader/trail/index.ts) — Carrega a trilha de etapas, os itens de cada etapa, as partes da etapa aberta e o seletor compacto do celular.
- [items.css](../../services/frontend/src/styles/reader/trail/items.css) — Formata cada etapa com o número ou o estado num círculo (aberta, atual, concluída ou bloqueada), sempre neutro: a concluída mostra a marca cinza sobre `--choice` e a atual um disco claro com o contorno de seleção; o nome, a linha de situação com pontos médios e a barra de progresso, a única parte no tom da área, alinhada ao texto.
- [parts.css](../../services/frontend/src/styles/reader/trail/parts.css) — Lista as partes da etapa aberta com a altura animada ao abrir e fechar, a marca cinza de lida, que entra com escala e esmaecimento, ou em leitura, a seção em leitura em destaque com transição de fundo, sombra e cor e o tempo tabular.
- [trail.css](../../services/frontend/src/styles/reader/trail/trail.css) — Mantém a trilha visível ao rolar a aula e define a aparência das barras de progresso. A seleção desliza entre etapas quando o movimento está ativo.

### [reader/stage/](../../services/frontend/src/styles/reader/stage/)

- [index.ts](../../services/frontend/src/styles/reader/stage/index.ts) — Carrega o painel da etapa, as partes sem moldura, o rodapé de navegação e o painel de anotações.
- [nav.css](../../services/frontend/src/styles/reader/stage/nav.css) — Organiza o rodapé da etapa com **Anterior** e o próximo passo, que quebra a linha em vez de cortar o nome; em leitores estreitos, os dois botões ocupam a largura toda, um abaixo do outro.
- [notes.css](../../services/frontend/src/styles/reader/stage/notes.css) — Ancora **Minhas anotações** ao botão **Anotações** e posiciona o contador no canto quando só o ícone aparece. No celular, o painel fica preso ao pé da tela.
- [panel.css](../../services/frontend/src/styles/reader/stage/panel.css) — Dá destaque ao nome da etapa sobre a posição, que só fica oculta visualmente quando o espaço ao lado das ferramentas é insuficiente. Agrupa as ferramentas de leitura em uma barra com borda e fundo próprio. Sinaliza o foco com um sublinhado no nome da etapa e preserva o contorno em cores forçadas. Mantém o corpo em contêiner com `--gap-page` entre as partes.
- [parts.css](../../services/frontend/src/styles/reader/stage/parts.css) — Apresenta as caixas do leitor como partes sem moldura dentro do painel, com o título de leitura, separadores entre partes que não são seções e os passos numerados das estratégias em quadros neutros.

### [reader/sequence/](../../services/frontend/src/styles/reader/sequence/)

- [index.ts](../../services/frontend/src/styles/reader/sequence/index.ts) — Carrega as linhas do painel da sequência e a introdução da unidade.
- [rows.css](../../services/frontend/src/styles/reader/sequence/rows.css) — Alinha todas as linhas da caixa **Na sequência** na mesma coluna de ícone, texto e seta, com título e descrição em uma linha e a introdução da unidade aberta em destaque.
- [unit.css](../../services/frontend/src/styles/reader/sequence/unit.css) — Apresenta a introdução da unidade com o recuo das caixas, o texto, os links das aulas e a aula atual com o fundo da navegação.

### [reader/completion/](../../services/frontend/src/styles/reader/completion/)

- [index.ts](../../services/frontend/src/styles/reader/completion/index.ts) — Carrega o estado do botão de conclusão, e o bloco **Ao terminar a leitura**.
- [closing.css](../../services/frontend/src/styles/reader/completion/closing.css) — Apresenta **Ao terminar a leitura** com uma bandeira na cor da área e separa o resumo das ações de conclusão e continuidade.
- [state.css](../../services/frontend/src/styles/reader/completion/state.css) — Troca os rótulos **Concluir aula** e **Concluída** do botão de conclusão sem saltos e pinta o botão concluído de verde (`--success-fill`), com o texto e o visto em branco e um verde um pouco mais escuro na passagem, numa transição de cor de `--duration-base` que fica imediata com movimento reduzido ou com as animações pausadas; antes, é o botão secundário comum, com o ícone que escurece na passagem. É a única marca de conclusão verde: as listas, a trilha e o caderno ficam no cinza discreto.

### [reader/sources/](../../services/frontend/src/styles/reader/sources/)

- [fold.css](../../services/frontend/src/styles/reader/sources/fold.css) — Faz do cabeçalho da caixa **Fontes da aula** o controle de abertura, sem o marcador nativo, com o fundo de destaque ao passar o ponteiro, o fio inferior só com a caixa aberta, os cantos recortados pela caixa e a seta que gira ao abrir.
- [index.ts](../../services/frontend/src/styles/reader/sources/index.ts) — Carrega a abertura e a lista das fontes da aula.
- [list.css](../../services/frontend/src/styles/reader/sources/list.css) — Lista as obras da caixa **Fontes da aula** em linhas compactas separadas por fios de 1 px, com o título em link sublinhado e o ícone de link externo, a autoria, a descrição e a linha discreta “Citada em”, e passa a duas colunas quando o corpo da caixa tem pelo menos 45rem.

## [ui/](../../services/frontend/src/styles/ui/)

- [index.ts](../../services/frontend/src/styles/ui/index.ts) — Abre a cascata com os tokens, a base do documento, os controles, as superfícies, a página, o cabeçalho, a marca de seleção, o rodapé, as interações, as cenas 3D, os recursos visuais interativos (`visuals/` e `figures/`), os ícones de categorias e disciplinas e a barra de filtros com sua folha, antes das folhas de cada área.

### [ui/tokens/](../../services/frontend/src/styles/ui/tokens/)

- [index.ts](../../services/frontend/src/styles/ui/tokens/index.ts) — Carrega os tokens de cor, tipografia, espaço e movimento antes de qualquer regra que os consome.
- [color.css](../../services/frontend/src/styles/ui/tokens/color.css) — Define cada token de cor com `light-dark()`, um valor para o tema claro e outro para o escuro: superfícies, linhas, textos, a escala de azul ordenada por contraste com o fundo, o azul de caneta das ações, o foco, a seleção preenchida, o marca-texto, os estados, com o verde preenchido `--success-fill`, sua passagem e o texto branco `--success-ink` do botão de aula concluída, o visto `--check-mark` das caixas de seleção, desenhado na tinta `--choice-ink` de cada tema, e o papel das figuras. A raiz segue o sistema, e `data-theme="light"` ou `"dark"` fixa o esquema de cores. `--scrim-blur` desfoca o fundo das janelas, da gaveta e das folhas e vale `none` com movimento reduzido ou cores forçadas.
- [type.css](../../services/frontend/src/styles/ui/tokens/type.css) — Declara as famílias Plus Jakarta Sans (marca), Schibsted Grotesk (texto e campos), Instrument Sans (títulos, navegação e rótulos) e a monoespaçada do sistema, a escala de texto e de títulos, as entrelinhas, o espaçamento negativo dos títulos, que aperta mais os tamanhos grandes do que os pequenos, e os pesos.
- [space.css](../../services/frontend/src/styles/ui/tokens/space.css) — Fixa espaçamentos, raios, largura da página, alturas de controle, relevos de tecla e de janela e o padrão pontilhado das transições.
- [motion.css](../../services/frontend/src/styles/ui/tokens/motion.css) — Centraliza curvas, durações, o intervalo de escalonamento, as cadências, o atraso de saída do painel de subseções do trilho (`--hover-leave`) e o atraso do esmaecimento de uma lista ocupada (`--delay-busy`, que não zera) e zera as durações e o atraso de saída quando a pessoa prefere movimento reduzido ou pausa as animações (`data-motion="paused"`).

### [ui/areas/](../../services/frontend/src/styles/ui/areas/)

- [index.ts](../../services/frontend/src/styles/ui/areas/index.ts) — Carrega as cores das áreas, as texturas de papel e a apresentação da resposta final.
- [areas.css](../../services/frontend/src/styles/ui/areas/areas.css) — Define as cores de cada área nos dois temas. Deriva `--area-surface`, `--area-line`, `--area-solid` e `--area-head` para superfícies, bordas, texto e cabeçalhos.
- [paper.css](../../services/frontend/src/styles/ui/areas/paper.css) — Desenha o quadriculado das capas e resultados. Em `textarea.ruled-paper`, a pauta usa a altura de cada linha e acompanha a rolagem do texto.
- [answer.css](../../services/frontend/src/styles/ui/areas/answer.css) — Separa o título do gabarito do resultado com um marcador verde. Destaca as respostas curtas e recupera a largura de leitura nos painéis estreitos.

### [ui/document/](../../services/frontend/src/styles/ui/document/)

- [index.ts](../../services/frontend/src/styles/ui/document/index.ts) — Carrega as fontes, os estilos básicos, os recursos de acessibilidade e as transições de página.
- [fonts.css](../../services/frontend/src/styles/ui/document/fonts.css) — Registra as fontes locais variáveis Plus Jakarta Sans, Instrument Sans e Schibsted Grotesk, com troca imediata e intervalos Unicode latinos.
- [base.css](../../services/frontend/src/styles/ui/document/base.css) — Aplica o tema escuro ao documento, a hierarquia dos títulos, os links, cujo tom de ponteiro não vale para os links em forma de botão, a seleção de texto e a largura do conteúdo.
- [access.css](../../services/frontend/src/styles/ui/document/access.css) — Exibe o salto para o conteúdo, que só ganha sombra ao receber o foco, para que a sombra não vaze no topo da página, desenha o foco azul (azul de caneta no claro, azul-claro no escuro), oferece o texto apenas para leitores de tela, adapta o modo de cores forçadas e liga a rolagem suave das âncoras, desligada com movimento reduzido e com as animações pausadas.
- [motion.css](../../services/frontend/src/styles/ui/document/motion.css) — Declara `--tint-time` e `--key-time`, que fazem os estados engajados entrarem rápido e voltarem devagar, desenha a faixa de carregamento e os quadros-chave compartilhados de entrada.

### [ui/controls/](../../services/frontend/src/styles/ui/controls/)

- [index.ts](../../services/frontend/src/styles/ui/controls/index.ts) — Carrega botões, campos, escolhas e etiquetas compartilhados.
- [button.css](../../services/frontend/src/styles/ui/controls/button.css) — Desenha o botão em relevo de tecla e suas variantes principal, discreta, de perigo e compacta, com pressão que dispensa o deslocamento no movimento reduzido e a seta que avança para a direita, ou recua para a esquerda nos botões de voltar, sob o ponteiro. O botão discreto indisponível continua sem borda nem fundo.
- [field.css](../../services/frontend/src/styles/ui/controls/field.css) — Dá aos campos, às seleções e às áreas de texto a mesma superfície, a borda de 1 px que se reforça ao passar o ponteiro, a altura dos botões e um leve poço interno, com a seta de 16 px nas seleções, rótulos, dicas e estados inválido e desativado. A seta das seleções desce 1 px para o centro óptico do texto, e o x nativo de limpar a busca fica sempre oculto. A mensagem de erro do campo entra com esmaecimento e uma pequena descida.
- [choice.css](../../services/frontend/src/styles/ui/controls/choice.css) — Redesenha caixas de seleção, opções e chaves com transições de estado. A escolha marcada usa o tom suave de seleção, sem preenchimento azul: fundo `--choice`, borda `--choice-line` e o visto, o ponto ou o botão da chave em `--choice-ink`.
- [tag.css](../../services/frontend/src/styles/ui/controls/tag.css) — Define etiquetas, indicadores de área, teclas, grupos de ações, rótulos de apoio e o sobretítulo `.eyebrow.signal`, uma etiqueta pequena no tom da área, com cantos de 4 px, ícone opcional e fundo mais forte quando é link.

### [ui/sets/](../../services/frontend/src/styles/ui/sets/)

- [index.ts](../../services/frontend/src/styles/ui/sets/index.ts) — Carrega os grupos de controles depois dos controles isolados.
- [segmented.css](../../services/frontend/src/styles/ui/sets/segmented.css) — Divide o controle segmentado em partes iguais, contadas pelo tipo dos controles para ignorar a legenda de um `fieldset`, com alvos de 44 px no toque e no celular, numa trilha de 36 px com 2 px de folga e desliza o marcador da escolha, no tom suave de seleção com sombra discreta, entre as partes, de imediato com movimento reduzido. A variante `compact` mostra só os ícones, com o nome no título.
- [group.css](../../services/frontend/src/styles/ui/sets/group.css) — Junta botões vizinhos em `.group`, com bordas compartilhadas e cantos só nas pontas, e organiza a barra de ferramentas `.toolbar` e o empurrão `.push`.
- [chips.css](../../services/frontend/src/styles/ui/sets/chips.css) — Desenha os filtros `.chip`, com caixa nativa escondida, contagem `.count`, foco no próprio filtro e preenchimento de seleção quando marcado ou pressionado.
- [tabs.css](../../services/frontend/src/styles/ui/sets/tabs.css) — Desenha a faixa de abas locais `.tabs` sob o cabeçalho da página, sempre dentro da margem da página, com alvos de 44 px no toque, e preenche a aba atual quando a faixa não usa a marca deslizante. Quando as abas não cabem, a faixa rola de lado com encaixe nas bordas e esmaece a borda que ainda tem abas, por uma animação ligada à rolagem.

### [ui/question/](../../services/frontend/src/styles/ui/question/)

- [index.ts](../../services/frontend/src/styles/ui/question/index.ts) — Carrega as alternativas, a bolha, a correção e o retorno compartilhados por todas as questões.
- [options.css](../../services/frontend/src/styles/ui/question/options.css) — Põe cada alternativa numa caixa `.question-option` da largura da folha, dentro de `.question-options`, com borda de 1 px, fundo `--surface`, a bolha centrada na primeira linha do texto e toda a caixa como rótulo do controle; sob o ponteiro e no foco a borda escurece, a escolha fica em `--choice` com `--choice-line` e as caixas desativadas perdem o ponteiro.
- [bubble.css](../../services/frontend/src/styles/ui/question/bubble.css) — Desenha a bolha de cartão-resposta `.question-bubble`, preenchida ao marcar, a variante retangular da somatória e as marcas de caneta `.question-pen`, com traço animado uma vez.
- [grades.css](../../services/frontend/src/styles/ui/question/grades.css) — Pinta as alternativas corrigidas, o estado do cabeçalho da folha e o rótulo **Gabarito**, com as cores de acerto e erro e o contorno em cores forçadas.
- [response.css](../../services/frontend/src/styles/ui/question/response.css) — Alinha a marca de caneta, o resultado e a escolha na correção de questões e exercícios. Separa o cabeçalho quadriculado da explicação em fundo neutro.

### [ui/sheet/](../../services/frontend/src/styles/ui/sheet/)

- [index.ts](../../services/frontend/src/styles/ui/sheet/index.ts) — Carrega a caixa de conteúdo, os dados rotulados e as caixas de alternativa depois das superfícies.
- [sheet.css](../../services/frontend/src/styles/ui/sheet/sheet.css) — Define a caixa `.sheet`, o cabeçalho comum a `.sheet-head` e `.board-head` no tom da área, o corpo, o rodapé e as variações de leitura.
- [facts.css](../../services/frontend/src/styles/ui/sheet/facts.css) — Organiza os dados em `.facts` e `.fact`, com o rótulo em `--text-soft` de peso normal acima do valor em negrito e algarismos tabulares; a variante `.pr-facts`, das colunas laterais e da verificação da aula, em linhas separadas por fios, um par por linha, com os rótulos numa coluna comum; e a referência de prova `.reference`.
- [waiting.css](../../services/frontend/src/styles/ui/sheet/waiting.css) — Desenha as linhas de espera `.waiting-row` com 60 px, o ladrilho de 36 px e as barras do título e do subtítulo, separadas por fios como as linhas reais.
- [question.css](../../services/frontend/src/styles/ui/sheet/question.css) — Organiza a folha de questões com o título e o número no tom da área. Separa o contexto do enunciado e adapta o espaço das alternativas no celular.

### [ui/surfaces/](../../services/frontend/src/styles/ui/surfaces/)

- [index.ts](../../services/frontend/src/styles/ui/surfaces/index.ts) — Carrega painéis, sobreposições, tabelas e mensagens de estado.
- [panel.css](../../services/frontend/src/styles/ui/surfaces/panel.css) — Define painéis, janelas com barra de título e cartões que se erguem com sombra rígida ao receber o ponteiro.
- [overlay.css](../../services/frontend/src/styles/ui/surfaces/overlay.css) — Anima a entrada e a saída das janelas modais e do fundo pontilhado e estiliza as dicas flutuantes. O fundo esmaece também quando o script fecha a janela com `data-closing`. O fundo de toda janela modal desfoca com `--scrim-blur` sob a tinta `--backdrop`, esmaecendo junto com a janela, e a página por trás não rola enquanto a janela está aberta.
- [table.css](../../services/frontend/src/styles/ui/surfaces/table.css) — Organiza tabelas densas e linhas de metadados em fonte pixelada, em caixa normal. A linha `.meta` separa seus itens por um ponto médio desenhado no CSS, sem ponto no começo das linhas quebradas.
- [feedback.css](../../services/frontend/src/styles/ui/surfaces/feedback.css) — Desenha barras de progresso segmentadas, esqueletos de carregamento, avisos com fundo e borda do tom, sem faixa lateral, e reticências animadas.

### [ui/page/](../../services/frontend/src/styles/ui/page/)

- [index.ts](../../services/frontend/src/styles/ui/page/index.ts) — Carrega o layout, a abertura das páginas, o conteúdo rico e os estados vazios e de erro.
- [layout.css](../../services/frontend/src/styles/ui/page/layout.css) — Oferece pilhas, grades, o layout de detalhe `.detail` (coluna principal `.detail-main` e coluna lateral `.detail-rail`, com `.split` como sinônimo) e colunas fixas sob `--sticky-top`.
- [frame.css](../../services/frontend/src/styles/ui/page/frame.css) — Monta a moldura da aplicação numa grade com a barra no topo, o menu lateral de `--side` à esquerda e o conteúdo à direita, sem rodapé, anima a largura do menu ao recolher, define `--bar-height`, `--sticky-top` e o recuo de rolagem, que zera enquanto o foco está na barra do topo para que focar ou digitar na busca não role a página, o respiro da página e o caminho, que até 720 px vira um só link de volta ao nível anterior, com a seta e o nome inteiro, que quebra a linha em vez de cortar, e esconde os demais níveis e a página aberta. Em telas estreitas ou com toque, os links do caminho têm alvo de 44 px. O trilho tem 4,25 rem, a largura em que os ícones centralizados ficam na mesma coluna do menu aberto.
- [content.css](../../services/frontend/src/styles/ui/page/content.css) — Apresenta o conteúdo rico com listas, citações, código, tabelas, fórmulas KaTeX, figuras `.visual` e figuras SVG adaptadas ao tema escuro, e mantém numa linha só o link curto **Ver fonte** das citações (`.source-link`).
- [states.css](../../services/frontend/src/styles/ui/page/states.css) — Centraliza o ícone do estado vazio junto ao bloco de título e descrição. Separa as ações abaixo dele e organiza os caminhos sugeridos nas páginas de erro.

### [ui/heading/](../../services/frontend/src/styles/ui/heading/)

- [index.ts](../../services/frontend/src/styles/ui/heading/index.ts) — Carrega o cabeçalho da página e a área da arte, logo depois da página na cascata.
- [masthead.css](../../services/frontend/src/styles/ui/heading/masthead.css) — Dispõe o cabeçalho de página `.masthead`: sobretítulo, título, descrição, linha de metadados `.masthead-meta`, ações `.masthead-actions` à direita e arte opcional, fechados por uma linha fina. O espaço entre a descrição e o que vem depois é igual ao espaço até a linha, pelo token `--gap-head`. No celular, tudo empilha e as ações ocupam a largura. Os dados do cabeçalho são separados por fios verticais. O título ocupa a largura da coluna, sem limite de medida, e equilibra as linhas (`text-wrap: balance`) para não deixar uma palavra solta; a descrição vai até 80 caracteres por linha e evita a palavra solta no fim (`text-wrap: pretty`).
- [art.css](../../services/frontend/src/styles/ui/heading/art.css) — Compõe a capa de cada seção com o ícone sobre folhas sobrepostas. Em telas estreitas o ícone acompanha o título e a arte lateral fica oculta.

### [ui/board/](../../services/frontend/src/styles/ui/board/)

- [index.ts](../../services/frontend/src/styles/ui/board/index.ts) — Carrega o painel de lista compartilhado. Vem depois da faixa de título e antes do cabeçalho na cascata.
- [board.css](../../services/frontend/src/styles/ui/board/board.css) — Define o painel `.board` com blocos separados por fios e recuo menor quando o painel tem menos de 34rem. O cabeçalho `.board-head` usa a anatomia de `.sheet-head`, definida em `sheet.css`.

### [ui/strip/](../../services/frontend/src/styles/ui/strip/)

- [index.ts](../../services/frontend/src/styles/ui/strip/index.ts) — Carrega a barra de filtros compartilhada e seus campos com rótulo colado.
- [strip.css](../../services/frontend/src/styles/ui/strip/strip.css) — Define a barra `.strip`, uma faixa de uma linha com borda que quebra quando falta espaço e leva os botões a 44 px, ocupando a largura toda no celular.

### [ui/status/](../../services/frontend/src/styles/ui/status/)

- [index.ts](../../services/frontend/src/styles/ui/status/index.ts) — Carrega o indicador de conexão, o botão de pausa, o painel de aparência e a pausa das animações em laço.
- [status.css](../../services/frontend/src/styles/ui/status/status.css) — Desenha a conexão como um ponto verde na barra, com o nome só para leitores de tela, e, quando a raiz recebe `data-offline`, troca para âmbar e mostra a faixa **Sem conexão** sob a barra. O aviso de falta de conexão entra e sai com esmaecimento, também ao voltar a conexão.
- [toggle.css](../../services/frontend/src/styles/ui/status/toggle.css) — Desenha o botão **Pausar animações** como linha do painel de aparência, transforma o símbolo de pausa em reprodução e troca o rótulo sem mudar a largura quando a raiz está pausada. O acesso à aparência só aparece depois que o script marca a raiz com `data-motion`.
- [appearance.css](../../services/frontend/src/styles/ui/status/appearance.css) — Organiza o painel **Aparência** com o seletor de tema e a pausa das animações.
- [pause.css](../../services/frontend/src/styles/ui/status/pause.css) — Reúne a pausa de toda animação em laço, como a faixa corrida, os esqueletos, as reticências, a faixa de carregamento e a sincronização do caderno, com `animation-play-state: paused` sob `data-motion="paused"`, e, como no movimento reduzido, tira a contagem dos avisos e o deslocamento da pressão dos botões. As durações zeradas da pausa ficam em `tokens/motion.css`.

### [ui/about/](../../services/frontend/src/styles/ui/about/)

- [index.ts](../../services/frontend/src/styles/ui/about/index.ts) — Carrega o menu **Mais** depois das interações, para que a posição ancorada vença a do menu genérico.
- [more.css](../../services/frontend/src/styles/ui/about/more.css) — Desenha o item **Mais** como uma linha do menu lateral e ancora seu menu acima dele, desenrolando de baixo para cima, com o item aberto no fundo suave.

### [ui/brand/](../../services/frontend/src/styles/ui/brand/)

- [index.ts](../../services/frontend/src/styles/ui/brand/index.ts) — Reúne os estilos da marca e da navegação pública.
- [navigation.css](../../services/frontend/src/styles/ui/brand/navigation.css) — Alinha os links de texto de cada área e os substitui pelo botão **Estudar** em telas estreitas.
- [catalog.css](../../services/frontend/src/styles/ui/brand/catalog.css) — Ancora o menu **Estudar** ao botão, limita a altura à janela e acomoda os atalhos no celular.
- [brand.css](../../services/frontend/src/styles/ui/brand/brand.css) — Ajusta o símbolo e o nome da instalação ao espaço disponível, com a assinatura por extenso na barra pública quando couber.

### [ui/header/](../../services/frontend/src/styles/ui/header/)

- [index.ts](../../services/frontend/src/styles/ui/header/index.ts) — Carrega a barra superior do painel, a barra pública, os menus da barra e a busca.
- [bar.css](../../services/frontend/src/styles/ui/header/bar.css) — Fixa a barra superior de `--bar-height` no topo numa grade de três colunas que centraliza a busca entre o grupo da marca e o grupo dos atalhos. Os botões da barra têm 40 px, ou 44 px no toque. Abaixo de 1600 px os atalhos mostram só o ícone com o nome acessível e a dica; abaixo de 1024 px a barra deixa de ser fixa, mostra **Menu**, a lupa, o caderno e **Entrar**, e esconde os demais atalhos, que vão para a gaveta.
- [public.css](../../services/frontend/src/styles/ui/header/public.css) — Alinha marca, navegação, aparência e ações de conta na barra pública fixa. Ajusta a altura da barra e reserva espaço para o título de cada destino.
- [menu.css](../../services/frontend/src/styles/ui/header/menu.css) — Fixa o menu **Aparência** na tela, para que acompanhe a barra com a página rolada, e o ancora sob seu botão quando o navegador oferece posicionamento por âncora. Quando o menu não cabe à esquerda do botão, e nos navegadores sem âncora, ele se alinha à direita da tela sob a barra.
- [search.css](../../services/frontend/src/styles/ui/header/search.css) — Apresenta a busca como um campo largo com lupa, atalho de teclado e botão de envio, o acesso de entrada do acervo restrito e, abaixo de 1024 px, a folha de busca que se desenrola do topo quando a lupa é tocada, por uma animação de cortina que termina sem recorte, para que as sugestões apareçam inteiras e recebam o toque. Ao fechar, a folha recolhe a cortina e esmaece o fundo.

### [ui/sidebar/](../../services/frontend/src/styles/ui/sidebar/)

- [index.ts](../../services/frontend/src/styles/ui/sidebar/index.ts) — Carrega o menu lateral depois da barra superior: base, grupos, trilho e gaveta.
- [base.css](../../services/frontend/src/styles/ui/sidebar/base.css) — Estica o menu lateral até o fim da página, com o fundo e o fio colados à borda, e fixa sob a barra a coluna interna com a área rolável e o pé da conta, com uma coluna de ícones de 28 px (`--side-slot`) e um intervalo único (`--side-gap`) para que ícones, o item **Mais** e o avatar fiquem no mesmo eixo e os rótulos comecem na mesma posição, linhas discretas de 36 px com ícone fino e rótulo de 14 px, que ocupam a largura da coluna sem passar dela, com reticências num rótulo longo, o fundo sutil na página aberta, o botão de subseções e as subpáginas alinhadas ao texto da seção.
- [groups.css](../../services/frontend/src/styles/ui/sidebar/groups.css) — Esconde as subpáginas de Provas e Treinos e as revela pelo botão de subseções ou quando a página aberta está na seção, nunca ao passar o ponteiro, desdobrando em duas vezes `--duration-slow`, e as mostra de imediato com movimento reduzido ou com as animações pausadas, pelos tokens zerados.
- [rail.css](../../services/frontend/src/styles/ui/sidebar/rail.css) — Recolhe a navegação no trilho de ícones quando a coluna mede menos de 80 px. Mostra as dicas acessíveis e conserva o alinhamento dos ícones ao expandir.
- [drawer.css](../../services/frontend/src/styles/ui/sidebar/drawer.css) — Abaixo de 1024 px, transforma o menu numa gaveta que desliza da esquerda sobre um fundo escurecido, com alvos de 44 px e a conta no pé. O fundo da gaveta desfoca com `--scrim-blur`.

### [ui/flyout/](../../services/frontend/src/styles/ui/flyout/)

- [index.ts](../../services/frontend/src/styles/ui/flyout/index.ts) — Carrega os estilos dos painéis de Provas e Treinos depois da coluna lateral.
- [trigger.css](../../services/frontend/src/styles/ui/flyout/trigger.css) — Estende o botão de subseções sobre a linha do trilho e diferencia a seção atual, o foco e o grupo aberto.
- [panel.css](../../services/frontend/src/styles/ui/flyout/panel.css) — Desenrola o painel a partir da borda do trilho e o recolhe ao fechar. Sem JavaScript, abre com o ponteiro ou o foco.
- [links.css](../../services/frontend/src/styles/ui/flyout/links.css) — Separa o cabeçalho do painel, exibe os ícones dos destinos e indica a página atual com um visto. Mostra a seta de navegação sob o ponteiro e com o foco visível.
- [placement.css](../../services/frontend/src/styles/ui/flyout/placement.css) — Em janelas baixas, permite rolar as seções acima da conta e posiciona o painel para cima, ao lado do botão.

### [ui/marks/](../../services/frontend/src/styles/ui/marks/)

- [index.ts](../../services/frontend/src/styles/ui/marks/index.ts) — Carrega, depois do cabeçalho, o estilo único da marca de seleção e os dois modos de deslizá-la.
- [mark.css](../../services/frontend/src/styles/ui/marks/mark.css) — Define o único estilo da marca de seleção em vídeo invertido, com `--select` sob o texto em `--select-ink`, para o cabeçalho e para as faixas de abas, e o contorno que a substitui nas cores forçadas.
- [slide.css](../../services/frontend/src/styles/ui/marks/slide.css) — Desliza a marca do cabeçalho com `translate` e `scale` até o destino durante a navegação e a nomeia nos dois documentos para que a View Transition a leve até a aba de destino, com o ícone e o rótulo surgindo sobre ela. As marcas do menu lateral só recebem nome a partir de 1024 px, para que a gaveta do celular não deixe um fantasma sobre a página nova.
- [clip.css](../../services/frontend/src/styles/ui/marks/clip.css) — Cria a marca de cada aba das faixas marcadas com `data-tab-strip`, recorta-a por `--tab-clip`, anima o recorte com `--ease-out` e o atraso `--tab-lag`, negativo quando a página nova retoma um deslizamento interrompido, e inverte por diferença os rótulos que ela atravessa.

### [ui/transitions/](../../services/frontend/src/styles/ui/transitions/)

- [index.ts](../../services/frontend/src/styles/ui/transitions/index.ts) — Carrega os padrões nativos de movimento, a chegada da página, a inversão em bloco das linhas e a troca de rótulos.
- [native.css](../../services/frontend/src/styles/ui/transitions/native.css) — Dá movimento a toda marcação nativa sem regras próprias, com especificidade zero: `[popover]` entra com esmaecimento e queda de 4 px por `@starting-style` e sai quando o script marca `data-closing`, `details` sem `.disclosure` anima a altura por `::details-content`, `progress` anima o valor, e `interpolate-size: allow-keywords` na raiz deixa transições até `auto` funcionarem.
- [page.css](../../services/frontend/src/styles/ui/transitions/page.css) — Define a troca de página por View Transition entre documentos: a barra (`atlas-bar`, acima do conteúdo) e o menu lateral (`atlas-side`) ficam parados a partir de 1024 px, o conteúdo antigo, só o `main` da página (`#conteudo`), some em `--duration-instant` e, só depois dele, o novo esmaece e sobe 8 px em `--duration-page`, sem as duas páginas aparecerem juntas, e `.arriving` repete a subida antes da primeira pintura sem View Transition. A faixa de abas (`atlas-tabs`), nomeada só na chegada por uma de suas abas, entra sem animação própria, para o deslizamento continuar ao vivo sobre a página que esmaece. As trocas do tipo `atlas-swap` usam a classe `atlas-swap`, com o grupo acompanhando o tamanho e as imagens presas ao topo, e a troca de tema se expande em círculo a partir da opção escolhida.
- [invert.css](../../services/frontend/src/styles/ui/transitions/invert.css) — Faz a linha marcada com `data-invert` e todos os descendentes trocarem cor, fundo e borda com a mesma duração, sem descompasso de contraste.
- [swap.css](../../services/frontend/src/styles/ui/transitions/swap.css) — Sobrepõe os rótulos de `.swap` numa única célula, para que a troca de texto mantenha a largura, e anima a saída e a entrada de cada rótulo. Define também a dobra `.fold` de `Fold`, que desdobra a altura de 0fr a 1fr ao entrar, com entrada rápida, e recolhe ao sair, com esmaecimento.

### [ui/interaction/](../../services/frontend/src/styles/ui/interaction/)

- [index.ts](../../services/frontend/src/styles/ui/interaction/index.ts) — Carrega os painéis expansíveis, a ação de limpar filtros, os avisos transitórios e os menus flutuantes.
- [disclosure.css](../../services/frontend/src/styles/ui/interaction/disclosure.css) — Anima os painéis nativos nos dois sentidos e retira o conteúdo do percurso do teclado assim que a seção fecha. Nos painéis com `data-panel-colors`, o fio sob o resumo continua enquanto o conteúdo recolhe, sem trocar o fundo do resumo.
- [filters.css](../../services/frontend/src/styles/ui/interaction/filters.css) — Mostra a ação de limpar ao detectar campos nomeados ativos ou rascunhos, ignorando a busca interna dos menus, esconde a limpeza repetida (`data-clear="repeated"`) até haver texto na busca, anima sua entrada e respeita a preferência de movimento reduzido.
- [toast.css](../../services/frontend/src/styles/ui/interaction/toast.css) — Posiciona o aviso transitório logo abaixo da barra superior, no canto direito, sem cobrir a barra, em janela sem faixa colorida, com o visto do sucesso em `--text-soft`, sem verde, a contagem do tempo num fio neutro `--line-strong` e saída lateral.
- [menu.css](../../services/frontend/src/styles/ui/interaction/menu.css) — Desenha o menu flutuante `.menu` aberto com a Popover API, que se desenrola da borda do acionador sem esmaecer na entrada e se recolhe com esmaecimento na saída, e seus rótulos e itens com o atual preenchido.

### [ui/filters/](../../services/frontend/src/styles/ui/filters/)

- [index.ts](../../services/frontend/src/styles/ui/filters/index.ts) — Carrega a barra de filtros, os botões de cada filtro, os menus ancorados e as etiquetas aplicadas.
- [bar.css](../../services/frontend/src/styles/ui/filters/bar.css) — Põe a barra `.filters` numa caixa com o mesmo intervalo `--gap-bar` entre todos os controles: a busca de lupa interna, os botões dos filtros e, depois de um fio com o mesmo espaço dos dois lados, **Limpar filtros**. No celular, a primeira linha traz a busca e o botão **Filtros (n)** na mesma altura, que encolhe para o ícone e a contagem quando a barra marca `data-narrow` ou, ao lado do campo de busca, abaixo de 360 px, e a segunda, só com filtro ativo, reúne as etiquetas aplicadas, que quebram a linha em vez de rolar, e, com busca ou mais de um filtro, **Limpar filtros**; sem busca, tudo fica numa só linha. A busca cresce até o recuo final da caixa, porque o grupo de filtros vazio não ocupa espaço, e a barra sem busca perde a moldura e encolhe até o conteúdo.
- [facet.css](../../services/frontend/src/styles/ui/filters/facet.css) — Desenha os botões dos filtros com o aspecto dos campos (superfície, borda de 1 px que se reforça ao passar o ponteiro, rótulo de 14 px e seta de 16 px em `--text-soft` que gira ao abrir), no tom suave de seleção quando abertos ou escolhidos, e une o valor escolhido, com o rótulo discreto e o valor em negrito, e o botão de remover num só controle com um fio entre as partes, a 16 px da seta e do ×. A seta desce 1 px para alinhar ao centro óptico do texto.
- [menu.css](../../services/frontend/src/styles/ui/filters/menu.css) — Ancora o menu `.filters-menu` ao botão pelo posicionamento por âncora, com centralização quando o navegador não o oferece, e organiza a busca, a lista rolável numa coluna que corta os rótulos longos com reticências, a marca da opção escolhida, que entra com uma escala curta, as contagens e o aviso de nenhuma opção. As opções filtradas pela busca do menu esmaecem ao sumir e ao voltar.
- [chips.css](../../services/frontend/src/styles/ui/filters/chips.css) — Alinha o rótulo e o valor dos filtros aplicados e corta o texto longo com reticências.

### [ui/refine/](../../services/frontend/src/styles/ui/refine/)

- [index.ts](../../services/frontend/src/styles/ui/refine/index.ts) — Carrega a folha de filtros, seus grupos e opções e o posicionamento por tela.
- [sheet.css](../../services/frontend/src/styles/ui/refine/sheet.css) — Desenha a folha `.filters-sheet` com cabeçalho, corpo rolável e rodapé de ações, que se desenrola ao abrir e se recolhe com esmaecimento ao fechar.
- [groups.css](../../services/frontend/src/styles/ui/refine/groups.css) — Alinha os rótulos às opções, aproxima as contagens do texto, reúne as alternativas em uma moldura e desliza o fundo nos pares de escolha única.
- [choices.css](../../services/frontend/src/styles/ui/refine/choices.css) — Mostra o foco, anima o visto da escolha única e mantém as caixas quadradas nas opções de escolha múltipla.
- [place.css](../../services/frontend/src/styles/ui/refine/place.css) — Ancora o painel **Mais filtros** no lado do botão com mais espaço e limita a altura da lista. Centraliza o painel em janelas baixas. No celular, abre uma folha inferior com fundo esmaecido e recuo para a área segura.

### [ui/account/](../../services/frontend/src/styles/ui/account/)

- [index.ts](../../services/frontend/src/styles/ui/account/index.ts) — Carrega a linha da conta e seu menu.
- [row.css](../../services/frontend/src/styles/ui/account/row.css) — Desenha a linha da conta no pé do menu lateral com avatar redondo, nome com reticências e engrenagem, a entrada discreta de quem visita, com **Criar conta** à direita, e o trilho só com o avatar e sua dica.
- [menu.css](../../services/frontend/src/styles/ui/account/menu.css) — Ancora o menu acima da conta. As linhas têm pelo menos 44 px e a seleção ocupa toda a largura entre as bordas. A nota de sincronização esmaece ao aparecer e ao sumir.

### [ui/settings/](../../services/frontend/src/styles/ui/settings/)

- [index.ts](../../services/frontend/src/styles/ui/settings/index.ts) — Carrega o menu de configurações, a página e as linhas e o rodapé de ações.
- [nav.css](../../services/frontend/src/styles/ui/settings/nav.css) — Organiza no menu lateral a volta, a busca com lupa interna e os grupos, e no trilho deixa só os ícones. A busca é discreta: a altura compacta `--control-compact`, 32 px no computador e 44 px com toque ou até 720 px, texto de 13 px e lupa de 16 px, fundo suave como a linha sob o ponteiro, sem borda em repouso, borda de controle sob o ponteiro e azul no foco. A caixa tem o raio das linhas do menu e fica recuada metade do recuo dos rótulos dos grupos, com a mesma distância nos dois lados; a lupa fica centrada na coluna dos ícones e o texto começa na coluna dos nomes. A busca guarda o lugar até o script ligá-la e então esmaece, e os grupos e itens que voltam ao filtrar entram com esmaecimento. `.settings-groups` reúne os grupos com o mesmo intervalo, numa coluna que nunca passa da largura do menu.
- [page.css](../../services/frontend/src/styles/ui/settings/page.css) — Centraliza a coluna de até 52 rem, separa as seções por fios e reúne as linhas de cada seção numa caixa. Os botões do cabeçalho têm ao menos 44 px de altura, ficam centralizados em relação ao título e à descrição e passam para a linha seguinte quando falta espaço.
- [foot.css](../../services/frontend/src/styles/ui/settings/foot.css) — Fecha a caixa de configurações com o rodapé de ações: fio superior, `--pad-box`, fundo rebaixado, a nota à esquerda e os botões à direita, empilhados no celular.
- [row.css](../../services/frontend/src/styles/ui/settings/row.css) — Alinha o texto à esquerda e o controle à direita em cada linha, com fios entre elas, título vermelho nas ações perigosas, o formulário empilhado e, no celular, o controle abaixo do texto, exceto nas chaves.

### [ui/scene/](../../services/frontend/src/styles/ui/scene/)

- [index.ts](../../services/frontend/src/styles/ui/scene/index.ts) — Carrega a moldura das cenas 3D na folha compartilhada, antes dos ícones de categorias e disciplinas.
- [frame.css](../../services/frontend/src/styles/ui/scene/frame.css) — Define os tokens do traço técnico, com tinta escura sobre papel quente no tema claro, giz claro sobre carvão no escuro, aguada, destaque por área o tom claro do destaque e a cor `--scene-glyph` do traço de ícone, que parte de `--text-soft` e aceita `currentColor`, reserva a caixa de `--scene-size` na proporção `--scene-ratio`, encolhe com o contêiner sem transbordar, mesmo em trilhas de grade automáticas, e revela o canvas depois do primeiro quadro ou o ícone alternativo se a cena falhar.

### [ui/emblem/](../../services/frontend/src/styles/ui/emblem/)

- [index.ts](../../services/frontend/src/styles/ui/emblem/index.ts) — Carrega a caixa dos ícones de categorias e disciplinas por último na folha compartilhada.
- [emblem.css](../../services/frontend/src/styles/ui/emblem/emblem.css) — Reserva a caixa quadrada de `--emblem-size`, faz o objeto 3D ou a imagem própria ocupar a caixa sem distorção, desenha o ladrilho compacto do traço de ícone com borda de 1 px, cantos `--radius-m` e fundo `--raised`, com a imagem própria recuada, de cantos arredondados e em tons de cinza com um leve reforço de contraste, e emoldura o ícone acima do rótulo da faixa de título com borda de 1 px, fundo rebaixado e sombra rígida.

### [ui/visuals/](../../services/frontend/src/styles/ui/visuals/)

- [index.ts](../../services/frontend/src/styles/ui/visuals/index.ts) — Reúne na ordem da cascata a moldura compartilhada e as folhas de gráficos, mapas mentais e diagramas.
- [chart.css](../../services/frontend/src/styles/ui/visuals/chart.css) — Estiliza os controles deslizantes, os eixos, as guias, os marcadores cheios e abertos (`hollow`), os pontos de dispersão (`scatter`), as regiões sombreadas (`shaded`), a linha de leitura, as barras, a legenda e o estado vazio dos gráficos.
- [diagram.css](../../services/frontend/src/styles/ui/visuals/diagram.css) — Estiliza fluxos lineares, grafos dirigidos, ciclos, grades comparativas, quadros lado a lado (`compare`), vetores cartesianos, escalas graduadas e quadros de sinais em retas reais (`intervals`), com adaptação ao celular, ao movimento reduzido e às cores forçadas.
- [frame.css](../../services/frontend/src/styles/ui/visuals/frame.css) — Define os tokens `--visual-*`, a caixa `.visual` com cabeçalho, ferramentas, palco, nota e legenda, os controles `.visual-btn`, `.visual-chip` e `.visual-slider`, o palco 3D `.visual-stage > .visual-space` com etiquetas sobrepostas e a adaptação ao celular e ao movimento reduzido.
- [mindmap.css](../../services/frontend/src/styles/ui/visuals/mindmap.css) — Estiliza o quadro e as curvas do mapa mental no computador e a lista hierárquica acessível em telas estreitas, com tons por ramo, seleção e movimento reduzido.

### [ui/figures/](../../services/frontend/src/styles/ui/figures/)

- [index.ts](../../services/frontend/src/styles/ui/figures/index.ts) — Carrega na ordem da cascata as folhas de desenhos técnicos, circuitos, estruturas químicas e grafos.
- [canvas.css](../../services/frontend/src/styles/ui/figures/canvas.css) — Estiliza etapas, grade, painéis, primitivas geométricas, réguas graduadas, rótulos e áreas clicáveis de desenhos técnicos, com adaptação ao movimento reduzido e às cores forçadas.
- [circuit.css](../../services/frontend/src/styles/ui/figures/circuit.css) — Estiliza símbolos elétricos, chaves, junções, rótulos, correntes interrompidas e áreas clicáveis de circuitos, com adaptação ao movimento reduzido e às cores forçadas.
- [graph.css](../../services/frontend/src/styles/ui/figures/graph.css) — Estiliza grafos de rede, cladogramas e heredogramas, incluindo arestas incidentes, etiquetas de grau, destaque de clados, símbolos genéticos e áreas clicáveis.
- [molecule.css](../../services/frontend/src/styles/ui/figures/molecule.css) — Estiliza estruturas químicas isoladas, comparações e equações de reação com ligações, anéis, pares livres, cargas, setas e estados selecionados.
