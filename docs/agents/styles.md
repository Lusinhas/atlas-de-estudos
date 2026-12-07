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

- [index.ts](../../services/frontend/src/styles/documentation/index.ts) — Carrega a moldura da página de documentação, as operações e os esquemas do Swagger, depois da folha própria do leitor.

### [documentation/frame/](../../services/frontend/src/styles/documentation/frame/)

- [index.ts](../../services/frontend/src/styles/documentation/frame/index.ts) — Reúne a página, o bloco de informações e os campos do Swagger.
- [layout.css](../../services/frontend/src/styles/documentation/frame/layout.css) — Troca o fundo da base escura do Swagger pelo do Atlas, aplica as fontes de texto e de dados e o foco âmbar.
- [info.css](../../services/frontend/src/styles/documentation/frame/info.css) — Desenha o título pixelado, as etiquetas de versão e a descrição do contrato em um painel.
- [fields.css](../../services/frontend/src/styles/documentation/frame/fields.css) — Ajusta servidores, seletores, campos e filtro por tag aos poços do Atlas, inclusive no celular.

### [documentation/operations/](../../services/frontend/src/styles/documentation/operations/)

- [index.ts](../../services/frontend/src/styles/documentation/operations/index.ts) — Reúne grupos, operações, parâmetros e respostas.
- [tags.css](../../services/frontend/src/styles/documentation/operations/tags.css) — Apresenta cada tag em uma janela com passagem do ponteiro e botões de abertura com área de toque ampla.
- [summary.css](../../services/frontend/src/styles/documentation/operations/summary.css) — Marca cada operação com a cor do método e organiza método, caminho e descrição do resumo.
- [params.css](../../services/frontend/src/styles/documentation/operations/params.css) — Converte os cabeçalhos de seção em faixas de rótulo e estiliza descrições e tabelas de parâmetros.
- [responses.css](../../services/frontend/src/styles/documentation/operations/responses.css) — Fixa as colunas das respostas e as empilha no celular para manter os links dentro da tela.

### [documentation/schemas/](../../services/frontend/src/styles/documentation/schemas/)

- [index.ts](../../services/frontend/src/styles/documentation/schemas/index.ts) — Reúne exemplos e esquemas do contrato.
- [examples.css](../../services/frontend/src/styles/documentation/schemas/examples.css) — Ajusta abas de exemplo, blocos de código sobre o fundo do Atlas e botões de cópia.
- [models.css](../../services/frontend/src/styles/documentation/schemas/models.css) — Apresenta a seção de esquemas em janela e cada modelo JSON Schema em um poço com tipos e restrições.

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

- [index.ts](../../services/frontend/src/styles/editor/index.ts) — Carrega a moldura da área editorial, o painel inicial, as coleções, os formulários, as ferramentas e a transferência.

### [editor/shell/](../../services/frontend/src/styles/editor/shell/)

- [index.ts](../../services/frontend/src/styles/editor/shell/index.ts) — Reúne a grade da área editorial, a navegação lateral e a conta.
- [console.css](../../services/frontend/src/styles/editor/shell/console.css) — Dispõe a coluna fixa e o conteúdo, mantém a coluna parada nas transições de página e reorganiza tudo abaixo de 960 px.
- [nav.css](../../services/frontend/src/styles/editor/shell/nav.css) — Apresenta o título, os grupos e os links da navegação com passagem do ponteiro e pressão.
- [rail.css](../../services/frontend/src/styles/editor/shell/rail.css) — Desenha a área atual em vídeo invertido, desliza o indicador entre áreas e transforma a navegação em faixa rolável no celular.
- [account.css](../../services/frontend/src/styles/editor/shell/account.css) — Mostra o resumo da conta com avatar e seta giratória e as ações de senha e saída.

### [editor/home/](../../services/frontend/src/styles/editor/home/)

- [index.ts](../../services/frontend/src/styles/editor/home/index.ts) — Reúne o acesso da equipe e o painel inicial.
- [login.css](../../services/frontend/src/styles/editor/home/login.css) — Apresenta o painel de entrada com medida de leitura, sombra rígida e entrada animada.
- [directory.css](../../services/frontend/src/styles/editor/home/directory.css) — Distribui as coleções em quatro, duas ou uma coluna e as ferramentas em cartões compactos.
- [cards.css](../../services/frontend/src/styles/editor/home/cards.css) — Pinta o ícone de cada coleção com a cor da área e desloca a seta ao passar o ponteiro.
- [panel.css](../../services/frontend/src/styles/editor/home/panel.css) — Organiza a conta editorial do painel inicial e o formulário de troca de senha em duas colunas.

### [editor/records/](../../services/frontend/src/styles/editor/records/)

- [index.ts](../../services/frontend/src/styles/editor/records/index.ts) — Reúne a busca, o cadastro rápido e as linhas das coleções.
- [toolbar.css](../../services/frontend/src/styles/editor/records/toolbar.css) — Dispõe a busca de registros, a paginação centrada e o estado vazio tracejado.
- [utility.css](../../services/frontend/src/styles/editor/records/utility.css) — Apresenta o cadastro de instituições e o envio de arquivos em um painel expansível.
- [rows.css](../../services/frontend/src/styles/editor/records/rows.css) — Desenha as linhas de registro com metadados na cor da área, título e trecho limitado a duas linhas.
- [parts.css](../../services/frontend/src/styles/editor/records/parts.css) — Alinha etiquetas de situação, ação de edição e miniaturas e reorganiza a linha no celular.

### [editor/form/](../../services/frontend/src/styles/editor/form/)

- [index.ts](../../services/frontend/src/styles/editor/form/index.ts) — Reúne os controles, as alternativas, a grade e a coluna de ações do formulário.
- [controls.css](../../services/frontend/src/styles/editor/form/controls.css) — Define a grade dos formulários editoriais, os rótulos de dados, os identificadores em fonte mono e os campos de arquivo.
- [choices.css](../../services/frontend/src/styles/editor/form/choices.css) — Apresenta as alternativas com a letra em tecla destacada quando o campo recebe foco.
- [layout.css](../../services/frontend/src/styles/editor/form/layout.css) — Distribui os campos em seis colunas, fixa a coluna de ações e ajusta a janela de exclusão.
- [side.css](../../services/frontend/src/styles/editor/form/side.css) — Organiza situação, ações e aviso de conflito com a versão remota do registro.

### [editor/tools/](../../services/frontend/src/styles/editor/tools/)

- [index.ts](../../services/frontend/src/styles/editor/tools/index.ts) — Reúne contas, pistas e auditoria.
- [access.css](../../services/frontend/src/styles/editor/tools/access.css) — Organiza políticas de acesso, criação de contas e a lista de estudantes com edição expansível.
- [hints.css](../../services/frontend/src/styles/editor/tools/hints.css) — Mostra o enunciado fixo ao lado das pistas numeradas e o aviso da versão atual.
- [audit.css](../../services/frontend/src/styles/editor/tools/audit.css) — Apresenta o histórico em tabela de colunas fixas, com cabeçalho destacado e identificadores em mono numa só linha, inclusive no celular.

### [editor/transfer/](../../services/frontend/src/styles/editor/transfer/)

- [index.ts](../../services/frontend/src/styles/editor/transfer/index.ts) — Reúne importação e exportação do acervo.
- [import.css](../../services/frontend/src/styles/editor/transfer/import.css) — Dispõe as duas janelas e a área tracejada de escolha de arquivos com foco e estado desativado.
- [export.css](../../services/frontend/src/styles/editor/transfer/export.css) — Expande os volumes com transição, troca o rótulo do botão e acompanha o progresso da importação.

## [home/](../../services/frontend/src/styles/home/)

- [index.ts](../../services/frontend/src/styles/home/index.ts) — Une os estilos da abertura do início aos das seções de apresentação.

### [home/about/](../../services/frontend/src/styles/home/about/)

- [index.ts](../../services/frontend/src/styles/home/about/index.ts) — Carrega a faixa de papel do caderno, sua folha de registros, a coluna das dúvidas e os itens do acordeão.
- [notebook.css](../../services/frontend/src/styles/home/about/notebook.css) — Monta a faixa clara com bordas pontilhadas, o anel de foco azul sobre o papel e a chamada para o caderno.
- [sheet.css](../../services/frontend/src/styles/home/about/sheet.css) — Desenha a folha "No seu caderno" como janela clara com sombra rígida e ícones em teclas azuis.
- [faq.css](../../services/frontend/src/styles/home/about/faq.css) — Distribui o título "Sobre o Atlas" e a arte pixelada fixa ao lado das perguntas frequentes.
- [items.css](../../services/frontend/src/styles/home/about/items.css) — Estiliza cada pergunta frequente com ícone, seta giratória, passagem do ponteiro e resposta recuada.

### [home/landing/](../../services/frontend/src/styles/home/landing/)

- [index.ts](../../services/frontend/src/styles/home/landing/index.ts) — Carrega a abertura, a tela pixelada, os caminhos de estudo e as animações de entrada.
- [welcome.css](../../services/frontend/src/styles/home/landing/welcome.css) — Compõe a abertura com fundo pontilhado, sinal de área, título com cursor, descrição, ações e dica de teclado.
- [screen.css](../../services/frontend/src/styles/home/landing/screen.css) — Enquadra a ilustração do estudante em uma tela pontilhada com sombra rígida, em três ou duas vezes o tamanho original.
- [paths.css](../../services/frontend/src/styles/home/landing/paths.css) — Distribui os cartões de caminho com arte, cor de área e ação, em três colunas ou em linhas nas telas estreitas.
- [motion.css](../../services/frontend/src/styles/home/landing/motion.css) — Faz o texto subir em sequência, revela a arte em faixas e pisca o cursor quatro vezes quando o movimento é permitido.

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

- [index.ts](../../services/frontend/src/styles/practice/index.ts) — Encaminha o carregamento dos estilos de provas, questões, simulados e redação para a entrada de CSS de prática.

### [practice/base/](../../services/frontend/src/styles/practice/base/)

- [index.ts](../../services/frontend/src/styles/practice/base/index.ts) — Agrupa a moldura das páginas de prática, os banners, as linhas de catálogo e o indicador de dificuldade.
- [badge.css](../../services/frontend/src/styles/practice/base/badge.css) — Representa a dificuldade da questão por cores e barras de alturas diferentes.
- [banner.css](../../services/frontend/src/styles/practice/base/banner.css) — Compõe a faixa de abertura das páginas de prática com título, descrição e painel ilustrado.
- [frame.css](../../services/frontend/src/styles/practice/base/frame.css) — Define a largura das páginas de prática, os divisores de seção, a moldura dos cartões e o alinhamento das ações.
- [lists.css](../../services/frontend/src/styles/practice/base/lists.css) — Alinha título, metadados, trecho e botão em cada linha de resultado de provas, questões e redações.

### [practice/coaching/](../../services/frontend/src/styles/practice/coaching/)

- [index.ts](../../services/frontend/src/styles/practice/coaching/index.ts) — Agrupa os estilos das pistas progressivas e da classificação de erros.
- [hints.css](../../services/frontend/src/styles/practice/coaching/hints.css) — Diferencia o cabeçalho de pistas, numera os itens revelados e alinha o botão da próxima pista.
- [reason.css](../../services/frontend/src/styles/practice/coaching/reason.css) — Organiza os motivos em opções de rádio, destaca foco e seleção e posiciona a confirmação de salvamento.

### [practice/controls/](../../services/frontend/src/styles/practice/controls/)

- [index.ts](../../services/frontend/src/styles/practice/controls/index.ts) — Agrupa os botões e paginadores, os campos de formulário, os filtros de questões e a seleção de bancas.
- [boards.css](../../services/frontend/src/styles/practice/controls/boards.css) — Separa a seleção de instituições da busca do arquivo, indica as opções ativas e mantém os nomes extensos legíveis.
- [buttons.css](../../services/frontend/src/styles/practice/controls/buttons.css) — Estiliza as ações principais, os botões desativados e os controles de página das listagens de prática.
- [filters.css](../../services/frontend/src/styles/practice/controls/filters.css) — Monta a grade dos filtros de questões e diferencia o estado aberto ou fechado dos grupos expansíveis.
- [forms.css](../../services/frontend/src/styles/practice/controls/forms.css) — Distribui campos de busca e seleção e define dimensões, bordas e tipografia dos controles de formulário.

### [practice/desktop/](../../services/frontend/src/styles/practice/desktop/)

- [index.ts](../../services/frontend/src/styles/practice/desktop/index.ts) — Reúne os ajustes para desktop dos formulários de prática, das abas da oficina e do arquivo de provas.
- [frame.css](../../services/frontend/src/styles/practice/desktop/frame.css) — Dimensiona a arte dos banners e as colunas de busca, seleção e filtros de prática no desktop.
- [writing.css](../../services/frontend/src/styles/practice/desktop/writing.css) — Dimensiona as abas da oficina no desktop e destaca a seção atual por fundo, borda e sombra.

### [practice/document/](../../services/frontend/src/styles/practice/document/)

- [index.ts](../../services/frontend/src/styles/practice/document/index.ts) — Carrega a apresentação dos documentos de apoio ao enunciado.
- [comments.css](../../services/frontend/src/styles/practice/document/comments.css) — Define o painel lateral dos modelos de redação, os comentários numerados e os estados do controle que expande a leitura.
- [context.css](../../services/frontend/src/styles/practice/document/context.css) — Desenha o material de apoio da questão, destaca o controle de abrir e recolher e formata as citações do enunciado.
- [publication.css](../../services/frontend/src/styles/practice/document/publication.css) — Organiza o alcance da referência, o domínio da fonte e seu link nas fichas de repertório expandidas.
- [source.css](../../services/frontend/src/styles/practice/document/source.css) — Alinha o link da fonte da resolução, o documento, o nome da banca e a indicação de abertura externa.

### [practice/entry/](../../services/frontend/src/styles/practice/entry/)

- [index.ts](../../services/frontend/src/styles/practice/entry/index.ts) — Importa a folha que ordena a aplicação de todos os estilos de prática.
- [style.css](../../services/frontend/src/styles/practice/entry/style.css) — Define a ordem dos estilos de páginas, controles, documentos, respostas e ajustes de tela nas áreas de prática.

### [practice/material/](../../services/frontend/src/styles/practice/material/)

- [index.ts](../../services/frontend/src/styles/practice/material/index.ts) — Agrupa os estilos da atividade de redação, do rascunho e dos cartões e exemplos de repertório.
- [activity.css](../../services/frontend/src/styles/practice/material/activity.css) — Formata os títulos, os parágrafos e os passos numerados da atividade da oficina de redação.
- [draft.css](../../services/frontend/src/styles/practice/material/draft.css) — Organiza o rascunho de redação, posiciona o botão de salvar e oculta a área de estado quando não há mensagem.
- [examples.css](../../services/frontend/src/styles/practice/material/examples.css) — Apresenta os exemplos de uso de um repertório, os limites da referência e a ação de consultar a fonte.
- [reference.css](../../services/frontend/src/styles/practice/material/reference.css) — Desenha os cartões expansíveis do catálogo e organiza a ideia central, os exemplos e o alcance na ficha individual.

### [practice/mobile/](../../services/frontend/src/styles/practice/mobile/)

- [index.ts](../../services/frontend/src/styles/practice/mobile/index.ts) — Carrega as adaptações de banners, formulários, listas e leitores de prática para celular.
- [banner.css](../../services/frontend/src/styles/practice/mobile/banner.css) — Empilha a ilustração e o texto dos banners de prática e compacta as abas de redação em telas estreitas.
- [catalog.css](../../services/frontend/src/styles/practice/mobile/catalog.css) — Empilha campos e resultados do catálogo e transforma as colunas de questões e modelos em uma coluna.
- [reader.css](../../services/frontend/src/styles/practice/mobile/reader.css) — Redimensiona o cabeçalho da questão, alternativas e legendas e limita as linhas da prévia nos cartões.

### [practice/question/](../../services/frontend/src/styles/practice/question/)

- [index.ts](../../services/frontend/src/styles/practice/question/index.ts) — Agrupa a identidade da questão, o painel de resolução, a coluna auxiliar e as opções de resposta.
- [choices.css](../../services/frontend/src/styles/practice/question/choices.css) — Desenha as alternativas e assertivas de somatória e anima o destaque da opção marcada.
- [identity.css](../../services/frontend/src/styles/practice/question/identity.css) — Apresenta o número da questão, a banca, o ano, a fase e a linha de metadados no cabeçalho.
- [reader.css](../../services/frontend/src/styles/practice/question/reader.css) — Posiciona o painel de resolução e formata o título com lápis, o enunciado, as citações e as legendas de figura.
- [sidebar.css](../../services/frontend/src/styles/practice/question/sidebar.css) — Distribui as anotações, o acesso ao caderno da prova e os estados dos botões na coluna auxiliar.

### [practice/response/](../../services/frontend/src/styles/practice/response/)

- [index.ts](../../services/frontend/src/styles/practice/response/index.ts) — Carrega os estados de resposta, a correção, a explicação do gabarito e o controle de revelar a resolução.
- [controls.css](../../services/frontend/src/styles/practice/response/controls.css) — Define os estados de pressão do registro e da revisão da resposta e anima a expansão do resultado e da classificação do erro.
- [explanation.css](../../services/frontend/src/styles/practice/response/explanation.css) — Apresenta o gabarito, o texto da explicação e o rodapé com acesso à fonte da resolução.
- [grade.css](../../services/frontend/src/styles/practice/response/grade.css) — Define as cores de acerto e erro que as alternativas e a correção compartilham e destaca o resumo das escolhas.
- [solution.css](../../services/frontend/src/styles/practice/response/solution.css) — Desenha o cabeçalho expansível de resolução e seu botão de abrir ou recolher, inclusive a versão compacta.

### [practice/setup/](../../services/frontend/src/styles/practice/setup/)

- [index.ts](../../services/frontend/src/styles/practice/setup/index.ts) — Reúne os estilos do formulário de simulado e dos ajustes numéricos.
- [form.css](../../services/frontend/src/styles/practice/setup/form.css) — Compacta a identificação do simulado e alinha os filtros de acervo e o botão de início em cada largura.
- [timer.css](../../services/frontend/src/styles/practice/setup/timer.css) — Apresenta o interruptor do cronômetro, o foco por teclado e as preferências de acessibilidade.
- [quantity.css](../../services/frontend/src/styles/practice/setup/quantity.css) — Dimensiona o valor e os botões de ajuste de questões e minutos, distinguindo foco, ponteiro e limite atingido.

### [practice/simulation/](../../services/frontend/src/styles/practice/simulation/)

- [index.ts](../../services/frontend/src/styles/practice/simulation/index.ts) — Agrupa o progresso, a leitura da prova e a correção do simulado.
- [navigation.css](../../services/frontend/src/styles/practice/simulation/navigation.css) — Desenha o relógio, a barra de progresso e os índices da questão atual, respondida ou em branco.
- [result.css](../../services/frontend/src/styles/practice/simulation/result.css) — Distribui os totais de acertos, erros, omissões e alterações e alinha as respostas na correção por questão.
- [session.css](../../services/frontend/src/styles/practice/simulation/session.css) — Organiza a folha de questão e suas ações e anima a mudança entre as etapas e questões.

### [practice/writing/](../../services/frontend/src/styles/practice/writing/)

- [index.ts](../../services/frontend/src/styles/practice/writing/index.ts) — Reúne os estilos da navegação da oficina, da proposta, dos blocos de leitura e do modelo comentado.
- [essay.css](../../services/frontend/src/styles/practice/writing/essay.css) — Diagrama os textos de apoio da proposta, as citações e os créditos das figuras junto ao cabeçalho de redação.
- [model.css](../../services/frontend/src/styles/practice/writing/model.css) — Dispõe o texto do modelo de redação e a coluna de comentários numerados e fontes.
- [reading.css](../../services/frontend/src/styles/practice/writing/reading.css) — Formata o conteúdo de leitura usado na prática, incluindo citações, figuras com legenda e subitens.
- [sections.css](../../services/frontend/src/styles/practice/writing/sections.css) — Desenha a navegação entre propostas, modelos e repertórios com ícone, contagem e destaque da aba atual.

## [search/](../../services/frontend/src/styles/search/)

- [index.ts](../../services/frontend/src/styles/search/index.ts) — Carrega o menu de sugestões, os filtros da página e os cartões de resultado.
- [page.css](../../services/frontend/src/styles/search/page.css) — Destaca o campo principal da busca com ícone e cursor âmbar, empilha o formulário no celular e sinaliza a situação da consulta com um led.
- [results.css](../../services/frontend/src/styles/search/results.css) — Organiza os resultados e os atalhos em listas por grupo com a cor da área, foco interno e seta que avança ao passar o ponteiro.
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
