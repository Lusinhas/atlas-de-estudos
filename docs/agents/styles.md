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

- [index.ts](../../services/frontend/src/styles/index.ts) — Lista as pastas de estilo na ordem da cascata. O build compila cada pasta em uma folha própria, e o documento liga as folhas da seção aberta.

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

- [index.ts](../../services/frontend/src/styles/verification/index.ts) — Reúne a segunda etapa, a recuperação de senha, o vínculo com autenticador e os diálogos de segurança.
- [methods.css](../../services/frontend/src/styles/verification/methods.css) — Organiza as opções de segundo fator, destaca a escolhida em vídeo invertido e sinaliza o foco do rádio nativo.
- [recovery.css](../../services/frontend/src/styles/verification/recovery.css) — Agrupa a prova da redefinição, o andamento e os avisos de confirmação ou falha da recuperação.
- [provision.css](../../services/frontend/src/styles/verification/provision.css) — Apresenta o QR sobre papel claro, o guia de vínculo, a chave manual selecionável e o campo do código de seis dígitos.
- [dialog.css](../../services/frontend/src/styles/verification/dialog.css) — Ancora os diálogos de segurança no topo, aplica o tom de remoção e anima a saída com transições enquanto a janela continua modal.

## [account/](../../services/frontend/src/styles/account/)

- [index.ts](../../services/frontend/src/styles/account/index.ts) — Reúne as folhas da página Minha conta.
- [settings.css](../../services/frontend/src/styles/account/settings.css) — Organiza a página em duas colunas, os cabeçalhos das seções, o estado dos métodos e o espaçamento das telas estreitas.
- [profile.css](../../services/frontend/src/styles/account/profile.css) — Apresenta o avatar pixelado, a identificação, o cargo e as ações da coluna de perfil em cada largura.
- [cards.css](../../services/frontend/src/styles/account/cards.css) — Desenha o resumo dos cartões expansíveis de nome de usuário e senha com estados de passagem e pressão, a seta giratória e o formulário aberto.
- [methods.css](../../services/frontend/src/styles/account/methods.css) — Apresenta os métodos de verificação, as passkeys cadastradas e o carregamento do inventário.

## [enrollment/](../../services/frontend/src/styles/enrollment/)

- [index.ts](../../services/frontend/src/styles/enrollment/index.ts) — Carrega os estilos específicos das telas de entrada, cadastro e confirmação do e-mail.
- [forms.css](../../services/frontend/src/styles/enrollment/forms.css) — Alinha as opções do login e a troca entre entrar e criar conta com alvos de toque adequados.
- [status.css](../../services/frontend/src/styles/enrollment/status.css) — Destaca o endereço informado na confirmação do e-mail.

## [identity/](../../services/frontend/src/styles/identity/)

- [index.ts](../../services/frontend/src/styles/identity/index.ts) — Carrega a janela de conta, os formulários, os controles compartilhados e os estilos de cadastro.
- [layout.css](../../services/frontend/src/styles/identity/layout.css) — Organiza a janela de conta, o link de retorno, a etapa animada e a pilha das telas estreitas.
- [art.css](../../services/frontend/src/styles/identity/art.css) — Apresenta a ilustração pixelada com fundo pontilhado e a transição pontilhada entre o formulário e a arte.
- [form.css](../../services/frontend/src/styles/identity/form.css) — Empilha os campos dos formulários de conta e mantém o rótulo e as cores do botão enquanto a ação aguarda.
- [controls.css](../../services/frontend/src/styles/identity/controls.css) — Define o ícone em moldura, o campo de senha com botão de visibilidade, a regra de comprimento e o tom dos avisos.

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

- [index.ts](../../services/frontend/src/styles/editor/tools/index.ts) — Reúne as políticas de acesso, as contas, as pistas e a auditoria.
- [access.css](../../services/frontend/src/styles/editor/tools/access.css) — Organiza as políticas de acesso e a criação de contas em duas colunas, com as opções travadas pelo ambiente, e as empilha quando o conteúdo fica estreito.
- [accounts.css](../../services/frontend/src/styles/editor/tools/accounts.css) — Apresenta a lista de contas com identidade, cargos e a edição expansível de cada estudante.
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

- [index.ts](../../services/frontend/src/styles/notebook/index.ts) — Reúne as folhas do caderno, das revisões, da biblioteca offline, da sincronização e do leitor independente, com a base e a moldura antes das telas.

### [notebook/base/](../../services/frontend/src/styles/notebook/base/)

- [index.ts](../../services/frontend/src/styles/notebook/base/index.ts) — Carrega a tipografia comum, os painéis expansíveis, a confirmação e os estados vazios do caderno.
- [dialog.css](../../services/frontend/src/styles/notebook/base/dialog.css) — Desenha a janela de confirmação com barra de aviso, rodapé de ações e saída animada antes de atualizar a página.
- [empty.css](../../services/frontend/src/styles/notebook/base/empty.css) — Compõe os estados vazios com a arte ao lado do texto e a empilha no celular, com as ações em largura total.
- [fold.css](../../services/frontend/src/styles/notebook/base/fold.css) — Anima a abertura de painéis por linhas de grade e veste como barra de título os cabeçalhos expansíveis do caderno, do cofre e das perguntas.
- [type.css](../../services/frontend/src/styles/notebook/base/type.css) — Tira a caixa alta dos rótulos do caderno e define campos, linhas de metadados, ícones de tipo, índices e grupos numerados das listas.

### [notebook/calendar/](../../services/frontend/src/styles/notebook/calendar/)

- [index.ts](../../services/frontend/src/styles/notebook/calendar/index.ts) — Carrega a sessão de hoje, os grupos de habilidade e as etapas da revisão espaçada.
- [plans.css](../../services/frontend/src/styles/notebook/calendar/plans.css) — Separa os grupos de habilidade do calendário e alinha a fila manual aos títulos na última linha.
- [session.css](../../services/frontend/src/styles/notebook/calendar/session.css) — Organiza a sessão de revisões de hoje e as linhas das questões que vencem.
- [steps.css](../../services/frontend/src/styles/notebook/calendar/steps.css) — Distingue as etapas concluídas, disponíveis e futuras com marcadores, datas e acesso à questão, e as empilha quando o painel estreita.

### [notebook/exercise/](../../services/frontend/src/styles/notebook/exercise/)

- [index.ts](../../services/frontend/src/styles/notebook/exercise/index.ts) — Carrega o material de apoio, as alternativas e a correção das questões do leitor sem rede.
- [answer.css](../../services/frontend/src/styles/notebook/exercise/answer.css) — Dá ao painel da questão a barra de título e organiza o formulário de resposta, o aviso de resultado e as cores de acerto e erro das alternativas.
- [choices.css](../../services/frontend/src/styles/notebook/exercise/choices.css) — Desenha as alternativas com letra em vídeo invertido, passagem do ponteiro e foco pelo teclado.
- [passage.css](../../services/frontend/src/styles/notebook/exercise/passage.css) — Formata o corpo, as citações, a atribuição e o rótulo de expansão do material de apoio.
- [support.css](../../services/frontend/src/styles/notebook/exercise/support.css) — Emoldura o material de apoio e a resolução expansíveis, com cabeçalho destacado e rotação do indicador.

### [notebook/layout/](../../services/frontend/src/styles/notebook/layout/)

- [index.ts](../../services/frontend/src/styles/notebook/layout/index.ts) — Carrega a moldura com coluna lateral, os painéis, a coluna lateral e as linhas que funcionam como link.
- [box.css](../../services/frontend/src/styles/notebook/layout/box.css) — Desenha o painel com barra de título, consulta de largura para as linhas, linhas separadas por 1 px, linhas de espera, avisos e última linha de ação.
- [frame.css](../../services/frontend/src/styles/notebook/layout/frame.css) — Divide as páginas do caderno entre a coluna principal e a coluna lateral fixa a partir de 961 px, com 32 px entre os painéis.
- [link.css](../../services/frontend/src/styles/notebook/layout/link.css) — Estende o link de cada linha à linha inteira, inverte as cores ao passar o ponteiro e mostra o foco na linha, mantendo os botões acima do link.
- [rail.css](../../services/frontend/src/styles/notebook/layout/rail.css) — Desenha os painéis da coluna lateral com barra de rótulo e a navegação do caderno com a página aberta em vídeo invertido.

### [notebook/offline/](../../services/frontend/src/styles/notebook/offline/)

- [index.ts](../../services/frontend/src/styles/notebook/offline/index.ts) — Carrega a biblioteca do aparelho, o formulário de download e as etapas do conjunto.
- [library.css](../../services/frontend/src/styles/notebook/offline/library.css) — Lista os conjuntos salvos em linhas com tamanho, data e ações de leitura e remoção, empilhadas quando o painel estreita.
- [picker.css](../../services/frontend/src/styles/notebook/offline/picker.css) — Compõe na coluna lateral a escolha da aula, o resumo do conjunto antes do download, as ações empilhadas e os estados do catálogo.
- [stepper.css](../../services/frontend/src/styles/notebook/offline/stepper.css) — Lista as três etapas do download no topo do painel e destaca a atual em vídeo invertido.

### [notebook/overview/](../../services/frontend/src/styles/notebook/overview/)

- [index.ts](../../services/frontend/src/styles/notebook/overview/index.ts) — Carrega a faixa de filtros, a pesquisa, a contagem e a nova anotação do caderno.
- [compose.css](../../services/frontend/src/styles/notebook/overview/compose.css) — Estiliza o botão de nova anotação aberto e a faixa de escrita que se abre abaixo da barra de título.
- [count.css](../../services/frontend/src/styles/notebook/overview/count.css) — Coloca a contagem e a ação de limpar ao lado dos filtros, numa linha própria quando o painel estreita, e centraliza o estado sem resultados na área da lista.
- [filters.css](../../services/frontend/src/styles/notebook/overview/filters.css) — Organiza a faixa de ferramentas e a lista dos registros, alinha o rótulo à coleção e empilha os filtros quando o painel estreita.
- [search.css](../../services/frontend/src/styles/notebook/overview/search.css) — Desenha o campo de pesquisa com o ícone dentro do poço e a cor de foco do ícone.

### [notebook/reader/](../../services/frontend/src/styles/notebook/reader/)

- [index.ts](../../services/frontend/src/styles/notebook/reader/index.ts) — Carrega a barra, a coluna de leitura, o conteúdo e os exemplos resolvidos do leitor independente.
- [bar.css](../../services/frontend/src/styles/notebook/reader/bar.css) — Fixa a barra do leitor sem rede com marca, indicador do modo e retorno às aulas baixadas.
- [content.css](../../services/frontend/src/styles/notebook/reader/content.css) — Emoldura os capítulos com a barra de título e formata passagens, conceitos da unidade e figuras sobre papel no leitor sem rede.
- [examples.css](../../services/frontend/src/styles/notebook/reader/examples.css) — Aplica às janelas de exemplos do leitor sem rede o tamanho de leitura e a barra expansível da resolução que o leitor online reserva à sua página.
- [page.css](../../services/frontend/src/styles/notebook/reader/page.css) — Centraliza a coluna de leitura sem recortar a faixa de título, espaça capítulos e questões e define o aviso de indisponibilidade.

### [notebook/records/](../../services/frontend/src/styles/notebook/records/)

- [index.ts](../../services/frontend/src/styles/notebook/records/index.ts) — Carrega a lista de registros e suas transições de entrada e saída.
- [list.css](../../services/frontend/src/styles/notebook/records/list.css) — Distribui ícone, coleção, data, título, texto e ações de cada registro e leva as ações para baixo do texto quando o painel estreita.
- [motion.css](../../services/frontend/src/styles/notebook/records/motion.css) — Anima a chegada dos registros e recolhe a linha removida antes de atualizar a lista.

### [notebook/review/](../../services/frontend/src/styles/notebook/review/)

- [index.ts](../../services/frontend/src/styles/notebook/review/index.ts) — Carrega os totais por causa, as questões classificadas e a edição da classificação.
- [classify.css](../../services/frontend/src/styles/notebook/review/classify.css) — Alinha o motivo e as ações da classificação numa faixa abaixo das ações da questão.
- [errors.css](../../services/frontend/src/styles/notebook/review/errors.css) — Organiza cada questão classificada em linha com assunto, causa, título, ações de prática e o botão de edição aberto.
- [stats.css](../../services/frontend/src/styles/notebook/review/stats.css) — Mostra na coluna lateral os totais por causa em linhas com números pixelados e barras de proporção.

### [notebook/sync/](../../services/frontend/src/styles/notebook/sync/)

- [index.ts](../../services/frontend/src/styles/notebook/sync/index.ts) — Carrega o estado do vínculo, as linhas de conexão, os aparelhos e a frase.
- [connect.css](../../services/frontend/src/styles/notebook/sync/connect.css) — Compõe as linhas de primeiro aparelho e de frase com título ao lado dos campos, empilhadas quando o painel estreita, e o aviso do vínculo anterior.
- [devices.css](../../services/frontend/src/styles/notebook/sync/devices.css) — Distribui os aparelhos em linhas, destaca o aparelho atual e organiza a troca de nome.
- [phrase.css](../../services/frontend/src/styles/notebook/sync/phrase.css) — Formata o campo e o erro da frase, exibe a frase de sincronização sob demanda e as linhas de desconexão e exclusão do cofre.
- [status.css](../../services/frontend/src/styles/notebook/sync/status.css) — Desenha a linha de estado da sincronização com indicador, horário e ação de sincronizar e a pergunta da coluna lateral.

## [practice/](../../services/frontend/src/styles/practice/)

- [index.ts](../../services/frontend/src/styles/practice/index.ts) — Carrega a entrada ordenada dos estilos de prática e, depois dela, a oficina de redação e as páginas de proposta, modelo e repertório, que ficam com a palavra final sobre as próprias telas.

### [practice/base/](../../services/frontend/src/styles/practice/base/)

- [index.ts](../../services/frontend/src/styles/practice/base/index.ts) — Agrupa a moldura das páginas de prática, as ações e a coluna auxiliar das questões e a leitura dos blocos de conteúdo.
- [frame.css](../../services/frontend/src/styles/practice/base/frame.css) — Ajusta o respiro e a quebra de palavras longas das telas de prática, os títulos das janelas e o foco da região de resultados.
- [kit.css](../../services/frontend/src/styles/practice/base/kit.css) — Mantém as classes de ações, da navegação entre questões e da coluna auxiliar usadas pelas páginas de prática.
- [reading.css](../../services/frontend/src/styles/practice/base/reading.css) — Define o componente de leitura compartilhado com a oficina, com espaçamento, citações, legendas e subitens, e as cores que ele recebe nas páginas de prática.

### [practice/catalog/](../../services/frontend/src/styles/practice/catalog/)

- [index.ts](../../services/frontend/src/styles/practice/catalog/index.ts) — Agrupa as listas de resultados, a ação de cada linha, os estados vazio e de carregamento e a paginação dos catálogos.
- [action.css](../../services/frontend/src/styles/practice/catalog/action.css) — Desenha a ação de abrir cada linha, que inverte as cores sob o ponteiro e no foco e vira uma tecla de ícone no celular.
- [lists.css](../../services/frontend/src/styles/practice/catalog/lists.css) — Enquadra as listas de cadernos, questões e propostas e alinha metadados, título e trecho de cada linha.
- [pager.css](../../services/frontend/src/styles/practice/catalog/pager.css) — Apresenta o total de resultados e as teclas de página de provas, questões e redações com o botão compartilhado, a página atual em vídeo invertido e a centralização no celular.
- [states.css](../../services/frontend/src/styles/practice/catalog/states.css) — Mostra o aviso de busca sem resultados, esmaece a lista durante o carregamento e escalona a entrada inicial das linhas.

### [practice/coaching/](../../services/frontend/src/styles/practice/coaching/)

- [index.ts](../../services/frontend/src/styles/practice/coaching/index.ts) — Agrupa as pistas progressivas, a classificação de erros e a resolução comentada da questão.
- [explanation.css](../../services/frontend/src/styles/practice/coaching/explanation.css) — Apresenta o gabarito, os passos, as partes e a justificativa da resolução comentada.
- [hints.css](../../services/frontend/src/styles/practice/coaching/hints.css) — Numera as pistas reveladas e expande cada nova pista com uma transição curta.
- [reason.css](../../services/frontend/src/styles/practice/coaching/reason.css) — Organiza os motivos do erro em opções com seleção invertida, foco visível e confirmação de salvamento.
- [solution.css](../../services/frontend/src/styles/practice/coaching/solution.css) — Desenha o cabeçalho expansível da resolução e o botão de conferir ou recolher, inclusive o rótulo curto do celular.

### [practice/controls/](../../services/frontend/src/styles/practice/controls/)

- [index.ts](../../services/frontend/src/styles/practice/controls/index.ts) — Agrupa os campos de formulário, os filtros de questões e a seleção de bancas.
- [boards.css](../../services/frontend/src/styles/practice/controls/boards.css) — Desenha as bancas como teclas alternáveis com marca animada, vídeo invertido na seleção e nomes extensos legíveis.
- [filters.css](../../services/frontend/src/styles/practice/controls/filters.css) — Monta a grade dos filtros adicionais de questões e os estados aberto e fechado do grupo expansível.
- [forms.css](../../services/frontend/src/styles/practice/controls/forms.css) — Distribui os campos de busca e seleção dos catálogos e empilha os campos no celular.

### [practice/document/](../../services/frontend/src/styles/practice/document/)

- [index.ts](../../services/frontend/src/styles/practice/document/index.ts) — Carrega o material de apoio da questão e a fonte da resolução.
- [context.css](../../services/frontend/src/styles/practice/document/context.css) — Desenha o material de apoio da questão como documento expansível, com cabeçalho monoespaçado e citações destacadas.
- [source.css](../../services/frontend/src/styles/practice/document/source.css) — Formata as citações dos documentos de apoio e o link para a fonte da resolução.

### [practice/entry/](../../services/frontend/src/styles/practice/entry/)

- [index.ts](../../services/frontend/src/styles/practice/entry/index.ts) — Importa a folha que ordena a aplicação dos estilos de prática.
- [style.css](../../services/frontend/src/styles/practice/entry/style.css) — Define a ordem dos estilos de moldura, controles, catálogos, questão, resposta, orientação, simulado e resultado.

### [practice/essay/](../../services/frontend/src/styles/practice/essay/)

- [index.ts](../../services/frontend/src/styles/practice/essay/index.ts) — Reúne as folhas das páginas de proposta, rascunho, modelo comentado e repertório da oficina, carregadas depois das folhas da oficina.
- [draft.css](../../services/frontend/src/styles/practice/essay/draft.css) — Divide a mesa de escrita entre proposta e rascunho, dimensiona o texto, alinha o estado e o salvamento e mostra o atalho ao rascunho em telas estreitas.
- [model.css](../../services/frontend/src/styles/practice/essay/model.css) — Dispõe o texto do modelo de redação ao lado dos comentários numerados e das fontes da banca.
- [prompt.css](../../services/frontend/src/styles/practice/essay/prompt.css) — Formata a abertura, as folhas de orientação, apoio e tema, o destaque do tema e a lista de orientações da proposta.
- [reference.css](../../services/frontend/src/styles/practice/essay/reference.css) — Alinha o título do repertório à tecla de abrir na mesma linha da coleção e organiza a ficha expandida e a página própria, com a ideia, os usos na dissertação e a fonte.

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

- [index.ts](../../services/frontend/src/styles/practice/writing/index.ts) — Reúne a página da oficina, as abas das coleções, a marca da coleção aberta e os filtros, carregados depois da entrada de prática.
- [filters.css](../../services/frontend/src/styles/practice/writing/filters.css) — Distribui a busca, a instituição, o ano e as ações dos filtros na janela da oficina e alarga as ações no celular.
- [mark.css](../../services/frontend/src/styles/practice/writing/mark.css) — Pinta a coleção aberta em vídeo invertido com `--select` sob o texto em `--select-ink` e inverte por diferença os rótulos que a marca atravessa enquanto desliza.
- [page.css](../../services/frontend/src/styles/practice/writing/page.css) — Define a cor e a quebra de palavras longas das páginas da oficina, a leitura dos textos em corpo maior e o controle que expande repertórios e comentários.
- [tabs.css](../../services/frontend/src/styles/practice/writing/tabs.css) — Desenha a navegação entre propostas, modelos e repertórios com ícones, contagens, passagem do ponteiro e a grade de três colunas do celular.

## [search/](../../services/frontend/src/styles/search/)

- [index.ts](../../services/frontend/src/styles/search/index.ts) — Carrega o menu de sugestões, os filtros da página e os cartões de resultado.
- [page.css](../../services/frontend/src/styles/search/page.css) — Destaca o campo principal da busca com ícone e cursor âmbar, empilha o formulário no celular e sinaliza a situação da consulta com um led.
- [results.css](../../services/frontend/src/styles/search/results.css) — Organiza os resultados e os atalhos em listas por grupo com a cor da área, foco interno e seta que avança ao passar o ponteiro.
- [suggestions.css](../../services/frontend/src/styles/search/suggestions.css) — Abre as sugestões em uma janela com sombra rígida, destaca a opção ativa em vídeo invertido e dá acesso a todos os resultados.

## [study/](../../services/frontend/src/styles/study/)

- [index.ts](../../services/frontend/src/styles/study/index.ts) — Carrega, nesta ordem, a base das páginas de estudo, a biblioteca, o curso e os treinos, o leitor com sumário, sequência e encerramento, os textos e complementos da aula, a verificação, os laboratórios, os exemplos e os exercícios.

### [study/base/](../../services/frontend/src/styles/study/base/)

- [index.ts](../../services/frontend/src/styles/study/base/index.ts) — Carrega a moldura das páginas de estudo, as marcas compartilhadas e o cabeçalho das janelas do leitor.
- [header.css](../../services/frontend/src/styles/study/base/header.css) — Alinha título pixelado, ícone e ações no cabeçalho das janelas do leitor e desenha a moldura dos ícones.
- [marks.css](../../services/frontend/src/styles/study/base/marks.css) — Define a numeração das linhas, os indicadores de leitura e de duração com seta que avança ao passar o ponteiro e o LED de área.
- [shell.css](../../services/frontend/src/styles/study/base/shell.css) — Espaça as seções das páginas de estudo, aproxima a primeira da abertura, mostra a capa no celular e anima a chegada do treino surpresa.

### [study/closing/](../../services/frontend/src/styles/study/closing/)

- [index.ts](../../services/frontend/src/styles/study/closing/index.ts) — Carrega o estado do botão de conclusão, o encerramento da aula, os painéis expansíveis e a bibliografia.
- [closing.css](../../services/frontend/src/styles/study/closing/closing.css) — Separa o fim da aula com uma faixa pontilhada e distribui a linha de ações com a conclusão e os atalhos para a aula anterior e a próxima.
- [panel.css](../../services/frontend/src/styles/study/closing/panel.css) — Estiliza os painéis de fontes e anotações com ícone, seta giratória, resumo sem marcador nativo e corpo do conteúdo.
- [sources.css](../../services/frontend/src/styles/study/closing/sources.css) — Organiza a bibliografia com títulos, links, metadados e descrições das obras.
- [state.css](../../services/frontend/src/styles/study/closing/state.css) — Define o estado concluído com as cores de sucesso e as transições do rótulo, da cor e do traço do ícone.

### [study/content/](../../services/frontend/src/styles/study/content/)

- [index.ts](../../services/frontend/src/styles/study/content/index.ts) — Carrega a tipografia de leitura, os títulos das seções, os lembretes e as tabelas comparativas.
- [comparison.css](../../services/frontend/src/styles/study/content/comparison.css) — Estiliza as tabelas comparativas que ocupam toda a coluna de leitura, com legenda, cabeçalhos e células.
- [material.css](../../services/frontend/src/styles/study/content/material.css) — Estiliza lembretes e retomadas da aula com faixa de título, ícone e borda de destaque.
- [paper.css](../../services/frontend/src/styles/study/content/paper.css) — Define os três tamanhos de texto, a medida de leitura, o ritmo entre parágrafos, os links do conteúdo e as fórmulas.
- [prose.css](../../services/frontend/src/styles/study/content/prose.css) — Ritma as seções da teoria e formata os títulos de capítulo com a marca da área, o parágrafo de abertura e o prefácio.

### [study/contents/](../../services/frontend/src/styles/study/contents/)

- [index.ts](../../services/frontend/src/styles/study/contents/index.ts) — Carrega o menu do sumário, suas entradas e o sumário da coluna lateral.
- [entries.css](../../services/frontend/src/styles/study/contents/entries.css) — Numera as entradas do sumário com algarismos tabulares, recua os níveis de profundidade e amplia os alvos no celular.
- [menu.css](../../services/frontend/src/styles/study/contents/menu.css) — Abre o sumário em um popover ancorado ao botão, com entrada curta e posição alternativa quando falta espaço.
- [outline.css](../../services/frontend/src/styles/study/contents/outline.css) — Mostra o sumário fixo na coluna lateral a partir de 961 px e esconde o botão do popover nessas larguras.

### [study/course/](../../services/frontend/src/styles/study/course/)

- [index.ts](../../services/frontend/src/styles/study/course/index.ts) — Carrega as etapas expansíveis do curso e suas linhas de aula.
- [directory.css](../../services/frontend/src/styles/study/course/directory.css) — Estiliza as etapas e unidades expansíveis com número pixelado, contagem, seta giratória e resumo sem marcador nativo.
- [rows.css](../../services/frontend/src/styles/study/course/rows.css) — Lista as aulas da etapa com separadores, numeração e duração, abre a bandeja pontilhada do treino da etapa e empilha título e contagem no celular.

### [study/examples/](../../services/frontend/src/styles/study/examples/)

- [index.ts](../../services/frontend/src/styles/study/examples/index.ts) — Reúne o corpo dos exemplos, a citação da questão de origem, a revelação da solução e os exemplos autorais.
- [card.css](../../services/frontend/src/styles/study/examples/card.css) — Formata o enunciado, o texto de apoio e o ponto de partida de um exemplo.
- [citation.css](../../services/frontend/src/styles/study/examples/citation.css) — Apresenta a citação da questão de origem como um atalho com ícone, rótulo e destino.
- [solution.css](../../services/frontend/src/styles/study/examples/solution.css) — Desenha a faixa que revela a resolução, alterna seu rótulo e anima a abertura com os tokens de painel.
- [worked.css](../../services/frontend/src/styles/study/examples/worked.css) — Formata os exemplos autorais, a definição em duas colunas e as cenas destacadas dos exemplos guiados.

### [study/exercises/](../../services/frontend/src/styles/study/exercises/)

- [index.ts](../../services/frontend/src/styles/study/exercises/index.ts) — Carrega a janela de exercício, as anotações, o retorno da resolução e a questão de aplicação.
- [feedback.css](../../services/frontend/src/styles/study/exercises/feedback.css) — Numera os passos da resolução, destaca as respostas com as cores de sucesso e organiza o raciocínio dos exercícios.
- [notes.css](../../services/frontend/src/styles/study/exercises/notes.css) — Organiza os campos de anotação e de resposta, o botão de salvar e a dica do caderno.
- [application.css](../../services/frontend/src/styles/study/exercises/application.css) — Apresenta a questão de prova associada como um cartão com origem e ação de resolver.
- [task.css](../../services/frontend/src/styles/study/exercises/task.css) — Dispõe a categoria, o título, o enunciado e a faixa de resposta de cada exercício do leitor.

### [study/labs/](../../services/frontend/src/styles/study/labs/)

- [index.ts](../../services/frontend/src/styles/study/labs/index.ts) — Carrega as janelas dos laboratórios, suas medidas, o laboratório guiado e as etapas de cada escolha.
- [lab.css](../../services/frontend/src/styles/study/labs/lab.css) — Estiliza o laboratório do estudo guiado e as escolhas em vídeo invertido compartilhadas com o polinômio.
- [measures.css](../../services/frontend/src/styles/study/labs/measures.css) — Desenha o circuito sobre papel e organiza o campo de raciocínio, os controles deslizantes, a tabela de medidas com rolagem horizontal e as mensagens dos laboratórios.
- [pilots.css](../../services/frontend/src/styles/study/labs/pilots.css) — Compõe as janelas dos laboratórios de circuito e de juros com corpo focável em uma coluna que não ultrapassa a janela, títulos e opções de escolha.
- [steps.css](../../services/frontend/src/styles/study/labs/steps.css) — Anima a troca de etapa do laboratório guiado e do polinômio e organiza os termos e a interpretação de cada etapa.

### [study/library/](../../services/frontend/src/styles/study/library/)

- [index.ts](../../services/frontend/src/styles/study/library/index.ts) — Carrega o seletor de áreas, o formulário de filtros, os cartões e os resultados da biblioteca.
- [areas.css](../../services/frontend/src/styles/study/library/areas.css) — Distribui o seletor de áreas em grade com LED, contagem e seleção invertida.
- [cards.css](../../services/frontend/src/styles/study/library/cards.css) — Formata os cartões de curso e de trilha e o destaque das estratégias com o bloco do ícone.
- [filter.css](../../services/frontend/src/styles/study/library/filter.css) — Distribui o formulário de filtros com campos na largura da coluna e a ação de limpar em posição fixa.
- [results.css](../../services/frontend/src/styles/study/library/results.css) — Formata as linhas de resultado, a paginação em vídeo invertido e a arte do estado vazio.

### [study/reader/](../../services/frontend/src/styles/study/reader/)

- [index.ts](../../services/frontend/src/styles/study/reader/index.ts) — Carrega a grade do leitor, as abas de modo, a barra de ferramentas e o tamanho do texto.
- [frame.css](../../services/frontend/src/styles/study/reader/frame.css) — Distribui a abertura em toda a largura e as colunas de leitura e sequência, a linha de metadados e a coluna única em telas estreitas.
- [rail.css](../../services/frontend/src/styles/study/reader/rail.css) — Desenha as abas de modo e a seleção em vídeo invertido que desliza entre elas, com contorno no modo de alto contraste.
- [sizes.css](../../services/frontend/src/styles/study/reader/sizes.css) — Agrupa os botões de tamanho do texto com a escolha atual em vídeo invertido.
- [toolbar.css](../../services/frontend/src/styles/study/reader/toolbar.css) — Fixa a barra de abas ao rolar, posiciona o sumário e o tamanho do texto e reorganiza as abas em cada largura da coluna.

### [study/sequence/](../../services/frontend/src/styles/study/sequence/)

- [index.ts](../../services/frontend/src/styles/study/sequence/index.ts) — Carrega a janela da sequência de estudo, suas linhas e a introdução da unidade.
- [rows.css](../../services/frontend/src/styles/study/sequence/rows.css) — Desenha as linhas navegáveis da sequência com seta que avança ou recua e a seta giratória da introdução.
- [sequence.css](../../services/frontend/src/styles/study/sequence/sequence.css) — Fixa a janela da sequência de estudo ao rolar, com faixa de título e posição, e a devolve ao fluxo em telas estreitas.
- [unit.css](../../services/frontend/src/styles/study/sequence/unit.css) — Apresenta a introdução da unidade com o texto, os links das aulas, a aula atual em vídeo invertido e o retorno ao curso.

### [study/supplements/](../../services/frontend/src/styles/study/supplements/)

- [index.ts](../../services/frontend/src/styles/study/supplements/index.ts) — Carrega a janela de fórmulas, os conceitos da unidade, as figuras da teoria e a seção de método.
- [figures.css](../../services/frontend/src/styles/study/supplements/figures.css) — Desenha as barras de frações e o polinômio em molduras e as versões para impressão.
- [formulas.css](../../services/frontend/src/styles/study/supplements/formulas.css) — Organiza o corpo das janelas de fórmulas e conceitos, o rótulo das equações e o poço que as apresenta.
- [method.css](../../services/frontend/src/styles/study/supplements/method.css) — Define a apresentação visual da introdução e das etapas do método dentro da aula.
- [terms.css](../../services/frontend/src/styles/study/supplements/terms.css) — Lista os termos da unidade em duas colunas e separa as seções da matéria em detalhe.

### [study/training/](../../services/frontend/src/styles/study/training/)

- [index.ts](../../services/frontend/src/styles/study/training/index.ts) — Carrega o painel de progresso, as atividades da etapa, o botão de conclusão e o treino surpresa.
- [activities.css](../../services/frontend/src/styles/study/training/activities.css) — Organiza as linhas de atividade agrupadas com ícone, número, título, duração e ações.
- [challenge.css](../../services/frontend/src/styles/study/training/challenge.css) — Limita a largura do painel do treino surpresa, indica a correção em andamento nas alternativas, colore o retorno geral e encerra a abertura da pausa sem divisória.
- [overview.css](../../services/frontend/src/styles/study/training/overview.css) — Organiza o painel de progresso com barra tracejada, nativa em cores forçadas, e a escolha de etapa.
- [toggle.css](../../services/frontend/src/styles/study/training/toggle.css) — Define o botão de conclusão da atividade, o quadro da marca com espaço para o ícone de 16 px revelado por uma cortina e o estado de salvamento.

### [study/verification/](../../services/frontend/src/styles/study/verification/)

- [index.ts](../../services/frontend/src/styles/study/verification/index.ts) — Carrega a verificação da aula, as questões compartilhadas com o treino surpresa, o retorno de cada questão e o desbloqueio da aula rápida.
- [assessment.css](../../services/frontend/src/styles/study/verification/assessment.css) — Expande a verificação da aula, organiza o formulário e a entrada das questões e apresenta o placar e o aviso de desbloqueio.
- [questions.css](../../services/frontend/src/styles/study/verification/questions.css) — Estiliza as questões da verificação e do treino surpresa, com legenda na cor da área, alternativas com letra, seleção, foco por teclado e estado desativado.
- [quick.css](../../services/frontend/src/styles/study/verification/quick.css) — Formata o desbloqueio da aula rápida com ícone, marcos de leitura e verificação, ações e ilustração.
- [results.css](../../services/frontend/src/styles/study/verification/results.css) — Apresenta o retorno de cada questão e pinta o retorno e as alternativas marcadas com `data-correct` nas cores de sucesso e de erro.

## [ui/](../../services/frontend/src/styles/ui/)

- [index.ts](../../services/frontend/src/styles/ui/index.ts) — Abre a cascata com os tokens, a base do documento, os controles, as superfícies, a página, o cabeçalho, o rodapé e as interações, antes das folhas de cada área.

### [ui/tokens/](../../services/frontend/src/styles/ui/tokens/)

- [index.ts](../../services/frontend/src/styles/ui/tokens/index.ts) — Carrega os tokens de cor, tipografia, espaço e movimento antes de qualquer regra que os consome.
- [color.css](../../services/frontend/src/styles/ui/tokens/color.css) — Define as superfícies azul-carvão, as linhas, os textos, a escala de azul, os estados e a cor de cada área de estudo exposta por `data-area`.
- [type.css](../../services/frontend/src/styles/ui/tokens/type.css) — Declara as famílias IBM Plex Sans, Pixelify Sans, Jersey 15 e a monoespaçada do sistema e a escala tipográfica, com títulos em múltiplos de 27 px e rótulos de 14 e 16 px.
- [space.css](../../services/frontend/src/styles/ui/tokens/space.css) — Fixa espaçamentos, raios, largura da página, alturas de controle, relevos de tecla e de janela e o padrão pontilhado das transições.
- [motion.css](../../services/frontend/src/styles/ui/tokens/motion.css) — Centraliza curvas e durações e zera todas as durações quando a pessoa prefere movimento reduzido.

### [ui/document/](../../services/frontend/src/styles/ui/document/)

- [index.ts](../../services/frontend/src/styles/ui/document/index.ts) — Carrega as fontes, os estilos básicos, os recursos de acessibilidade e as transições de página.
- [fonts.css](../../services/frontend/src/styles/ui/document/fonts.css) — Registra as fontes locais IBM Plex Sans normal e itálica, Pixelify Sans variável e Jersey 15 com troca imediata e intervalos Unicode latinos.
- [base.css](../../services/frontend/src/styles/ui/document/base.css) — Aplica o tema escuro ao documento, a hierarquia dos títulos, os links, a seleção de texto e a largura do conteúdo.
- [access.css](../../services/frontend/src/styles/ui/document/access.css) — Exibe o salto para o conteúdo, desenha o foco âmbar, oferece o texto apenas para leitores de tela e adapta o modo de cores forçadas.
- [motion.css](../../services/frontend/src/styles/ui/document/motion.css) — Desenha a faixa segmentada de carregamento e os quadros-chave compartilhados de entrada.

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
- [table.css](../../services/frontend/src/styles/ui/surfaces/table.css) — Organiza tabelas densas, listas com divisórias e linhas de metadados em fonte pixelada.
- [feedback.css](../../services/frontend/src/styles/ui/surfaces/feedback.css) — Desenha barras de progresso segmentadas, esqueletos de carregamento, avisos por tom e reticências animadas.

### [ui/page/](../../services/frontend/src/styles/ui/page/)

- [index.ts](../../services/frontend/src/styles/ui/page/index.ts) — Carrega o layout, a abertura das páginas, o conteúdo rico e os estados vazios e de erro.
- [layout.css](../../services/frontend/src/styles/ui/page/layout.css) — Oferece pilhas, grades, divisão com coluna lateral, cabeçalhos de seção e colunas fixas.
- [frame.css](../../services/frontend/src/styles/ui/page/frame.css) — Define o respiro da página e o caminho com links e separadores.
- [content.css](../../services/frontend/src/styles/ui/page/content.css) — Apresenta o conteúdo rico com listas, citações, código, tabelas, fórmulas KaTeX e figuras sobre papel claro.
- [states.css](../../services/frontend/src/styles/ui/page/states.css) — Centraliza os estados vazios, as páginas de erro, a nitidez das ilustrações e a entrada escalonada de itens.

### [ui/band/](../../services/frontend/src/styles/ui/band/)

- [index.ts](../../services/frontend/src/styles/ui/band/index.ts) — Carrega a faixa de título e a área da arte. Vem logo depois da página na cascata, para que a faixa prevaleça sobre o respiro e o caminho.
- [title.css](../../services/frontend/src/styles/ui/band/title.css) — Une o caminho e a abertura numa faixa de borda a borda no tom da área, com texto centralizado na vertical, ritmo fixo e borda inferior `--dither-edge`.
- [media.css](../../services/frontend/src/styles/ui/band/media.css) — Dimensiona a arte da faixa em 128 px e adapta título, descrição e capa ao celular.

### [ui/status/](../../services/frontend/src/styles/ui/status/)

- [index.ts](../../services/frontend/src/styles/ui/status/index.ts) — Carrega a linha de estado.
- [status.css](../../services/frontend/src/styles/ui/status/status.css) — Desenha a linha de estado com o LED verde de conexão e troca a mensagem e a cor para âmbar quando a raiz recebe `data-offline`.

### [ui/footer/](../../services/frontend/src/styles/ui/footer/)

- [index.ts](../../services/frontend/src/styles/ui/footer/index.ts) — Carrega os estilos do rodapé.
- [bar.css](../../services/frontend/src/styles/ui/footer/bar.css) — Abre o rodapé com uma transição pontilhada e organiza a marca e os links em uma linha ou em duas colunas.
- [credits.css](../../services/frontend/src/styles/ui/footer/credits.css) — Ancora o painel de créditos ao botão e anima sua abertura e seu fechamento.

### [ui/header/](../../services/frontend/src/styles/ui/header/)

- [index.ts](../../services/frontend/src/styles/ui/header/index.ts) — Carrega a faixa da marca, as abas, o menu móvel e o campo de busca.
- [bar.css](../../services/frontend/src/styles/ui/header/bar.css) — Pinta a moldura pontilhada do cabeçalho e distribui marca, busca e atalhos pessoais numa caixa com borda, reduzindo os atalhos ao caderno nas telas estreitas.
- [tabs.css](../../services/frontend/src/styles/ui/header/tabs.css) — Divide a faixa de seções igualmente numa caixa com borda e desenha as abas e a marca de seleção em vídeo invertido com os tokens `--select` e `--select-ink`, deslizando com `translate` e `scale` até o destino durante a navegação.
- [menu.css](../../services/frontend/src/styles/ui/header/menu.css) — Converte a faixa de seções em um painel expansível controlado pelo botão **Menu** nas telas estreitas.
- [search.css](../../services/frontend/src/styles/ui/header/search.css) — Apresenta a busca como um prompt rebaixado com atalho de teclado, lupa e o acesso de entrada do acervo restrito.

### [ui/transitions/](../../services/frontend/src/styles/ui/transitions/)

- [index.ts](../../services/frontend/src/styles/ui/transitions/index.ts) — Carrega as transições entre documentos da página e dos elementos compartilhados do cabeçalho.
- [page.css](../../services/frontend/src/styles/ui/transitions/page.css) — Define a chegada da página na direção de leitura, com esmaecimento só na View Transition, e o deslizamento sem esmaecer que serve de alternativa antes da primeira pintura.
- [marks.css](../../services/frontend/src/styles/ui/transitions/marks.css) — Nomeia a marca de seleção nos dois documentos para que a View Transition a mova até a aba de destino e faz o ícone e o rótulo do destino surgirem sobre ela.

### [ui/interaction/](../../services/frontend/src/styles/ui/interaction/)

- [index.ts](../../services/frontend/src/styles/ui/interaction/index.ts) — Carrega os painéis expansíveis, a ação de limpar filtros e os avisos transitórios.
- [disclosure.css](../../services/frontend/src/styles/ui/interaction/disclosure.css) — Anima os painéis nativos nos dois sentidos e retira o conteúdo do percurso do teclado assim que a seção fecha.
- [filters.css](../../services/frontend/src/styles/ui/interaction/filters.css) — Mostra a ação de limpar ao detectar campos ativos ou rascunhos, anima sua entrada e respeita a preferência de movimento reduzido.
- [toast.css](../../services/frontend/src/styles/ui/interaction/toast.css) — Posiciona o aviso transitório em janela com faixa de tom, contagem visual do tempo e saída lateral.
