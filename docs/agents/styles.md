# Estilos do frontend

Para ajustar um componente, comece pela área em que ele aparece. Os índices mostram quais folhas são carregadas juntas. A seção `ui/` reúne a tipografia, a navegação e os controles que as páginas compartilham.

- [Arquivos na raiz](#raiz)
- [Painel editorial](#editor)
- [Acesso de estudantes](#identity)
- [Documentação da API](#documentation)
- [Página inicial](#home)
- [Caderno e leitor offline](#notebook)
- [Provas, questões e redação](#practice)
- [Busca](#search)
- [Cursos, aulas e treinos](#study)
- [Componentes compartilhados](#ui)

## Raiz

- [index.ts](../../services/frontend/src/styles/index.ts) — Reúne as folhas do caderno, prática, estudo, interface compartilhada, início, busca e painel editorial para o build do site.

## [documentation/](../../services/frontend/src/styles/documentation/)

- [index.ts](../../services/frontend/src/styles/documentation/index.ts) — Reúne os estilos do documento técnico e da interface Swagger.
- [layout.css](../../services/frontend/src/styles/documentation/layout.css) — Adapta as faixas de navegação do Atlas e o espaço da página ao modo de consulta da API.
- [viewer.css](../../services/frontend/src/styles/documentation/viewer.css) — Ajusta controles, foco e colunas do Swagger às dimensões do conteúdo e da tela.

## [verification/](../../services/frontend/src/styles/verification/)

- [index.ts](../../services/frontend/src/styles/verification/index.ts) — Reúne a apresentação do segundo fator, da recuperação de senha e do vínculo com autenticador.
- [methods.css](../../services/frontend/src/styles/verification/methods.css) — Organiza as opções de segundo fator e sinaliza a seleção e o foco do rádio nativo.
- [recovery.css](../../services/frontend/src/styles/verification/recovery.css) — Agrupa campos, estados da recuperação e ações principais ou secundárias de cada estado.
- [provision.css](../../services/frontend/src/styles/verification/provision.css) — Estiliza o QR do autenticador, o guia de vínculo e a chave exibida apenas na seção manual.

## [account/](../../services/frontend/src/styles/account/)

- [index.ts](../../services/frontend/src/styles/account/index.ts) — Reúne as folhas da página Minha conta.
- [settings.css](../../services/frontend/src/styles/account/settings.css) — Organiza o cabeçalho, os dados da conta e a alteração de senha.
- [methods.css](../../services/frontend/src/styles/account/methods.css) — Apresenta os métodos de segurança disponíveis e cadastrados.
- [dialog.css](../../services/frontend/src/styles/account/dialog.css) — Posiciona o conteúdo e as ações dos diálogos de segurança e anima a abertura e o fechamento da configuração de fatores.

## [enrollment/](../../services/frontend/src/styles/enrollment/)

- [index.ts](../../services/frontend/src/styles/enrollment/index.ts) — Carrega os estilos do cadastro e da confirmação do e-mail.
- [forms.css](../../services/frontend/src/styles/enrollment/forms.css) — Alinha as ações de entrada e cadastro e seus estados de foco.
- [status.css](../../services/frontend/src/styles/enrollment/status.css) — Apresenta os painéis de cadastro e define a animação de entrada das etapas de conta.

## [identity/](../../services/frontend/src/styles/identity/)

- [index.ts](../../services/frontend/src/styles/identity/index.ts) — Carrega o cartão de acesso e os controles de conta.
- [layout.css](../../services/frontend/src/styles/identity/layout.css) — Organiza o cartaz ilustrado e a área de entrada em duas colunas ou em pilha no celular.
- [controls.css](../../services/frontend/src/styles/identity/controls.css) — Posiciona o controle de visibilidade de senha e adapta o atalho de conta ao cabeçalho móvel.
- [form.css](../../services/frontend/src/styles/identity/form.css) — Define campos, avisos, foco e animação de entrada dos formulários respeitando a preferência de movimento.

## [editor/](../../services/frontend/src/styles/editor/)

- [index.ts](../../services/frontend/src/styles/editor/index.ts) — Carrega os estilos dos formulários editoriais, do catálogo do painel e da tela de entrada.
### Painéis, formulários e navegação

- [index.ts](../../services/frontend/src/styles/editor/layout/index.ts) — Carrega a estrutura dos painéis editoriais, a apresentação das coleções e o acesso da equipe.
- [catalog.css](../../services/frontend/src/styles/editor/layout/catalog.css) — Ajusta a faixa de título, os divisores de seção e a moldura dos formulários do painel após o login.
- [editor.css](../../services/frontend/src/styles/editor/layout/editor.css) — Dispõe campos de edição, caixas de seleção, grupos de campos e ações nos formulários editoriais.
- [navigation.css](../../services/frontend/src/styles/editor/layout/navigation.css) — Apresenta a navegação entre áreas e os cartões de coleções e ferramentas editoriais.
- [login.css](../../services/frontend/src/styles/editor/layout/login.css) — Organiza o caminho da página, a faixa ilustrada e o formulário de acesso da equipe.

### Ferramentas da equipe

- [index.ts](../../services/frontend/src/styles/editor/tools/index.ts) — Carrega os estilos das ferramentas editoriais de contas, pistas e transferência do acervo.
- [access.css](../../services/frontend/src/styles/editor/tools/access.css) — Organiza as políticas de acesso, o diretório de estudantes e o formulário de pistas em telas grandes e pequenas.
- [hints.css](../../services/frontend/src/styles/editor/tools/hints.css) — Apresenta o enunciado e a sequência de escrita das pistas em uma única folha.
- [transfer.css](../../services/frontend/src/styles/editor/tools/transfer.css) — Dispõe os cartões de importação e exportação, a escolha de arquivos e o progresso dos volumes.

## [home/](../../services/frontend/src/styles/home/)

- [index.ts](../../services/frontend/src/styles/home/index.ts) — Une os estilos da abertura ilustrada aos das seções de apresentação da página inicial.

### [home/about/](../../services/frontend/src/styles/home/about/)

- [index.ts](../../services/frontend/src/styles/home/about/index.ts) — Carrega cartões de estudo, apresentação do caderno, ilustração das dúvidas e itens do acordeão do início.
- [faq.css](../../services/frontend/src/styles/home/about/faq.css) — Posiciona a ilustração das perguntas frequentes.
- [notebook.css](../../services/frontend/src/styles/home/about/notebook.css) — Formata a chamada para o caderno, o botão de acesso e a folha ilustrada que demonstra os registros.
- [paths.css](../../services/frontend/src/styles/home/about/paths.css) — Distribui os cartões de caminhos de estudo e ajusta as cores, ilustrações e ações de cada cartão.
- [questions.css](../../services/frontend/src/styles/home/about/questions.css) — Desenha os itens de perguntas frequentes, seus ícones e os controles de abrir e fechar cada resposta.

### [home/landing/](../../services/frontend/src/styles/home/landing/)

- [index.ts](../../services/frontend/src/styles/home/landing/index.ts) — Carrega a grade de boas-vindas, o cartaz, suas animações e os ajustes para telas estreitas.
- [mobile.css](../../services/frontend/src/styles/home/landing/mobile.css) — Reposiciona o cartaz e redimensiona o título e os botões da abertura conforme a largura disponível.
- [motion.css](../../services/frontend/src/styles/home/landing/motion.css) — Anima a entrada do texto de boas-vindas e o assentamento da ilustração quando o visitante permite movimento.
- [poster.css](../../services/frontend/src/styles/home/landing/poster.css) — Monta o cartaz do início com moldura, a imagem interna e as duas decorações sobrepostas.
- [welcome.css](../../services/frontend/src/styles/home/landing/welcome.css) — Compõe a abertura do início com título, trecho em destaque, descrição e linha de ações.

## [notebook/](../../services/frontend/src/styles/notebook/)

- [index.ts](../../services/frontend/src/styles/notebook/index.ts) — Reúne os estilos da página do caderno, dos registros, do leitor offline e da adaptação móvel.

### [notebook/base/](../../services/frontend/src/styles/notebook/base/)

- [index.ts](../../services/frontend/src/styles/notebook/base/index.ts) — Carrega a folha que monta a base visual das páginas do caderno.
- [forms.css](../../services/frontend/src/styles/notebook/base/forms.css) — Define campos, botões de download e controles expansíveis usados em formulários do caderno.
- [frame.css](../../services/frontend/src/styles/notebook/base/frame.css) — Organiza caminho de navegação, barra de ferramentas, colunas e seções da biblioteca para download.
- [interaction.css](../../services/frontend/src/styles/notebook/base/interaction.css) — Restaura a cor de foco e a profundidade dos botões do caderno e da revisão ao interagir.
- [style.css](../../services/frontend/src/styles/notebook/base/style.css) — Importa a moldura e os controles do caderno e ajusta os painéis de aparelhos, revisão e downloads.

### [notebook/mobile/](../../services/frontend/src/styles/notebook/mobile/)

- [index.ts](../../services/frontend/src/styles/notebook/mobile/index.ts) — Acrescenta as adaptações das colunas, da barra de ferramentas e dos controles móveis do caderno.
- [forms.css](../../services/frontend/src/styles/notebook/mobile/forms.css) — Empilha o indicador de estado do caderno e aumenta a área do cabeçalho expansível em telas estreitas.
- [layout.css](../../services/frontend/src/styles/notebook/mobile/layout.css) — Ajusta a imagem de abertura, os downloads, a lista vazia e as colunas do caderno para tablet e celular.

### [notebook/reader/](../../services/frontend/src/styles/notebook/reader/)

- [index.ts](../../services/frontend/src/styles/notebook/reader/index.ts) — Carrega a página de leitura offline e os estilos do texto, dos exercícios e do material de apoio.
- [content.css](../../services/frontend/src/styles/notebook/reader/content.css) — Define o fluxo de parágrafos, tabelas, figuras e definições do material aberto no leitor sem rede.
- [exercise.css](../../services/frontend/src/styles/notebook/reader/exercise.css) — Organiza alternativas, campos de resposta e o botão desativado dos exercícios no leitor offline.
- [page.css](../../services/frontend/src/styles/notebook/reader/page.css) — Desenha a barra superior, a página de papel, os títulos e a coluna de leitura do material baixado.
- [support.css](../../services/frontend/src/styles/notebook/reader/support.css) — Distingue o material de apoio expansível, os blocos citados e a atribuição de fontes no leitor offline.

### [notebook/records/](../../services/frontend/src/styles/notebook/records/)

- [index.ts](../../services/frontend/src/styles/notebook/records/index.ts) — Carrega a apresentação do caderno vazio, a lista de registros e a confirmação de exclusão.
- [empty.css](../../services/frontend/src/styles/notebook/records/empty.css) — Compõe o estado vazio do caderno com ilustração, explicação e ações e reorganiza esses elementos no celular.
- [errors.css](../../services/frontend/src/styles/notebook/records/errors.css) — Compõe os totais por motivo, as ações de prática e a edição da classificação no caderno de erros.
- [list.css](../../services/frontend/src/styles/notebook/records/list.css) — Distribui os filtros e os cartões de registros do caderno, com ações e metadados adaptados a telas estreitas.
- [removal.css](../../services/frontend/src/styles/notebook/records/removal.css) — Estiliza o diálogo de confirmação de exclusão, o fundo sobreposto e sua animação de abertura.

## [practice/](../../services/frontend/src/styles/practice/)

- [index.ts](../../services/frontend/src/styles/practice/index.ts) — Carrega a entrada ordenada dos estilos de prática e, depois dela, as folhas da oficina de redação, que ficam com a palavra final sobre as próprias páginas.

### [practice/base/](../../services/frontend/src/styles/practice/base/)

- [index.ts](../../services/frontend/src/styles/practice/base/index.ts) — Agrupa a moldura das páginas de prática, o kit de classes compartilhado com a oficina e a leitura dos blocos de conteúdo.
- [frame.css](../../services/frontend/src/styles/practice/base/frame.css) — Ajusta o respiro da página, a abertura compacta, os títulos das janelas e o foco da região de resultados nas telas de prática.
- [kit.css](../../services/frontend/src/styles/practice/base/kit.css) — Mantém as classes de cartão, espaçamento, ações, coluna auxiliar e título de ferramenta usadas pelas questões e pela oficina de redação.
- [reading.css](../../services/frontend/src/styles/practice/base/reading.css) — Define com os tokens do tema as cores, citações, legendas e subitens do componente de leitura em todas as páginas de prática.

### [practice/catalog/](../../services/frontend/src/styles/practice/catalog/)

- [index.ts](../../services/frontend/src/styles/practice/catalog/index.ts) — Agrupa as listas de resultados, a ação de cada linha, os estados vazio e de carregamento e a paginação dos catálogos.
- [action.css](../../services/frontend/src/styles/practice/catalog/action.css) — Desenha a ação de abrir cada linha, que inverte as cores sob o ponteiro e no foco e vira uma tecla de ícone no celular.
- [lists.css](../../services/frontend/src/styles/practice/catalog/lists.css) — Enquadra as listas de cadernos, questões e propostas e alinha metadados, título e trecho de cada linha.
- [pager.css](../../services/frontend/src/styles/practice/catalog/pager.css) — Apresenta o total de resultados e as teclas de página, com a página atual em vídeo invertido e alvos de toque maiores no celular.
- [states.css](../../services/frontend/src/styles/practice/catalog/states.css) — Mostra o aviso de busca sem resultados, esmaece a lista durante o carregamento e escalona a entrada inicial das linhas.

### [practice/coaching/](../../services/frontend/src/styles/practice/coaching/)

- [index.ts](../../services/frontend/src/styles/practice/coaching/index.ts) — Agrupa as pistas progressivas, a classificação de erros e a resolução comentada da questão.
- [explanation.css](../../services/frontend/src/styles/practice/coaching/explanation.css) — Apresenta o gabarito, os passos, as partes e a justificativa da resolução comentada.
- [hints.css](../../services/frontend/src/styles/practice/coaching/hints.css) — Numera as pistas reveladas e expande cada nova pista com uma transição curta.
- [reason.css](../../services/frontend/src/styles/practice/coaching/reason.css) — Organiza os motivos do erro em opções com seleção invertida, foco visível e confirmação de salvamento.
- [solution.css](../../services/frontend/src/styles/practice/coaching/solution.css) — Desenha o cabeçalho expansível da resolução e o botão de conferir ou recolher, inclusive o rótulo curto do celular.

### [practice/controls/](../../services/frontend/src/styles/practice/controls/)

- [index.ts](../../services/frontend/src/styles/practice/controls/index.ts) — Agrupa o botão legado da oficina, os campos de formulário, os filtros de questões e a seleção de bancas.
- [boards.css](../../services/frontend/src/styles/practice/controls/boards.css) — Desenha as bancas como teclas alternáveis com marca animada, vídeo invertido na seleção e nomes extensos legíveis.
- [buttons.css](../../services/frontend/src/styles/practice/controls/buttons.css) — Reproduz o aspecto do botão compartilhado na classe `pr-button`, que a oficina de redação ainda usa.
- [filters.css](../../services/frontend/src/styles/practice/controls/filters.css) — Monta a grade dos filtros adicionais de questões e os estados aberto e fechado do grupo expansível.
- [forms.css](../../services/frontend/src/styles/practice/controls/forms.css) — Distribui os campos de busca e seleção dos catálogos, empilha os campos no celular e posiciona a seta dos seletores legados.

### [practice/desktop/](../../services/frontend/src/styles/practice/desktop/)

- [index.ts](../../services/frontend/src/styles/practice/desktop/index.ts) — Reúne os ajustes de computador das abas da oficina.
- [writing.css](../../services/frontend/src/styles/practice/desktop/writing.css) — Dimensiona as abas da oficina no computador com o espaçamento e a tipografia do tema.

### [practice/document/](../../services/frontend/src/styles/practice/document/)

- [index.ts](../../services/frontend/src/styles/practice/document/index.ts) — Carrega o material de apoio, a fonte da resolução e os painéis de comentários e fontes da oficina.
- [comments.css](../../services/frontend/src/styles/practice/document/comments.css) — Define com tokens o painel lateral dos modelos de redação, os comentários numerados e o controle que expande a leitura.
- [context.css](../../services/frontend/src/styles/practice/document/context.css) — Desenha o material de apoio da questão como documento expansível, com cabeçalho monoespaçado e citações destacadas.
- [publication.css](../../services/frontend/src/styles/practice/document/publication.css) — Organiza o alcance da referência e o link da fonte nas fichas de repertório expandidas.
- [source.css](../../services/frontend/src/styles/practice/document/source.css) — Formata as citações dos documentos de apoio e o link para a fonte da resolução.

### [practice/entry/](../../services/frontend/src/styles/practice/entry/)

- [index.ts](../../services/frontend/src/styles/practice/entry/index.ts) — Importa a folha que ordena a aplicação dos estilos de prática.
- [style.css](../../services/frontend/src/styles/practice/entry/style.css) — Define a ordem dos estilos de moldura, controles, catálogos, questão, resposta, orientação e simulado e das folhas compartilhadas com a oficina.

### [practice/material/](../../services/frontend/src/styles/practice/material/)

- [index.ts](../../services/frontend/src/styles/practice/material/index.ts) — Agrupa os estilos da atividade de redação, do rascunho e dos cartões e exemplos de repertório.
- [activity.css](../../services/frontend/src/styles/practice/material/activity.css) — Formata com tokens os títulos, os parágrafos e os passos numerados da atividade da oficina de redação.
- [draft.css](../../services/frontend/src/styles/practice/material/draft.css) — Organiza o rascunho de redação, posiciona o botão de salvar e oculta a área de estado quando não há mensagem.
- [examples.css](../../services/frontend/src/styles/practice/material/examples.css) — Apresenta os exemplos de uso de um repertório, os limites da referência e a ação de consultar a fonte.
- [reference.css](../../services/frontend/src/styles/practice/material/reference.css) — Desenha os cartões expansíveis do catálogo e organiza a ideia central, os exemplos e o alcance na ficha individual.

### [practice/mobile/](../../services/frontend/src/styles/practice/mobile/)

- [index.ts](../../services/frontend/src/styles/practice/mobile/index.ts) — Carrega os ajustes de celular das abas, do modelo e dos formulários da oficina.
- [writing.css](../../services/frontend/src/styles/practice/mobile/writing.css) — Empilha a grade do modelo, compacta as abas da oficina e ajusta títulos e ações de repertório em telas estreitas.

### [practice/outcome/](../../services/frontend/src/styles/practice/outcome/)

- [index.ts](../../services/frontend/src/styles/practice/outcome/index.ts) — Agrupa os totais e a correção por questão do resultado do simulado.
- [correction.css](../../services/frontend/src/styles/practice/outcome/correction.css) — Lista a correção de cada questão com a resposta, o gabarito em cor de acerto e o tempo, seguida da classificação do erro.
- [metrics.css](../../services/frontend/src/styles/practice/outcome/metrics.css) — Define os tons de cada desfecho e apresenta os totais de acertos, erros, omissões e alterações em painéis numéricos.

### [practice/question/](../../services/frontend/src/styles/practice/question/)

- [index.ts](../../services/frontend/src/styles/practice/question/index.ts) — Agrupa a identidade da questão, a folha de resolução, a coluna auxiliar e as alternativas.
- [choices.css](../../services/frontend/src/styles/practice/question/choices.css) — Desenha as alternativas como linhas com tecla de letra, destaque por transição ao marcar e foco visível.
- [identity.css](../../services/frontend/src/styles/practice/question/identity.css) — Representa a dificuldade por barras e cores, apresenta as etiquetas da abertura e organiza as colunas da página de questão.
- [reader.css](../../services/frontend/src/styles/practice/question/reader.css) — Espaça a folha de resolução e dimensiona o enunciado conforme a largura da tela.
- [sidebar.css](../../services/frontend/src/styles/practice/question/sidebar.css) — Distribui as anotações e o acesso ao caderno da prova na coluna fixa da questão.

### [practice/response/](../../services/frontend/src/styles/practice/response/)

- [index.ts](../../services/frontend/src/styles/practice/response/index.ts) — Carrega as ações de resposta, as cores da correção, o aviso de resultado e a somatória.
- [controls.css](../../services/frontend/src/styles/practice/response/controls.css) — Organiza o registro e a revisão da resposta, a autoavaliação discursiva e a expansão do resultado e do motivo do erro.
- [feedback.css](../../services/frontend/src/styles/practice/response/feedback.css) — Apresenta o resultado registrado com ícone, mensagem e gabarito nas cores de acerto, erro ou registro.
- [grade.css](../../services/frontend/src/styles/practice/response/grade.css) — Aplica as cores de acerto e erro às alternativas corrigidas e anima a entrada da indicação de gabarito.
- [sum.css](../../services/frontend/src/styles/practice/response/sum.css) — Enquadra as proposições de somatória e exibe a soma da seleção.

### [practice/setup/](../../services/frontend/src/styles/practice/setup/)

- [index.ts](../../services/frontend/src/styles/practice/setup/index.ts) — Reúne os estilos do formulário de simulado, dos ajustes numéricos e do interruptor de tempo.
- [form.css](../../services/frontend/src/styles/practice/setup/form.css) — Divide o formulário de simulado em filtros e plano, posiciona o guia de regras e empilha as colunas no celular.
- [timer.css](../../services/frontend/src/styles/practice/setup/timer.css) — Alinha o interruptor de tempo livre ao rótulo e mantém o controle nativo em cores forçadas.
- [quantity.css](../../services/frontend/src/styles/practice/setup/quantity.css) — Dimensiona os ajustes de questões e minutos como teclas, distinguindo foco, ponteiro e limite atingido.

### [practice/simulation/](../../services/frontend/src/styles/practice/simulation/)

- [index.ts](../../services/frontend/src/styles/practice/simulation/index.ts) — Agrupa o caderno do simulado, o progresso, as teclas de questão e o carregamento.
- [keys.css](../../services/frontend/src/styles/practice/simulation/keys.css) — Desenha as teclas de questão com os estados de atual, respondida e pressionada.
- [loading.css](../../services/frontend/src/styles/practice/simulation/loading.css) — Mostra blocos de carregamento discretos enquanto o caderno e a questão são preparados.
- [navigation.css](../../services/frontend/src/styles/practice/simulation/navigation.css) — Mantém o progresso e o relógio do simulado visíveis no computador durante a rolagem.
- [session.css](../../services/frontend/src/styles/practice/simulation/session.css) — Organiza a folha de questão, a paginação e a entrega, compacta a abertura durante a prova e anima a troca de etapas.

### [practice/writing/](../../services/frontend/src/styles/practice/writing/)

- [index.ts](../../services/frontend/src/styles/practice/writing/index.ts) — Reúne os estilos da navegação da oficina, da proposta, dos blocos de leitura e do modelo comentado.
- [essay.css](../../services/frontend/src/styles/practice/writing/essay.css) — Diagrama os textos de apoio da proposta, as citações e os créditos das figuras junto ao cabeçalho de redação.
- [model.css](../../services/frontend/src/styles/practice/writing/model.css) — Dispõe o texto do modelo de redação e a coluna de comentários numerados e fontes.
- [reading.css](../../services/frontend/src/styles/practice/writing/reading.css) — Formata o conteúdo de leitura usado na prática, incluindo citações, figuras com legenda e subitens.
- [sections.css](../../services/frontend/src/styles/practice/writing/sections.css) — Desenha a navegação entre propostas, modelos e repertórios com ícone, contagem e destaque da aba atual.

## [search/](../../services/frontend/src/styles/search/)

- [index.ts](../../services/frontend/src/styles/search/index.ts) — Carrega o menu de sugestões, os filtros da página e os cartões de resultado.
- [page.css](../../services/frontend/src/styles/search/page.css) — Distribui o formulário da página de busca e seus campos e muda o alinhamento dos filtros no celular.
- [results.css](../../services/frontend/src/styles/search/results.css) — Organiza resultados por grupo e diferencia os cartões de questão, inclusive nos estados de foco e pressão.
- [suggestions.css](../../services/frontend/src/styles/search/suggestions.css) — Abre as sugestões em uma janela com sombra rígida, destaca a opção ativa em vídeo invertido e dá acesso a todos os resultados.

## [study/](../../services/frontend/src/styles/study/)

- [index.ts](../../services/frontend/src/styles/study/index.ts) — Carrega a base de estudo, os catálogos e o leitor. Aplica depois as folhas de prática, exemplos e exercícios e encerra com a seção de método.

### [study/base/](../../services/frontend/src/styles/study/base/)

- [index.ts](../../services/frontend/src/styles/study/base/index.ts) — Carrega a moldura das páginas de estudo e seus controles compartilhados.
- [assets.ts](../../services/frontend/src/styles/study/base/assets.ts) — Declara as importações de arquivos CSS para o TypeScript no módulo de estilos de estudo.
- [controls.css](../../services/frontend/src/styles/study/base/controls.css) — Define botões, cartões acionáveis, foco por teclado e transições dos controles de estudo.
- [shell.css](../../services/frontend/src/styles/study/base/shell.css) — Monta a página de estudo, o caminho de navegação e os banners de abertura dos cursos e treinos.

### [study/catalog/](../../services/frontend/src/styles/study/catalog/)

- [index.ts](../../services/frontend/src/styles/study/catalog/index.ts) — Carrega grades da biblioteca, etapas do curso, catálogo de treinos e listas de resultados.
- [course.css](../../services/frontend/src/styles/study/catalog/course.css) — Estiliza o diretório de etapas do curso e indica quais grupos de aulas estão abertos.
- [library.css](../../services/frontend/src/styles/study/catalog/library.css) — Distribui cartões de áreas e disciplinas e destaca a área da biblioteca selecionada.
- [results.css](../../services/frontend/src/styles/study/catalog/results.css) — Formata as linhas de aula e estratégia, seus metadados, a ação de abrir e o agrupamento em módulos.
- [training.css](../../services/frontend/src/styles/study/catalog/training.css) — Desenha os cartões de trilha, o acesso às estratégias e os indicadores de progresso de treino.

### [study/content/](../../services/frontend/src/styles/study/content/)

- [index.ts](../../services/frontend/src/styles/study/content/index.ts) — Carrega a folha de leitura, os materiais expansíveis, os diagramas e os suplementos das aulas.
- [illustrations.css](../../services/frontend/src/styles/study/content/illustrations.css) — Desenha os diagramas de frações e de divisão polinomial e adapta as ilustrações à impressão e ao celular.
- [material.css](../../services/frontend/src/styles/study/content/material.css) — Estiliza tabelas de leitura, com cabeçalhos em destaque e largura adaptada ao conteúdo, listas de definições e painéis expansíveis.
- [paper.css](../../services/frontend/src/styles/study/content/paper.css) — Define a largura e a hierarquia tipográfica da página de leitura e os níveis de tamanho de texto do leitor.
- [supplements.css](../../services/frontend/src/styles/study/content/supplements.css) — Organiza fichas de fórmulas e conceitos e separa as equações dentro do material complementar.

### [study/examples/](../../services/frontend/src/styles/study/examples/)

- [index.ts](../../services/frontend/src/styles/study/examples/index.ts) — Reúne o cabeçalho e o conteúdo dos cartões de exemplo e o painel com a solução.
- [card.css](../../services/frontend/src/styles/study/examples/card.css) — Formata o enunciado, as citações, o acesso à questão e as notas de apoio de um exemplo resolvido.
- [header.css](../../services/frontend/src/styles/study/examples/header.css) — Alinha título, ícone e ação no cabeçalho dos exemplos, com quebra de linha no celular.
- [solution.css](../../services/frontend/src/styles/study/examples/solution.css) — Distingue os rótulos da solução aberta e fechada e alinha a numeração às fórmulas e à explicação.
- [worked.css](../../services/frontend/src/styles/study/examples/worked.css) — Formata o exemplo guiado, os passos de resolução e as etapas selecionáveis do laboratório da aula.

### [study/exercises/](../../services/frontend/src/styles/study/exercises/)

- [index.ts](../../services/frontend/src/styles/study/exercises/index.ts) — Carrega o enunciado de exercício, as anotações e a apresentação do retorno após a atividade.
- [feedback.css](../../services/frontend/src/styles/study/exercises/feedback.css) — Indica a abertura do retorno do exercício e alterna o rótulo e a direção da seta.
- [notes.css](../../services/frontend/src/styles/study/exercises/notes.css) — Organiza o campo de anotação do exercício, o botão de salvar e o estado desativado.
- [application.css](../../services/frontend/src/styles/study/exercises/application.css) — Apresenta a questão de vestibular associada ao fim dos exercícios da aula.
- [task.css](../../services/frontend/src/styles/study/exercises/task.css) — Dispõe o título, a identificação e os blocos de enunciado de cada exercício do leitor.

### [study/navigation/](../../services/frontend/src/styles/study/navigation/)

- [index.ts](../../services/frontend/src/styles/study/navigation/index.ts) — Carrega o layout do leitor, a sequência de aulas, as abas de modo e o menu de opções.
- [frame.css](../../services/frontend/src/styles/study/navigation/frame.css) — Distribui o cabeçalho e as colunas de navegação e leitura e os reorganiza em telas estreitas.
- [menu.css](../../services/frontend/src/styles/study/navigation/menu.css) — Estiliza as opções de tamanho de texto e os links do sumário do leitor, inclusive no celular.
- [sequence.css](../../services/frontend/src/styles/study/navigation/sequence.css) — Apresenta as etapas e as aulas na sequência de estudo e distingue o item atual e os grupos expansíveis.
- [toolbar.css](../../services/frontend/src/styles/study/navigation/toolbar.css) — Posiciona as abas e os controles de tamanho de texto em cada largura da leitura.

### [study/practice/](../../services/frontend/src/styles/study/practice/)

- [index.ts](../../services/frontend/src/styles/study/practice/index.ts) — Carrega os estilos de aferições, revisão rápida e atividades interativas da aula.
- [assessment.css](../../services/frontend/src/styles/study/practice/assessment.css) — Estiliza o formulário de aferição da aula, suas alternativas, o botão de ação e o retorno da atividade.
- [pilots.css](../../services/frontend/src/styles/study/practice/pilots.css) — Compõe campos de entrada, opções, tabelas e controles dos exercícios interativos, incluindo o circuito.
- [quick.css](../../services/frontend/src/styles/study/practice/quick.css) — Formata o cartão de revisão rápida da aula, os marcos e as ações para continuar os estudos.

## [ui/](../../services/frontend/src/styles/ui/)

- [index.ts](../../services/frontend/src/styles/ui/index.ts) — Abre a cascata com os tokens, a base do documento, os controles, as superfícies, a página, o cabeçalho, o rodapé e as interações, antes das folhas de cada área.

### [ui/tokens/](../../services/frontend/src/styles/ui/tokens/)

- [index.ts](../../services/frontend/src/styles/ui/tokens/index.ts) — Carrega os tokens de cor, tipografia, espaço e movimento antes de qualquer regra que os consome.
- [color.css](../../services/frontend/src/styles/ui/tokens/color.css) — Define as superfícies azul-carvão, as linhas, os textos, a escala de azul, os estados e a cor de cada área de estudo exposta por `data-area`.
- [type.css](../../services/frontend/src/styles/ui/tokens/type.css) — Declara as famílias IBM Plex Sans, IBM Plex Mono e Jersey 15 e a escala tipográfica, com títulos em múltiplos de 27 px.
- [space.css](../../services/frontend/src/styles/ui/tokens/space.css) — Fixa espaçamentos, raios, largura da página, alturas de controle, relevos de tecla e de janela e o padrão pontilhado das transições.
- [motion.css](../../services/frontend/src/styles/ui/tokens/motion.css) — Centraliza curvas e durações e zera todas as durações quando a pessoa prefere movimento reduzido.

### [ui/document/](../../services/frontend/src/styles/ui/document/)

- [index.ts](../../services/frontend/src/styles/ui/document/index.ts) — Carrega as fontes, os estilos básicos, os recursos de acessibilidade e as transições de página.
- [fonts.css](../../services/frontend/src/styles/ui/document/fonts.css) — Registra as fontes locais IBM Plex Sans normal e itálica, IBM Plex Mono e Jersey 15 com troca imediata e intervalos Unicode latinos.
- [base.css](../../services/frontend/src/styles/ui/document/base.css) — Aplica o tema escuro ao documento, a hierarquia dos títulos, os links, a seleção de texto e a largura do conteúdo.
- [access.css](../../services/frontend/src/styles/ui/document/access.css) — Exibe o salto para o conteúdo, desenha o foco âmbar, oferece o texto apenas para leitores de tela e adapta o modo de cores forçadas.
- [motion.css](../../services/frontend/src/styles/ui/document/motion.css) — Define as transições entre documentos, a chegada direcional das seções, a faixa segmentada de carregamento e os quadros-chave compartilhados.

### [ui/controls/](../../services/frontend/src/styles/ui/controls/)

- [index.ts](../../services/frontend/src/styles/ui/controls/index.ts) — Carrega botões, campos, escolhas e etiquetas compartilhados.
- [button.css](../../services/frontend/src/styles/ui/controls/button.css) — Desenha o botão em relevo de tecla e suas variantes principal, discreta, de perigo e compacta, com pressão que dispensa o deslocamento no movimento reduzido.
- [field.css](../../services/frontend/src/styles/ui/controls/field.css) — Dá aos campos, seletores e áreas de texto o aspecto de poço rebaixado, com rótulos, dicas e estados inválido e desativado.
- [choice.css](../../services/frontend/src/styles/ui/controls/choice.css) — Redesenha caixas de seleção, opções e interruptores com marca pixelada e transições de estado.
- [tag.css](../../services/frontend/src/styles/ui/controls/tag.css) — Define etiquetas, indicadores de área, teclas, grupos de ações e rótulos de apoio.

### [ui/surfaces/](../../services/frontend/src/styles/ui/surfaces/)

- [index.ts](../../services/frontend/src/styles/ui/surfaces/index.ts) — Carrega painéis, sobreposições, tabelas e mensagens de estado.
- [panel.css](../../services/frontend/src/styles/ui/surfaces/panel.css) — Define painéis, janelas com barra de título e cartões que se erguem com sombra rígida ao receber o ponteiro.
- [overlay.css](../../services/frontend/src/styles/ui/surfaces/overlay.css) — Anima a entrada e a saída das janelas modais e do fundo pontilhado e estiliza as dicas flutuantes.
- [table.css](../../services/frontend/src/styles/ui/surfaces/table.css) — Organiza tabelas densas, listas com divisórias e linhas de metadados em fonte monoespaçada.
- [feedback.css](../../services/frontend/src/styles/ui/surfaces/feedback.css) — Desenha barras de progresso segmentadas, esqueletos de carregamento, avisos por tom e reticências animadas.

### [ui/page/](../../services/frontend/src/styles/ui/page/)

- [index.ts](../../services/frontend/src/styles/ui/page/index.ts) — Carrega o layout, a abertura das páginas, o conteúdo rico e os estados vazios e de erro.
- [layout.css](../../services/frontend/src/styles/ui/page/layout.css) — Oferece pilhas, grades, divisão com coluna lateral, cabeçalhos de seção e colunas fixas.
- [frame.css](../../services/frontend/src/styles/ui/page/frame.css) — Compõe o caminho da página e a abertura com indicador de área, título pixelado, descrição e arte em janela.
- [content.css](../../services/frontend/src/styles/ui/page/content.css) — Apresenta o conteúdo rico com listas, citações, código, tabelas, fórmulas KaTeX e figuras sobre papel claro.
- [states.css](../../services/frontend/src/styles/ui/page/states.css) — Centraliza os estados vazios, as páginas de erro, a nitidez das ilustrações e a entrada escalonada de itens.

### [ui/footer/](../../services/frontend/src/styles/ui/footer/)

- [index.ts](../../services/frontend/src/styles/ui/footer/index.ts) — Carrega os estilos do rodapé.
- [bar.css](../../services/frontend/src/styles/ui/footer/bar.css) — Abre o rodapé com uma transição pontilhada e organiza a marca e os links em uma linha ou em duas colunas.
- [credits.css](../../services/frontend/src/styles/ui/footer/credits.css) — Ancora o painel de créditos ao botão e anima sua abertura e seu fechamento.

### [ui/header/](../../services/frontend/src/styles/ui/header/)

- [index.ts](../../services/frontend/src/styles/ui/header/index.ts) — Carrega a faixa da marca, as abas, o menu móvel e o campo de busca.
- [bar.css](../../services/frontend/src/styles/ui/header/bar.css) — Distribui marca, busca e atalhos pessoais na primeira faixa e reduz os atalhos ao caderno nas telas estreitas.
- [tabs.css](../../services/frontend/src/styles/ui/header/tabs.css) — Desenha as abas e a marca de seleção em vídeo invertido que desliza até o destino durante a navegação.
- [menu.css](../../services/frontend/src/styles/ui/header/menu.css) — Converte a faixa de seções em um painel expansível controlado pelo botão **Menu** nas telas estreitas.
- [search.css](../../services/frontend/src/styles/ui/header/search.css) — Apresenta a busca como um prompt rebaixado com atalho de teclado, lupa e o acesso de entrada do acervo restrito.

### [ui/interaction/](../../services/frontend/src/styles/ui/interaction/)

- [index.ts](../../services/frontend/src/styles/ui/interaction/index.ts) — Carrega os painéis expansíveis, a ação de limpar filtros e os avisos transitórios.
- [disclosure.css](../../services/frontend/src/styles/ui/interaction/disclosure.css) — Anima os painéis nativos nos dois sentidos e retira o conteúdo do percurso do teclado assim que a seção fecha.
- [filters.css](../../services/frontend/src/styles/ui/interaction/filters.css) — Mostra a ação de limpar ao detectar campos ativos ou rascunhos, anima sua entrada e respeita a preferência de movimento reduzido.
- [toast.css](../../services/frontend/src/styles/ui/interaction/toast.css) — Posiciona o aviso transitório em janela com faixa de tom, contagem visual do tempo e saída lateral.
