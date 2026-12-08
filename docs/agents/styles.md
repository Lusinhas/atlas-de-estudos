# Estilos do frontend

Para ajustar um componente, comece pela área em que ele aparece. Os índices mostram quais folhas são carregadas juntas. A seção `ui/` reúne a tipografia, a navegação e os controles que as páginas compartilham.

- [Arquivos na raiz](#raiz)
- [Área editorial](#editor)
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

- [index.ts](../../services/frontend/src/styles/documentation/frame/index.ts) — Reúne a página, o bloco de informações, a faixa de ferramentas e os campos do Swagger.
- [layout.css](../../services/frontend/src/styles/documentation/frame/layout.css) — Troca o fundo da base escura do Swagger pelo do Atlas e dispõe o conteúdo do leitor em grade, que empilha no celular. Aplica a fonte de texto, a fonte de código nos exemplos e a fonte de interface com algarismos tabulares nos caminhos, tipos, modelos e códigos de resposta, além da cor dos links, do contorno de foco e do carregamento nas cores do Atlas.
- [info.css](../../services/frontend/src/styles/documentation/frame/info.css) — Apresenta o título do contrato, as etiquetas de versão e a descrição em um painel com faixa de cabeçalho.
- [toolbar.css](../../services/frontend/src/styles/documentation/frame/toolbar.css) — Reúne servidores e filtro por tag numa faixa de ferramentas, com o aviso de erro do contrato e o empilhamento no celular.
- [fields.css](../../services/frontend/src/styles/documentation/frame/fields.css) — Ajusta seletores, campos e o filtro por tag aos poços do Atlas e mantém o seletor nativo nas cores forçadas.

### [documentation/operations/](../../services/frontend/src/styles/documentation/operations/)

- [index.ts](../../services/frontend/src/styles/documentation/operations/index.ts) — Reúne grupos, operações, parâmetros e respostas.
- [tags.css](../../services/frontend/src/styles/documentation/operations/tags.css) — Reúne as tags em um painel de linhas com passagem do ponteiro e botões de abertura com área de toque ampla.
- [summary.css](../../services/frontend/src/styles/documentation/operations/summary.css) — Apresenta cada operação como linha separada por fios, sem faixa lateral, com o selo do método na cor correspondente, e organiza o caminho e a descrição do resumo, que desce para a linha seguinte no celular.
- [params.css](../../services/frontend/src/styles/documentation/operations/params.css) — Converte os cabeçalhos de seção em faixas de título e estiliza descrições e tabelas de parâmetros sem caixa alta.
- [responses.css](../../services/frontend/src/styles/documentation/operations/responses.css) — Fixa as colunas das respostas e as empilha no celular para manter os links dentro da tela.

### [documentation/schemas/](../../services/frontend/src/styles/documentation/schemas/)

- [index.ts](../../services/frontend/src/styles/documentation/schemas/index.ts) — Reúne exemplos e esquemas do contrato.
- [examples.css](../../services/frontend/src/styles/documentation/schemas/examples.css) — Ajusta as abas de exemplo, os blocos de código sobre o fundo do Atlas e os botões de cópia e download, com o ícone de cópia desenhado em máscara.
- [models.css](../../services/frontend/src/styles/documentation/schemas/models.css) — Apresenta a seção de esquemas em um painel com faixa de título e cada modelo JSON Schema em uma linha com tipos e restrições.

## [verification/](../../services/frontend/src/styles/verification/)

- [index.ts](../../services/frontend/src/styles/verification/index.ts) — Reúne a segunda etapa, a recuperação de senha, o vínculo com autenticador e os diálogos de segurança.
- [methods.css](../../services/frontend/src/styles/verification/methods.css) — Desenha cada opção de segundo fator como um cartão com sombra de tecla, o método único sobre fundo rebaixado, a escolhida com as cores de seleção, o foco do rádio nativo e o contorno nas cores forçadas.
- [groups.css](../../services/frontend/src/styles/verification/groups.css) — Organiza o grupo de opções de segundo fator, com a legenda acima das alternativas.
- [provision.css](../../services/frontend/src/styles/verification/provision.css) — Apresenta o QR sobre papel claro ao lado do guia de vínculo, a chave manual selecionável num detalhe expansível e a confirmação do código em linha própria, com o QR acima do guia no celular.
- [dialog.css](../../services/frontend/src/styles/verification/dialog.css) — Ancora as janelas de segurança no topo, com o título ao lado do ícone, que recebe o tom de perigo na remoção, e as ações à direita depois de um fio, empilhadas no celular. Esmaece o fundo ao fechar essas janelas e **Apagar meu caderno**.

## [account/](../../services/frontend/src/styles/account/)

- [index.ts](../../services/frontend/src/styles/account/index.ts) — Reúne as folhas que completam a moldura de configurações em **Minha conta** e na área editorial: o cabeçalho, as seções e as linhas, os formulários e os métodos de verificação.
- [settings.css](../../services/frontend/src/styles/account/settings.css) — Acrescenta à moldura compartilhada de configurações a largura ampla de 76 rem, o caminho e as abas em linha própria no cabeçalho, o título focável sem contorno e, no celular, o título menor e as ações de largura total.
- [rows.css](../../services/frontend/src/styles/account/rows.css) — Completa as seções e as linhas compartilhadas com o cabeçalho de seção que tem conteúdo lateral, os blocos, os valores à direita com o tom de sucesso, os fios entre grupos e linhas expansíveis, o botão de abertura com sombra, pressão e seta que gira, a nota de opção travada e os avisos dentro das linhas, com o controle de largura total no celular.
- [forms.css](../../services/frontend/src/styles/account/forms.css) — Define a grade de seis colunas dos campos, com larguras de duas, três ou quatro colunas, em que o rodapé de ações, a recusa e a **Senha** de **Criar conta** ocupam a linha inteira. Organiza os formulários abertos nas linhas, com medida de leitura fora da grade, sem recuo dentro de um bloco e com o rodapé estendido até as bordas da caixa, e o formulário de configurações em grade, tudo em coluna única no celular.
- [methods.css](../../services/frontend/src/styles/account/methods.css) — Apresenta a lista das passkeys cadastradas, o carregamento do inventário, as larguras do controle de tema e do botão de animações e a janela **Apagar meu caderno** com o aviso de recusa, ajustados à largura do celular.

## [enrollment/](../../services/frontend/src/styles/enrollment/)

- [index.ts](../../services/frontend/src/styles/enrollment/index.ts) — Carrega os estilos específicos das telas de entrada, cadastro e confirmação do e-mail.
- [forms.css](../../services/frontend/src/styles/enrollment/forms.css) — Alinha **Lembrar de mim** e **Esqueci minha senha** na linha de opções da entrada, com alvos de 44 px no celular e nos ponteiros de toque.
- [status.css](../../services/frontend/src/styles/enrollment/status.css) — Quebra o endereço informado na confirmação do e-mail e alinha o ícone dos avisos do cartão de conta à primeira linha do texto.

## [identity/](../../services/frontend/src/styles/identity/)

- [index.ts](../../services/frontend/src/styles/identity/index.ts) — Carrega os ícones e estados, os formulários, o cartão das telas de conta e a janela de acesso e, por fim, os estilos de entrada e cadastro.

### [identity/panel/](../../services/frontend/src/styles/identity/panel/)

- [index.ts](../../services/frontend/src/styles/identity/panel/index.ts) — Carrega os ícones, os estados e o desafio de segundo fator das telas de conta.
- [notes.css](../../services/frontend/src/styles/identity/panel/notes.css) — Define a caixa de ícone das opções e janelas de conta, o estado da recuperação com título e texto, a lista numerada de próximos passos da recuperação indisponível, o andamento da verificação do link e o cabeçalho focável do desafio de segundo fator.

### [identity/form/](../../services/frontend/src/styles/identity/form/)

- [index.ts](../../services/frontend/src/styles/identity/form/index.ts) — Reúne as linhas de campo, a linha de ações e o campo de senha.
- [rows.css](../../services/frontend/src/styles/identity/form/rows.css) — Empilha os campos dos formulários de conta em largura total, com o envio ocupando a linha no cartão, o texto de abertura, os conjuntos com legenda e ícone, como a confirmação do autenticador, e o campo espaçado do código de seis dígitos.
- [actions.css](../../services/frontend/src/styles/identity/form/actions.css) — Alinha os botões da linha de ações, centraliza a troca do rótulo por **Aguarde…**, mostra o cursor de espera nos botões ocupados e alinha o ícone da recusa abaixo do botão.
- [secret.css](../../services/frontend/src/styles/identity/form/secret.css) — Apresenta o campo de senha com botão de visibilidade e a regra de comprimento das senhas novas.

### [identity/screen/](../../services/frontend/src/styles/identity/screen/)

- [index.ts](../../services/frontend/src/styles/identity/screen/index.ts) — Carrega a composição das telas de conta.
- [layout.css](../../services/frontend/src/styles/identity/screen/layout.css) — Centraliza o cartão das telas de conta, com até 27,5 rem, o retorno com a seta que recua sob o ponteiro, o título focável, sem caixa de ícone, a etapa animada, a troca entre entrar e criar conta depois de um fio, com as linhas equilibradas e o link sem quebra, e as ações de largura total, com espaçamentos e alvos de toque próprios do celular.

### [identity/dialog/](../../services/frontend/src/styles/identity/dialog/)

- [index.ts](../../services/frontend/src/styles/identity/dialog/index.ts) — Carrega a janela de acesso depois do cartão das telas de conta, que ela reaproveita.
- [access.css](../../services/frontend/src/styles/identity/dialog/access.css) — Trava a rolagem da página enquanto a janela de acesso está aberta e a ancora perto do topo, com até 27,5 rem, altura limitada à tela e rolagem interna, com **Fechar** no canto superior direito, o cartão sem borda nem sombra próprias, o título menor e a altura reservada ao carregamento. Esmaece o fundo ao fechar e, no celular, transforma a janela numa folha presa ao pé da tela, com os cantos de cima arredondados, que se revela de baixo para cima.

## [editor/](../../services/frontend/src/styles/editor/)

- [index.ts](../../services/frontend/src/styles/editor/index.ts) — Carrega as tabelas, os formulários, o seletor de ícone e as ferramentas da área editorial. A seção editorial liga esta folha depois das folhas de identidade, conta e verificação, que trazem os formulários de conta e as linhas de configurações.

### [editor/tables/](../../services/frontend/src/styles/editor/tables/)

- [index.ts](../../services/frontend/src/styles/editor/tables/index.ts) — Reúne a caixa das tabelas, as células e os estados das listas editoriais.
- [table.css](../../services/frontend/src/styles/editor/tables/table.css) — Envolve as tabelas editoriais numa caixa com borda, rolagem lateral e sombra de repouso, com o cabeçalho numa linha, fios entre as linhas e o foco do link na linha inteira. No celular, cada linha vira um cartão em grade com o rótulo de cada célula.
- [cells.css](../../services/frontend/src/styles/editor/tables/cells.css) — Desenha a célula do registro com miniatura ou ícone, título em até duas linhas e link que cobre a linha, os atalhos e as ações acima desse link, o travessão dos valores ausentes, o sinal **Editar**, um botão discreto que ignora o ponteiro e ganha o fundo de passagem quando o ponteiro está sobre a linha, e os identificadores com reticências, e reorganiza as ações no celular.
- [states.css](../../services/frontend/src/styles/editor/tables/states.css) — Dispõe o conteúdo das páginas editoriais em grade e define a contagem no título das caixas, o estado vazio rebaixado, a paginação centralizada, as abas da questão, o cadastro rápido entre fios e a barra de filtros sem margem.

### [editor/form/](../../services/frontend/src/styles/editor/form/)

- [index.ts](../../services/frontend/src/styles/editor/form/index.ts) — Reúne a grade do formulário, a coluna lateral, os controles e as alternativas.
- [controls.css](../../services/frontend/src/styles/editor/form/controls.css) — Estiliza o campo de arquivo e seu botão nos formulários editoriais e de configurações, os campos somente para leitura sobre fundo rebaixado, a linha de marcação e o erro de campo em vermelho com ícone de alerta e entrada animada.
- [choices.css](../../services/frontend/src/styles/editor/form/choices.css) — Apresenta as alternativas em lista, cada uma com a letra numa tecla rebaixada, que recebe as cores de seleção com o foco no campo ou com a alternativa marcada, o campo que cresce com o texto e fica tracejado enquanto vazio e o botão **Correta**, com contorno de foco e as cores de seleção quando marcado. Alinha **Sem gabarito** e o gabarito importado abaixo da lista e, no celular, põe **Correta** sob o campo.
- [layout.css](../../services/frontend/src/styles/editor/form/layout.css) — Dispõe o formulário com a coluna principal e a coluna lateral fixa durante a rolagem, ajusta as áreas de texto e a janela de exclusão, cujo fundo esmaece ao fechar, e abaixo de 960 px empilha as colunas e fixa o botão principal ao pé da tela.
- [side.css](../../services/frontend/src/styles/editor/form/side.css) — Desenha os blocos da coluna lateral com título, as etiquetas de situação, os botões de largura total, a zona de exclusão depois de um fio e o aviso de conflito com a versão remota, que abre com a seta girada.

### [editor/icons/](../../services/frontend/src/styles/editor/icons/)

- [index.ts](../../services/frontend/src/styles/editor/icons/index.ts) — Carrega a grade de opções do seletor de ícone e o painel da imagem própria depois dos formulários.
- [picker.css](../../services/frontend/src/styles/editor/icons/picker.css) — Faz o seletor ocupar a largura do formulário e organiza as opções numa grade rebaixada que quebra as linhas no celular, com alvos de 44 px, passagem do ponteiro, pressão, contorno de foco na opção inteira e a escolhida com as cores de seleção e o nome em negrito, inclusive nas cores forçadas.
- [upload.css](../../services/frontend/src/styles/editor/icons/upload.css) — Apresenta o envio da imagem própria numa caixa com sombra de repouso, a prévia emoldurada ao lado dos campos e a entrada animada, empilhada no celular.

### [editor/tools/](../../services/frontend/src/styles/editor/tools/)

- [index.ts](../../services/frontend/src/styles/editor/tools/index.ts) — Reúne a **Visão geral**, a importação e exportação e as pistas.
- [overview.css](../../services/frontend/src/styles/editor/tools/overview.css) — Ancora o menu **Criar registro** ao botão do cabeçalho, destaca a contagem de registros por coleção e desenha a lista da família do registro com a contagem de cada item. No celular, compacta as linhas da **Visão geral** com a ação alinhada à direita e abre o menu a partir da esquerda.
- [transfer.css](../../services/frontend/src/styles/editor/tools/transfer.css) — Desenha a área de escolha do pacote, com o ícone neutro alinhado à primeira linha do texto e o botão centralizado na altura, que realça a borda sob o ponteiro e no foco, o progresso da importação, o recibo em tom de sucesso com as categorias provisórias e a lista numerada dos volumes de exportação, que abre com transição.
- [hints.css](../../services/frontend/src/styles/editor/tools/hints.css) — Apresenta as pistas numeradas com a etiqueta na cor da área, o enunciado de referência com rolagem própria no computador e o aviso animado da versão atual.

## [home/](../../services/frontend/src/styles/home/)

- [index.ts](../../services/frontend/src/styles/home/index.ts) — Une os estilos do painel e da apresentação do Início aos das seções de caminhos, caderno e perguntas.

### [home/about/](../../services/frontend/src/styles/home/about/)

- [index.ts](../../services/frontend/src/styles/home/about/index.ts) — Carrega **Continuar estudando**, **Para hoje**, a coluna das dúvidas e o painel das perguntas frequentes.
- [resume.css](../../services/frontend/src/styles/home/about/resume.css) — Desenha **Continuar estudando** como painel de linhas navegáveis com ícone do tipo, título cortado em uma linha e tipo do registro, além do esqueleto da leitura e do convite do caderno vazio, com o estado vazio no padrão de ícone numa vaga de 40 px à esquerda do texto e da ação.
- [today.css](../../services/frontend/src/styles/home/about/today.css) — Organiza **Para hoje** em cartões com ícone, título, contagem destacada e uma linha de apoio, que se erguem ao passar o ponteiro.
- [faq.css](../../services/frontend/src/styles/home/about/faq.css) — Dá à faixa Sobre o Atlas do Início o fundo rebaixado e o respiro e põe a apresentação curta como descrição da caixa única que reúne as perguntas frequentes.
- [items.css](../../services/frontend/src/styles/home/about/items.css) — Reúne as perguntas frequentes num único painel com linhas de 60 px, ícone discreto que assume a cor de destaque, seta giratória e resposta recuada sobre o fundo rebaixado da pergunta aberta.

### [home/bands/](../../services/frontend/src/styles/home/bands/)

- [index.ts](../../services/frontend/src/styles/home/bands/index.ts) — Carrega os cartões dos caminhos.
- [paths.css](../../services/frontend/src/styles/home/bands/paths.css) — Organiza **Comece por um caminho** numa grade de cartões com o ícone no traço de ícone, monocromático, numa vaga neutra de 40 px, o título, o apoio e a seta que avança, com borda e sombra. O ícone de cada cartão usa o ladrilho compacto do `Emblem`.

### [home/landing/](../../services/frontend/src/styles/home/landing/)

- [index.ts](../../services/frontend/src/styles/home/landing/index.ts) — Carrega o painel de estudo, a apresentação, o papel pautado e as animações de entrada.
- [dash.css](../../services/frontend/src/styles/home/landing/dash.css) — Alinha o título do painel, o aviso de entrada e os blocos do painel na mesma coluna da página, com o aviso empilhado no celular.
- [welcome.css](../../services/frontend/src/styles/home/landing/welcome.css) — Põe o título “Seu mundo de estudos.” com o marca-texto, a descrição e as ações ao lado da pilha de livros e empilha a cena depois das ações nas telas estreitas.
- [stage.css](../../services/frontend/src/styles/home/landing/stage.css) — Desenha o papel pautado, com pautas azuis e a margem vermelha, sob a pilha de livros da apresentação.
- [motion.css](../../services/frontend/src/styles/home/landing/motion.css) — Faz a apresentação subir em sequência dentro de `--duration-page` e passa o marca-texto sob “estudos.” quando o movimento é permitido.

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

- [index.ts](../../services/frontend/src/styles/practice/index.ts) — Carrega a entrada ordenada dos estilos de prática e, depois dela, a oficina de redação, as páginas de proposta, rascunho e modelo e o repertório, que ficam com a palavra final sobre as próprias telas.

### [practice/base/](../../services/frontend/src/styles/practice/base/)

- [index.ts](../../services/frontend/src/styles/practice/base/index.ts) — Agrupa a moldura das páginas de prática, a grade das páginas de detalhe, a leitura dos blocos de conteúdo e os contornos de cores forçadas.
- [access.css](../../services/frontend/src/styles/practice/base/access.css) — Mantém perceptíveis em cores forçadas a seleção invertida, o foco das teclas e das alternativas, a passagem do ponteiro nas linhas e a correção das alternativas.
- [frame.css](../../services/frontend/src/styles/practice/base/frame.css) — Ajusta a quebra de palavras longas das telas de prática, os rótulos em caixa normal e a rolagem e o foco da região de resultados.
- [kit.css](../../services/frontend/src/styles/practice/base/kit.css) — Define as ações em linha e a grade das páginas de detalhe, com a coluna principal na medida de leitura ao lado da coluna lateral e as duas empilhadas em telas estreitas.
- [reading.css](../../services/frontend/src/styles/practice/base/reading.css) — Define o componente de leitura compartilhado com a oficina, com espaçamento, citações, legendas e subitens, e as cores que ele recebe nas páginas de prática.

### [practice/catalog/](../../services/frontend/src/styles/practice/catalog/)

- [index.ts](../../services/frontend/src/styles/practice/catalog/index.ts) — Agrupa as linhas dos catálogos, a ação de cada linha, os estados vazio e de carregamento e a paginação.
- [action.css](../../services/frontend/src/styles/practice/catalog/action.css) — Desenha o verbo e o número de cada linha e os atalhos da coluna lateral, com inversão sob o ponteiro, seta que avança e verbo oculto no celular.
- [lists.css](../../services/frontend/src/styles/practice/catalog/lists.css) — Separa por filetes as linhas dos painéis de cadernos, questões e propostas, com altura mínima de 56 px, número opcional, título limitado a duas linhas e inversão de cores sob o ponteiro.
- [pager.css](../../services/frontend/src/styles/practice/catalog/pager.css) — Fecha o painel com o intervalo exibido e as teclas de página de provas, questões e redações, a página atual em vídeo invertido e a centralização no celular.
- [states.css](../../services/frontend/src/styles/practice/catalog/states.css) — Centraliza dentro do painel o aviso de busca sem resultados, esmaece as linhas durante o carregamento e escalona a entrada inicial.

### [practice/coaching/](../../services/frontend/src/styles/practice/coaching/)

- [index.ts](../../services/frontend/src/styles/practice/coaching/index.ts) — Agrupa as pistas progressivas, a classificação de erros e a resolução comentada da questão.
- [explanation.css](../../services/frontend/src/styles/practice/coaching/explanation.css) — Apresenta dentro do painel o gabarito em faixa de acerto, as partes, a justificativa e os passos da resolução comentada.
- [hints.css](../../services/frontend/src/styles/practice/coaching/hints.css) — Numera as pistas reveladas como linhas do painel, alinha a ação ao texto das pistas e anima a chegada de cada nova pista.
- [reason.css](../../services/frontend/src/styles/practice/coaching/reason.css) — Enquadra a classificação do erro em um painel com barra de título em tom de erro e opções com seleção invertida, foco visível e confirmação de salvamento.
- [solution.css](../../services/frontend/src/styles/practice/coaching/solution.css) — Transforma a barra de título da resolução em controle expansível, com o botão de conferir ou recolher, a pressão da tecla e o rótulo curto do celular.

### [practice/controls/](../../services/frontend/src/styles/practice/controls/)

- [index.ts](../../services/frontend/src/styles/practice/controls/index.ts) — Agrupa a barra de filtros, o grupo Mais filtros e a seleção de bancas.
- [boards.css](../../services/frontend/src/styles/practice/controls/boards.css) — Desenha as bancas como teclas alternáveis em uma faixa da barra de filtros, com a marca de seleção sempre visível dentro da tecla e vídeo invertido na seleção.
- [filters.css](../../services/frontend/src/styles/practice/controls/filters.css) — Desenha o grupo expansível Mais filtros como faixa da barra, com a lista resumida dos filtros que reúne e a grade dos campos adicionais.
- [forms.css](../../services/frontend/src/styles/practice/controls/forms.css) — Monta a barra de filtros em faixas separadas por filetes, distribui busca e seletores em uma linha com as ações à direita e empilha os campos no celular.

### [practice/document/](../../services/frontend/src/styles/practice/document/)

- [index.ts](../../services/frontend/src/styles/practice/document/index.ts) — Carrega o material de apoio da questão e a fonte da resolução.
- [context.css](../../services/frontend/src/styles/practice/document/context.css) — Desenha o material de apoio da questão como documento expansível em painel, com barra de título e citações destacadas.
- [source.css](../../services/frontend/src/styles/practice/document/source.css) — Formata os créditos no rodapé dos documentos de apoio e o atalho para a fonte da resolução, com ícone e legenda.

### [practice/entry/](../../services/frontend/src/styles/practice/entry/)

- [index.ts](../../services/frontend/src/styles/practice/entry/index.ts) — Importa a folha que ordena a aplicação dos estilos de prática.
- [style.css](../../services/frontend/src/styles/practice/entry/style.css) — Define a ordem dos estilos de moldura, painéis e coluna lateral, controles, catálogos, questão, resposta, orientação, simulado e resultado e aplica por último os contornos de cores forçadas.

### [practice/essay/](../../services/frontend/src/styles/practice/essay/)

- [index.ts](../../services/frontend/src/styles/practice/essay/index.ts) — Reúne as folhas de documento, as páginas de proposta e rascunho e o modelo comentado da oficina, carregados depois das folhas da oficina.
- [draft.css](../../services/frontend/src/styles/practice/essay/draft.css) — Alarga a coluna do rascunho no computador, alinha a faixa de estado e gravação, dimensiona o texto e mostra o atalho ao rascunho em telas estreitas.
- [model.css](../../services/frontend/src/styles/practice/essay/model.css) — Ajusta a medida do texto do modelo e os comentários numerados expansíveis da coluna lateral.
- [prompt.css](../../services/frontend/src/styles/practice/essay/prompt.css) — Formata a abertura, o destaque do tema e a lista de orientações da proposta com letras pixeladas.
- [sheet.css](../../services/frontend/src/styles/practice/essay/sheet.css) — Desenha as folhas da proposta como documentos com barra de título, corpo de leitura e crédito no rodapé, com a folha do tema na cor da área.

### [practice/layout/](../../services/frontend/src/styles/practice/layout/)

- [index.ts](../../services/frontend/src/styles/practice/layout/index.ts) — Agrupa os painéis com barra de título, a coluna lateral e as linhas de dados das páginas de prática.
- [facts.css](../../services/frontend/src/styles/practice/layout/facts.css) — Define a linha de metadados separada por pontos, com o primeiro item na cor da área, e a ficha de rótulos e valores da coluna lateral.
- [panel.css](../../services/frontend/src/styles/practice/layout/panel.css) — Desenha o painel de lista com borda, barra de título rebaixada e rodapé e reduz o respiro horizontal no celular.
- [rail.css](../../services/frontend/src/styles/practice/layout/rail.css) — Fixa a coluna lateral durante a rolagem, desenha seus blocos com barra de título e atalhos e a coloca abaixo da coluna principal em telas estreitas.

### [practice/outcome/](../../services/frontend/src/styles/practice/outcome/)

- [index.ts](../../services/frontend/src/styles/practice/outcome/index.ts) — Agrupa os totais, as linhas da correção por questão e as respostas de cada linha do resultado do simulado.
- [answers.css](../../services/frontend/src/styles/practice/outcome/answers.css) — Alinha em colunas a resposta, o gabarito em cor de acerto e o tempo de cada questão e os quebra em linha no celular.
- [correction.css](../../services/frontend/src/styles/practice/outcome/correction.css) — Organiza a correção em linhas numeradas com título e desfecho e recua a classificação do erro e o recomeço até a coluna do texto.
- [metrics.css](../../services/frontend/src/styles/practice/outcome/metrics.css) — Define os tons de cada desfecho e o recuo das linhas da correção e apresenta acertos, erros, omissões e alterações em uma faixa dividida em quatro, com filete superior na cor do desfecho.

### [practice/question/](../../services/frontend/src/styles/practice/question/)

- [index.ts](../../services/frontend/src/styles/practice/question/index.ts) — Agrupa a dificuldade, a folha da questão, os blocos da coluna lateral e as alternativas.
- [choices.css](../../services/frontend/src/styles/practice/question/choices.css) — Reúne as alternativas em um painel com a legenda na barra de título, linhas separadas por filetes, tecla de letra e filete azul na alternativa marcada.
- [identity.css](../../services/frontend/src/styles/practice/question/identity.css) — Representa a dificuldade por barras, espelha a seta de voltar e mantém a borda da dificuldade em cores forçadas.
- [reader.css](../../services/frontend/src/styles/practice/question/reader.css) — Espaça a folha da questão, dimensiona o enunciado e a resolução conforme a largura da tela e alinha a autoavaliação discursiva.
- [sidebar.css](../../services/frontend/src/styles/practice/question/sidebar.css) — Dimensiona as anotações e os avisos e botões dentro dos blocos da coluna lateral da questão.

### [practice/repertoire/](../../services/frontend/src/styles/practice/repertoire/)

- [index.ts](../../services/frontend/src/styles/practice/repertoire/index.ts) — Agrupa a linha expansível do repertório e a ficha com a ideia, os usos, o alcance e a fonte.
- [summary.css](../../services/frontend/src/styles/practice/repertoire/summary.css) — Alinha o título do repertório à tecla de abrir na mesma linha da coleção, com a passagem do ponteiro e o estado aberto.
- [uses.css](../../services/frontend/src/styles/practice/repertoire/uses.css) — Organiza a ficha do repertório, com a ideia, os usos na dissertação, o alcance e a fonte, e transforma usos e alcance em painéis na página própria.

### [practice/response/](../../services/frontend/src/styles/practice/response/)

- [index.ts](../../services/frontend/src/styles/practice/response/index.ts) — Carrega as ações de resposta, as cores da correção, o aviso de resultado e a somatória.
- [controls.css](../../services/frontend/src/styles/practice/response/controls.css) — Organiza a resposta e a ação **Revisar depois**, que fica verde quando marcada e carimba o ícone depois de um clique, e revela o resultado com uma expansão curta.
- [feedback.css](../../services/frontend/src/styles/practice/response/feedback.css) — Apresenta o resultado registrado com ícone, mensagem e gabarito nas cores de acerto, erro ou registro.
- [grade.css](../../services/frontend/src/styles/practice/response/grade.css) — Aplica as cores de acerto e erro às linhas corrigidas das alternativas, com filete lateral e tecla preenchida, e anima a entrada da indicação de gabarito.
- [sum.css](../../services/frontend/src/styles/practice/response/sum.css) — Reúne as proposições de somatória e a soma da seleção em um só painel, com a soma em uma faixa rebaixada.

### [practice/setup/](../../services/frontend/src/styles/practice/setup/)

- [index.ts](../../services/frontend/src/styles/practice/setup/index.ts) — Reúne os estilos do formulário de simulado, dos ajustes numéricos e do interruptor de tempo.
- [form.css](../../services/frontend/src/styles/practice/setup/form.css) — Apresenta os ajustes do simulado como linhas de rótulo e controle em um painel, com o início em uma faixa rebaixada, e as regras como lista da coluna lateral.
- [timer.css](../../services/frontend/src/styles/practice/setup/timer.css) — Alinha o interruptor de tempo livre na linha do painel e mantém o controle nativo em cores forçadas.
- [quantity.css](../../services/frontend/src/styles/practice/setup/quantity.css) — Dimensiona os ajustes de questões e minutos como teclas, distinguindo foco, ponteiro e limite atingido.

### [practice/simulation/](../../services/frontend/src/styles/practice/simulation/)

- [index.ts](../../services/frontend/src/styles/practice/simulation/index.ts) — Agrupa o caderno do simulado, o progresso, as teclas de questão e o carregamento.
- [keys.css](../../services/frontend/src/styles/practice/simulation/keys.css) — Distribui as teclas de questão em uma grade de toque de 44 px com os estados de atual, respondida e pressionada.
- [loading.css](../../services/frontend/src/styles/practice/simulation/loading.css) — Mostra blocos de carregamento discretos enquanto o caderno e a questão são preparados.
- [navigation.css](../../services/frontend/src/styles/practice/simulation/navigation.css) — Mantém no topo, durante a rolagem no computador, a faixa de estado com o título do caderno, o relógio e o progresso.
- [session.css](../../services/frontend/src/styles/practice/simulation/session.css) — Organiza a folha de questão, a paginação e a entrega, compacta a abertura durante a prova e anima a troca de etapas.

### [practice/writing/](../../services/frontend/src/styles/practice/writing/)

- [index.ts](../../services/frontend/src/styles/practice/writing/index.ts) — Reúne a página da oficina, as abas das coleções e a marca da coleção aberta, carregadas depois da entrada de prática.
- [mark.css](../../services/frontend/src/styles/practice/writing/mark.css) — Fica vazio desde que a marca da coleção aberta passou a vir das regras compartilhadas de `ui/marks/`. O arquivo pode sair junto com sua importação.
- [page.css](../../services/frontend/src/styles/practice/writing/page.css) — Define a cor e a quebra de palavras longas das páginas da oficina, a leitura dos textos em corpo maior e a seta que gira ao abrir um repertório.
- [tabs.css](../../services/frontend/src/styles/practice/writing/tabs.css) — Desenha a faixa de abas entre propostas, modelos e repertórios em três colunas, com ícones, contagens e passagem do ponteiro, e empilha rótulo e contagem no celular.

## [search/](../../services/frontend/src/styles/search/)

- [index.ts](../../services/frontend/src/styles/search/index.ts) — Carrega o menu de sugestões do cabeçalho, a página de busca, as linhas de resultado e as caixas de grupo.
- [page.css](../../services/frontend/src/styles/search/page.css) — Separa a barra de filtros dos resultados, apresenta a situação da consulta como texto simples, sem marcador de cor, e organiza o convite da página sem termo, com o ícone, o texto e **Buscar no Atlas**, que desce para a linha seguinte no celular.
- [results.css](../../services/frontend/src/styles/search/results.css) — Desenha as linhas de resultado com o ícone na cor da área, o título em até duas linhas, o contexto em letra pequena sobre a linha `.meta` compartilhada, que separa as partes por pontos, com o tipo destacado na cor da área, e a seta que avança sob o ponteiro, além do link para todas as questões, e esconde a seta no celular.
- [groups.css](../../services/frontend/src/styles/search/groups.css) — Espaça as caixas de resultados e atalhos, mantém numa linha a contagem do título de cada caixa e organiza a lista de dicas da busca sem resultados.
- [suggestions.css](../../services/frontend/src/styles/search/suggestions.css) — Abre as sugestões numa janela flutuante revelada de cima para baixo, destaca a opção ativa com as cores de seleção, colore o ícone pela área, separa o tipo e o contexto e dá acesso a todos os resultados.

## [study/](../../services/frontend/src/styles/study/)

- [index.ts](../../services/frontend/src/styles/study/index.ts) — Carrega, nesta ordem, a base das páginas de estudo, os dados e as indicações em linha, a biblioteca, os ícones das disciplinas nas listas, o curso e os treinos, o leitor com sumário, sequência e encerramento, os textos e complementos da aula, a verificação, os laboratórios, os exemplos e os exercícios.

### [study/base/](../../services/frontend/src/styles/study/base/)

- [index.ts](../../services/frontend/src/styles/study/base/index.ts) — Carrega o ritmo das páginas de estudo, os painéis, as linhas de lista e as marcas compartilhadas.
- [marks.css](../../services/frontend/src/styles/study/base/marks.css) — Define o marcador das linhas, o LED de área, o título e o detalhe da linha e o rótulo em caixa normal.
- [panel.css](../../services/frontend/src/styles/study/base/panel.css) — Desenha o painel com borda de 1 px, as barras de título dos painéis e das janelas do leitor, com título pixelado, ícone na cor da área e moldura dos ícones, e a faixa elevada das linhas de grupo com título e contagem.
- [rows.css](../../services/frontend/src/styles/study/base/rows.css) — Dispõe as linhas de grupo, de item e de rodapé na grade de três colunas, separa-as com linhas de 1 px e inverte as cores da linha sob o ponteiro, com o estado concluído em verde.
- [shell.css](../../services/frontend/src/styles/study/base/shell.css) — Mantém 32 px entre os painéis depois da abertura, monta a coluna principal com a coluna lateral fixa a partir de 961 px, formata o estado vazio com arte e anima a chegada do treino surpresa.

### [study/closing/](../../services/frontend/src/styles/study/closing/)

- [index.ts](../../services/frontend/src/styles/study/closing/index.ts) — Carrega o estado do botão de conclusão, o encerramento da aula, os painéis expansíveis e a bibliografia.
- [closing.css](../../services/frontend/src/styles/study/closing/closing.css) — Aproxima os painéis do fim da aula e distribui a faixa de ações com a conclusão e os atalhos para a aula anterior e a próxima.
- [panel.css](../../services/frontend/src/styles/study/closing/panel.css) — Estiliza a barra dos painéis de fontes e anotações na grade das linhas de grupo, com ícone da área, seta giratória e corpo do conteúdo.
- [sources.css](../../services/frontend/src/styles/study/closing/sources.css) — Organiza a bibliografia com títulos, links, autoria em caixa normal e descrições das obras.
- [state.css](../../services/frontend/src/styles/study/closing/state.css) — Define o estado concluído com as cores de sucesso e as transições do rótulo, da cor e do traço do ícone.

### [study/content/](../../services/frontend/src/styles/study/content/)

- [index.ts](../../services/frontend/src/styles/study/content/index.ts) — Carrega a tipografia de leitura, os títulos das seções, os lembretes e as tabelas comparativas.
- [comparison.css](../../services/frontend/src/styles/study/content/comparison.css) — Estiliza as tabelas comparativas que ocupam toda a coluna de leitura, com legenda, cabeçalhos sobre um fio e células.
- [material.css](../../services/frontend/src/styles/study/content/material.css) — Estiliza lembretes e retomadas da aula com título e ícone sem faixa própria e borda de destaque.
- [paper.css](../../services/frontend/src/styles/study/content/paper.css) — Define os três tamanhos de texto, a medida de leitura, o ritmo entre parágrafos, os links do conteúdo e as fórmulas.
- [prose.css](../../services/frontend/src/styles/study/content/prose.css) — Ritma as seções da teoria e formata os títulos de capítulo com a marca da área, o parágrafo de abertura e o prefácio.

### [study/contents/](../../services/frontend/src/styles/study/contents/)

- [index.ts](../../services/frontend/src/styles/study/contents/index.ts) — Carrega o menu do sumário, suas entradas e o sumário da coluna lateral.
- [entries.css](../../services/frontend/src/styles/study/contents/entries.css) — Alinha as entradas do sumário à grade das linhas, numera-as com algarismos tabulares, recua os níveis de profundidade, inverte as cores sob o ponteiro e amplia os alvos no celular.
- [menu.css](../../services/frontend/src/styles/study/contents/menu.css) — Abre o sumário em um popover ancorado ao botão, com entrada curta e posição alternativa quando falta espaço.
- [outline.css](../../services/frontend/src/styles/study/contents/outline.css) — Mostra o painel do sumário na coluna lateral a partir de 961 px e esconde o botão do popover nessas larguras.

### [study/course/](../../services/frontend/src/styles/study/course/)

- [index.ts](../../services/frontend/src/styles/study/course/index.ts) — Carrega as etapas expansíveis do curso e a ficha da coluna lateral.
- [directory.css](../../services/frontend/src/styles/study/course/directory.css) — Estiliza as etapas e unidades expansíveis com número pixelado, contagem, seta giratória e resumo sem marcador nativo.
- [sheet.css](../../services/frontend/src/styles/study/course/sheet.css) — Organiza a ficha da coluna lateral em linhas de termo e valor e o texto de apoio dos painéis laterais.

### [study/examples/](../../services/frontend/src/styles/study/examples/)

- [index.ts](../../services/frontend/src/styles/study/examples/index.ts) — Reúne o corpo dos exemplos, a citação da questão de origem, a revelação da solução e os exemplos autorais.
- [card.css](../../services/frontend/src/styles/study/examples/card.css) — Separa as linhas do exemplo e formata o enunciado, o texto de apoio e o ponto de partida com fio lateral, sem caixas aninhadas.
- [citation.css](../../services/frontend/src/styles/study/examples/citation.css) — Apresenta a citação da questão de origem como primeira linha do exemplo, com ícone da área, rótulo e destino, e dá à citação sem fonte a mesma grade, sem indicação nem inversão sob o ponteiro.
- [solution.css](../../services/frontend/src/styles/study/examples/solution.css) — Desenha a faixa que revela a resolução, alterna seu rótulo e anima a abertura com os tokens de painel.
- [worked.css](../../services/frontend/src/styles/study/examples/worked.css) — Formata os exemplos autorais, a definição em duas colunas entre fios, empilhada até 720 px, e as cenas dos exemplos guiados com fio lateral.

### [study/exercises/](../../services/frontend/src/styles/study/exercises/)

- [index.ts](../../services/frontend/src/styles/study/exercises/index.ts) — Carrega a janela de exercício, as anotações, o retorno da resolução e a questão de aplicação.
- [feedback.css](../../services/frontend/src/styles/study/exercises/feedback.css) — Numera os passos da resolução, destaca as respostas com as cores de sucesso e organiza o raciocínio dos exercícios.
- [notes.css](../../services/frontend/src/styles/study/exercises/notes.css) — Organiza os campos de anotação e de resposta, o botão de salvar e a dica do caderno.
- [application.css](../../services/frontend/src/styles/study/exercises/application.css) — Ajusta a linha da questão de prova associada no painel de aplicação.
- [task.css](../../services/frontend/src/styles/study/exercises/task.css) — Dispõe a categoria, o título, o enunciado com fio lateral e a faixa de resposta de cada exercício do leitor.

### [study/disciplines/](../../services/frontend/src/styles/study/disciplines/)

- [index.ts](../../services/frontend/src/styles/study/disciplines/index.ts) — Carrega as linhas com ícone de disciplina logo depois da biblioteca.
- [rows.css](../../services/frontend/src/styles/study/disciplines/rows.css) — Alinha o ícone das linhas de cursos e trilhas na coluna do marcador, dá a ele um fundo escuro quando a linha se inverte e alarga essa coluna em todo o painel no celular.

### [study/facts/](../../services/frontend/src/styles/study/facts/)

- [index.ts](../../services/frontend/src/styles/study/facts/index.ts) — Carrega os dados e as indicações em linha logo depois da base, antes das folhas das áreas.
- [facts.css](../../services/frontend/src/styles/study/facts/facts.css) — Separa os dados por ponto, destaca os dados das barras de título com texto de apoio, números tabulares e espaço maior em volta do ponto e formata a indicação com seta, que avança ao passar o ponteiro e mostra só a seta até 720 px.

### [study/labs/](../../services/frontend/src/styles/study/labs/)

- [index.ts](../../services/frontend/src/styles/study/labs/index.ts) — Carrega as janelas dos laboratórios, suas medidas, o laboratório guiado e as etapas de cada escolha.
- [lab.css](../../services/frontend/src/styles/study/labs/lab.css) — Estiliza o laboratório do estudo guiado e as escolhas em vídeo invertido compartilhadas com o polinômio.
- [measures.css](../../services/frontend/src/styles/study/labs/measures.css) — Desenha o circuito sobre papel e organiza o campo de raciocínio, os controles deslizantes, a tabela de medidas com rolagem horizontal e as mensagens dos laboratórios.
- [pilots.css](../../services/frontend/src/styles/study/labs/pilots.css) — Compõe as janelas dos laboratórios de circuito e de juros com corpo focável em uma coluna que não ultrapassa a janela, títulos e opções de escolha.
- [steps.css](../../services/frontend/src/styles/study/labs/steps.css) — Anima a troca de etapa do laboratório guiado e do polinômio e organiza os termos e a interpretação de cada etapa, empilhados até 720 px.

### [study/library/](../../services/frontend/src/styles/study/library/)

- [index.ts](../../services/frontend/src/styles/study/library/index.ts) — Carrega a faixa de áreas, os ajustes da faixa de filtros e a paginação da biblioteca.
- [areas.css](../../services/frontend/src/styles/study/library/areas.css) — Divide a faixa de áreas em partes iguais como a faixa de seções, com o ícone ao lado do nome e das contagens de cursos e aulas separadas por um ponto na cor do texto, seleção em vídeo invertido com o ícone sobre fundo escuro, grade de duas colunas até 860 px e ícone acima do texto até 480 px.
- [filter.css](../../services/frontend/src/styles/study/library/filter.css) — Aproxima a faixa de filtros da faixa de áreas e dá mais largura à pesquisa.
- [results.css](../../services/frontend/src/styles/study/library/results.css) — Desenha a faixa de paginação com a página atual em vídeo invertido e contorno no modo de alto contraste.

### [study/reader/](../../services/frontend/src/styles/study/reader/)

- [index.ts](../../services/frontend/src/styles/study/reader/index.ts) — Carrega a grade do leitor, as abas de modo, a barra de ferramentas e o tamanho do texto.
- [frame.css](../../services/frontend/src/styles/study/reader/frame.css) — Distribui a abertura em toda a largura, a coluna de leitura e a coluna lateral fixa com 32 px entre os painéis, a linha de metadados e a coluna única em telas estreitas.
- [rail.css](../../services/frontend/src/styles/study/reader/rail.css) — Desenha as abas de modo e a seleção em vídeo invertido que desliza entre elas, com contorno no modo de alto contraste.
- [sizes.css](../../services/frontend/src/styles/study/reader/sizes.css) — Agrupa os botões de tamanho do texto com a escolha atual em vídeo invertido.
- [toolbar.css](../../services/frontend/src/styles/study/reader/toolbar.css) — Fixa a faixa de abas ao rolar, posiciona o sumário e o tamanho do texto e reorganiza as abas em cada largura da coluna.

### [study/sequence/](../../services/frontend/src/styles/study/sequence/)

- [index.ts](../../services/frontend/src/styles/study/sequence/index.ts) — Carrega as linhas do painel da sequência e a introdução da unidade.
- [rows.css](../../services/frontend/src/styles/study/sequence/rows.css) — Separa as linhas do painel da sequência, reforça os títulos e mantém aberta em destaque a introdução da unidade.
- [unit.css](../../services/frontend/src/styles/study/sequence/unit.css) — Apresenta a introdução da unidade com o texto, os links das aulas e a aula atual em vídeo invertido.

### [study/supplements/](../../services/frontend/src/styles/study/supplements/)

- [index.ts](../../services/frontend/src/styles/study/supplements/index.ts) — Carrega a janela de fórmulas, os conceitos da unidade, as figuras da teoria e a seção de método.
- [figures.css](../../services/frontend/src/styles/study/supplements/figures.css) — Desenha as barras de frações e o polinômio em molduras e as versões para impressão.
- [formulas.css](../../services/frontend/src/styles/study/supplements/formulas.css) — Organiza o corpo das janelas de fórmulas e conceitos, o rótulo das equações e o poço que as apresenta.
- [method.css](../../services/frontend/src/styles/study/supplements/method.css) — Define a introdução, as etapas numeradas e as notas com fio lateral do método dentro da aula.
- [terms.css](../../services/frontend/src/styles/study/supplements/terms.css) — Lista os termos da unidade em duas colunas e separa as seções da matéria em detalhe.

### [study/training/](../../services/frontend/src/styles/study/training/)

- [index.ts](../../services/frontend/src/styles/study/training/index.ts) — Carrega a faixa de progresso, as linhas de atividade, as ações da linha e o treino surpresa.
- [actions.css](../../services/frontend/src/styles/study/training/actions.css) — Define o link do destino da atividade com seta e o botão de conclusão, com o ícone sempre visível, o estado concluído em verde e o carimbo só depois de um clique.
- [activities.css](../../services/frontend/src/styles/study/training/activities.css) — Organiza as linhas de atividade agrupadas com ícone, número que fica verde ao concluir, título, duração e ações.
- [challenge.css](../../services/frontend/src/styles/study/training/challenge.css) — Limita a largura do painel do treino surpresa, dispõe as questões e a última linha com a correção e colore o retorno geral.
- [overview.css](../../services/frontend/src/styles/study/training/overview.css) — Empilha a faixa de progresso e o painel de etapas, organiza a porcentagem pixelada, a barra tracejada nativa em cores forçadas e a contagem, e inverte as cores da etapa aberta com anel escuro sob o foco.

### [study/verification/](../../services/frontend/src/styles/study/verification/)

- [index.ts](../../services/frontend/src/styles/study/verification/index.ts) — Carrega a verificação da aula, as questões compartilhadas com o treino surpresa, o retorno de cada questão e os marcos da aula rápida.
- [assessment.css](../../services/frontend/src/styles/study/verification/assessment.css) — Organiza a linha que inicia a verificação, expande o formulário com a entrada das questões e apresenta o placar.
- [questions.css](../../services/frontend/src/styles/study/verification/questions.css) — Estiliza as questões da verificação e do treino surpresa, com legenda pixelada na cor da área, alternativas com letra, seleção, foco por teclado e estado desativado.
- [quick.css](../../services/frontend/src/styles/study/verification/quick.css) — Alinha os marcos da aula rápida à grade das linhas, com estado concluído em verde e a ação abaixo do título no celular.
- [results.css](../../services/frontend/src/styles/study/verification/results.css) — Apresenta o retorno de cada questão e pinta o retorno e as alternativas marcadas com `data-correct` nas cores de sucesso e de erro.

## [ui/](../../services/frontend/src/styles/ui/)

- [index.ts](../../services/frontend/src/styles/ui/index.ts) — Abre a cascata com os tokens, a base do documento, os controles, as superfícies, a página, o cabeçalho, a marca de seleção, o rodapé, as interações, as cenas 3D, os ícones de categorias e disciplinas e a barra de filtros com sua folha, antes das folhas de cada área.

### [ui/tokens/](../../services/frontend/src/styles/ui/tokens/)

- [index.ts](../../services/frontend/src/styles/ui/tokens/index.ts) — Carrega os tokens de cor, tipografia, espaço e movimento antes de qualquer regra que os consome.
- [color.css](../../services/frontend/src/styles/ui/tokens/color.css) — Define cada token de cor com `light-dark()`, um valor para o tema claro e outro para o escuro: superfícies, linhas, textos, a escala de azul ordenada por contraste com o fundo, o azul de caneta das ações, o foco, a seleção preenchida, o marca-texto, os estados e o papel das figuras. A raiz segue o sistema, e `data-theme="light"` ou `"dark"` fixa o esquema de cores.
- [type.css](../../services/frontend/src/styles/ui/tokens/type.css) — Declara as famílias Schibsted Grotesk (texto e campos), Instrument Sans (títulos, navegação e rótulos) e a monoespaçada do sistema, a escala de texto e de títulos, as entrelinhas, o espaçamento negativo dos títulos, que aperta mais os tamanhos grandes do que os pequenos, e os pesos.
- [space.css](../../services/frontend/src/styles/ui/tokens/space.css) — Fixa espaçamentos, raios, largura da página, alturas de controle, relevos de tecla e de janela e o padrão pontilhado das transições.
- [motion.css](../../services/frontend/src/styles/ui/tokens/motion.css) — Centraliza curvas, durações, o intervalo de escalonamento e as cadências e zera todas as durações quando a pessoa prefere movimento reduzido.

### [ui/areas/](../../services/frontend/src/styles/ui/areas/)

- [index.ts](../../services/frontend/src/styles/ui/areas/index.ts) — Carrega as cores das áreas logo depois dos tokens.
- [areas.css](../../services/frontend/src/styles/ui/areas/areas.css) — Define a cor de cada área nos dois temas, legível como texto sobre as superfícies, e a expõe como `--area` em `data-area`, com o fundo `--area-surface`, a linha `--area-line` e o tom sólido `--area-solid` derivados.

### [ui/document/](../../services/frontend/src/styles/ui/document/)

- [index.ts](../../services/frontend/src/styles/ui/document/index.ts) — Carrega as fontes, os estilos básicos, os recursos de acessibilidade e as transições de página.
- [fonts.css](../../services/frontend/src/styles/ui/document/fonts.css) — Registra as fontes locais Instrument Sans e Schibsted Grotesk, ambas variáveis, com troca imediata e intervalos Unicode latinos.
- [base.css](../../services/frontend/src/styles/ui/document/base.css) — Aplica o tema escuro ao documento, a hierarquia dos títulos, os links, a seleção de texto e a largura do conteúdo.
- [access.css](../../services/frontend/src/styles/ui/document/access.css) — Exibe o salto para o conteúdo, que só ganha sombra ao receber o foco, para que a sombra não vaze no topo da página, desenha o foco azul (azul de caneta no claro, azul-claro no escuro), oferece o texto apenas para leitores de tela e adapta o modo de cores forçadas.
- [motion.css](../../services/frontend/src/styles/ui/document/motion.css) — Declara `--tint-time` e `--key-time`, que fazem os estados engajados entrarem rápido e voltarem devagar, desenha a faixa de carregamento e os quadros-chave compartilhados de entrada.

### [ui/controls/](../../services/frontend/src/styles/ui/controls/)

- [index.ts](../../services/frontend/src/styles/ui/controls/index.ts) — Carrega botões, campos, escolhas e etiquetas compartilhados.
- [button.css](../../services/frontend/src/styles/ui/controls/button.css) — Desenha o botão em relevo de tecla e suas variantes principal, discreta, de perigo e compacta, com pressão que dispensa o deslocamento no movimento reduzido.
- [field.css](../../services/frontend/src/styles/ui/controls/field.css) — Dá aos campos, às seleções e às áreas de texto a mesma superfície, a borda de 1 px que se reforça ao passar o ponteiro, a altura dos botões e um leve poço interno, com a seta de 16 px nas seleções, rótulos, dicas e estados inválido e desativado. A seta das seleções desce 1 px para o centro óptico do texto, e o botão nativo de limpar a busca só ocupa espaço quando há texto.
- [choice.css](../../services/frontend/src/styles/ui/controls/choice.css) — Redesenha caixas de seleção, opções e interruptores com marca pixelada e transições de estado.
- [tag.css](../../services/frontend/src/styles/ui/controls/tag.css) — Define etiquetas, indicadores de área, teclas, grupos de ações, rótulos de apoio e o sobretítulo `.eyebrow.signal`, uma etiqueta pequena no tom da área, com cantos de 4 px, ícone opcional e fundo mais forte quando é link.

### [ui/sets/](../../services/frontend/src/styles/ui/sets/)

- [index.ts](../../services/frontend/src/styles/ui/sets/index.ts) — Carrega os grupos de controles depois dos controles isolados.
- [segmented.css](../../services/frontend/src/styles/ui/sets/segmented.css) — Divide o controle segmentado em partes iguais numa trilha de 36 px com 2 px de folga e desliza o marcador da escolha, no tom suave de seleção com sombra discreta, entre as partes, de imediato com movimento reduzido. A variante `compact` mostra só os ícones, com o nome no título.
- [group.css](../../services/frontend/src/styles/ui/sets/group.css) — Junta botões vizinhos em `.group`, com bordas compartilhadas e cantos só nas pontas, e organiza a barra de ferramentas `.toolbar` com divisores `.toolbar-divider` e o empurrão `.push`.
- [chips.css](../../services/frontend/src/styles/ui/sets/chips.css) — Desenha os filtros `.chip`, com caixa nativa escondida, contagem `.count`, foco no próprio filtro e preenchimento de seleção quando marcado ou pressionado.
- [tabs.css](../../services/frontend/src/styles/ui/sets/tabs.css) — Desenha a faixa de abas locais `.tabs` sob o cabeçalho da página, com rolagem horizontal no celular, e preenche a aba atual quando a faixa não usa a marca deslizante.

### [ui/sheet/](../../services/frontend/src/styles/ui/sheet/)

- [index.ts](../../services/frontend/src/styles/ui/sheet/index.ts) — Carrega a caixa de conteúdo e os dados rotulados depois das superfícies.
- [sheet.css](../../services/frontend/src/styles/ui/sheet/sheet.css) — Desenha a caixa `.sheet` com cabeçalho rebaixado, sem barra colorida, rótulo `.sheet-label`, número `.sheet-number`, corpo, rodapé, divisor interno e as variantes de leitura e discreta, além da pilha `.sheet-stack`.
- [facts.css](../../services/frontend/src/styles/ui/sheet/facts.css) — Organiza os dados em `.facts` e `.fact`, com o rótulo em `--text-soft` de peso normal acima do valor em negrito e algarismos tabulares, a referência de prova `.reference` e a linha de ações `.action-row`.

### [ui/surfaces/](../../services/frontend/src/styles/ui/surfaces/)

- [index.ts](../../services/frontend/src/styles/ui/surfaces/index.ts) — Carrega painéis, sobreposições, tabelas e mensagens de estado.
- [panel.css](../../services/frontend/src/styles/ui/surfaces/panel.css) — Define painéis, janelas com barra de título e cartões que se erguem com sombra rígida ao receber o ponteiro.
- [overlay.css](../../services/frontend/src/styles/ui/surfaces/overlay.css) — Anima a entrada e a saída das janelas modais e do fundo pontilhado e estiliza as dicas flutuantes.
- [table.css](../../services/frontend/src/styles/ui/surfaces/table.css) — Organiza tabelas densas e linhas de metadados em fonte pixelada, em caixa normal. A linha `.meta` separa seus itens por um ponto médio desenhado no CSS, sem ponto no começo das linhas quebradas.
- [feedback.css](../../services/frontend/src/styles/ui/surfaces/feedback.css) — Desenha barras de progresso segmentadas, esqueletos de carregamento, avisos com fundo e borda do tom, sem faixa lateral, e reticências animadas.

### [ui/page/](../../services/frontend/src/styles/ui/page/)

- [index.ts](../../services/frontend/src/styles/ui/page/index.ts) — Carrega o layout, a abertura das páginas, o conteúdo rico e os estados vazios e de erro.
- [layout.css](../../services/frontend/src/styles/ui/page/layout.css) — Oferece pilhas, grades, o layout de detalhe `.detail` (coluna principal `.detail-main` e coluna lateral `.detail-rail`, com `.split` como sinônimo), cabeçalhos de seção e colunas fixas sob `--sticky-top`.
- [frame.css](../../services/frontend/src/styles/ui/page/frame.css) — Monta a moldura da aplicação numa grade com a barra no topo, o menu lateral de `--side` à esquerda e o conteúdo à direita, sem rodapé, anima a largura do menu ao recolher, define `--bar-height`, `--sticky-top` e o recuo de rolagem, o respiro da página e o caminho, que no celular fica numa linha cortada pelo início.
- [content.css](../../services/frontend/src/styles/ui/page/content.css) — Apresenta o conteúdo rico com listas, citações, código, tabelas, fórmulas KaTeX e figuras sobre papel claro.
- [states.css](../../services/frontend/src/styles/ui/page/states.css) — Organiza os estados vazios com o ícone numa vaga neutra de 40 px à esquerda, alinhada à primeira linha, e o título, o texto e a ação na coluna da direita, além das linhas de caminhos das páginas de erro, montadas sobre o painel `.board`.

### [ui/heading/](../../services/frontend/src/styles/ui/heading/)

- [index.ts](../../services/frontend/src/styles/ui/heading/index.ts) — Carrega o cabeçalho da página e a área da arte, logo depois da página na cascata.
- [masthead.css](../../services/frontend/src/styles/ui/heading/masthead.css) — Dispõe o cabeçalho de página `.masthead`: sobretítulo, título, descrição, linha de metadados `.masthead-meta`, ações `.masthead-actions` à direita e arte opcional, fechados por uma linha fina. O espaço entre a descrição e o que vem depois é igual ao espaço até a linha, pelo token `--gap-head`. No celular, tudo empilha e as ações ocupam a largura. As fichas de dados do cabeçalho mantêm o espaço comum entre o número e a palavra.
- [art.css](../../services/frontend/src/styles/ui/heading/art.css) — Dimensiona a ilustração do cabeçalho em 96 px, esconde-a no celular e mantém a capa (`data-cover`) numa moldura no tom da área, também no celular.

### [ui/board/](../../services/frontend/src/styles/ui/board/)

- [index.ts](../../services/frontend/src/styles/ui/board/index.ts) — Carrega o painel de lista compartilhado. Vem depois da faixa de título e antes do cabeçalho na cascata.
- [board.css](../../services/frontend/src/styles/ui/board/board.css) — Define o painel `.board` com barra de título rebaixada (`.board-head`), subtítulo (`.board-title`), linhas separadas por fios (`.board-row`), pilha de painéis e recuo menor quando o painel tem menos de 34rem.

### [ui/strip/](../../services/frontend/src/styles/ui/strip/)

- [index.ts](../../services/frontend/src/styles/ui/strip/index.ts) — Carrega a barra de filtros compartilhada e seus campos com rótulo colado.
- [strip.css](../../services/frontend/src/styles/ui/strip/strip.css) — Define a barra `.strip`, uma faixa de uma linha com borda que quebra quando falta espaço e leva os botões a 44 px, ocupando a largura toda no celular.
- [field.css](../../services/frontend/src/styles/ui/strip/field.css) — Cola o rótulo em Instrument Sans à esquerda de cada campo `.strip-field`, com controles de 44 px e rótulo de largura mínima no celular.

### [ui/status/](../../services/frontend/src/styles/ui/status/)

- [index.ts](../../services/frontend/src/styles/ui/status/index.ts) — Carrega o indicador de conexão, o botão de pausa, o painel de aparência e a pausa das animações em laço.
- [status.css](../../services/frontend/src/styles/ui/status/status.css) — Desenha a conexão como um ponto verde na barra, com o nome só para leitores de tela, e, quando a raiz recebe `data-offline`, troca para âmbar e mostra a faixa **Sem conexão** sob a barra.
- [toggle.css](../../services/frontend/src/styles/ui/status/toggle.css) — Desenha o botão **Pausar animações** como linha do painel de aparência, transforma o símbolo de pausa em reprodução e troca o rótulo sem mudar a largura quando a raiz está pausada. O acesso à aparência só aparece depois que o script marca a raiz com `data-motion`.
- [appearance.css](../../services/frontend/src/styles/ui/status/appearance.css) — Organiza o painel **Aparência** com o seletor de tema e a pausa das animações.
- [pause.css](../../services/frontend/src/styles/ui/status/pause.css) — Reúne a pausa de toda animação em laço, como a faixa corrida, os esqueletos, as reticências, a faixa de carregamento e a sincronização do caderno, com `animation-play-state: paused` sob `data-motion="paused"`.

### [ui/about/](../../services/frontend/src/styles/ui/about/)

- [index.ts](../../services/frontend/src/styles/ui/about/index.ts) — Carrega o menu **Mais** depois das interações, para que a posição ancorada vença a do menu genérico.
- [more.css](../../services/frontend/src/styles/ui/about/more.css) — Desenha o item **Mais** como uma linha do menu lateral e ancora seu menu acima dele, desenrolando de baixo para cima, com o item aberto no fundo suave.

### [ui/brand/](../../services/frontend/src/styles/ui/brand/)

- [index.ts](../../services/frontend/src/styles/ui/brand/index.ts) — Carrega a marca do Atlas, usada no cabeçalho. Vem antes do cabeçalho na cascata.
- [brand.css](../../services/frontend/src/styles/ui/brand/brand.css) — Compõe a assinatura com o símbolo de 28 px e o nome “Atlas” ao lado, e leva a marca à cor de link sob o ponteiro.

### [ui/header/](../../services/frontend/src/styles/ui/header/)

- [index.ts](../../services/frontend/src/styles/ui/header/index.ts) — Carrega a barra superior do painel, a barra pública, os menus da barra e a busca.
- [bar.css](../../services/frontend/src/styles/ui/header/bar.css) — Fixa a barra superior de `--bar-height` no topo numa grade de três colunas que centraliza a busca entre o grupo da marca e o grupo dos atalhos. Os botões da barra têm 40 px, ou 44 px no toque. Abaixo de 1600 px os atalhos mostram só o ícone com o nome acessível e a dica; abaixo de 1024 px a barra deixa de ser fixa, mostra **Menu**, a lupa, o caderno e **Entrar**, e esconde os demais atalhos, que vão para a gaveta.
- [public.css](../../services/frontend/src/styles/ui/header/public.css) — Desenha a barra pública das instalações protegidas: a marca por extenso, os atalhos de texto, **Aparência**, **Criar conta** e **Entrar**, com os atalhos numa linha rolável no celular. No celular, a barra fica numa só linha, sem os atalhos.
- [menu.css](../../services/frontend/src/styles/ui/header/menu.css) — Ancora o menu **Aparência** da barra sob seu botão quando o navegador oferece posicionamento por âncora e o alinha à direita sob a barra nos demais.
- [search.css](../../services/frontend/src/styles/ui/header/search.css) — Apresenta a busca como um campo largo com lupa, atalho de teclado e botão de envio, o acesso de entrada do acervo restrito e, abaixo de 1024 px, a folha de busca que se desenrola do topo quando a lupa é tocada.

### [ui/sidebar/](../../services/frontend/src/styles/ui/sidebar/)

- [index.ts](../../services/frontend/src/styles/ui/sidebar/index.ts) — Carrega o menu lateral depois da barra superior: base, grupos, trilho e gaveta.
- [base.css](../../services/frontend/src/styles/ui/sidebar/base.css) — Estica o menu lateral até o fim da página, com o fundo e o fio colados à borda, e fixa sob a barra a coluna interna com a área rolável e o pé da conta, com uma coluna de ícones de 28 px (`--side-slot`) e um intervalo único (`--side-gap`) para que ícones, o item **Mais** e o avatar fiquem no mesmo eixo e os rótulos comecem na mesma posição, linhas discretas de 36 px com ícone fino e rótulo de 14 px, o fundo sutil na página aberta, o botão de subseções e as subpáginas alinhadas ao texto da seção.
- [groups.css](../../services/frontend/src/styles/ui/sidebar/groups.css) — Esconde as subpáginas de Provas e Treinos e as revela ao passar o ponteiro (com atraso curto ao sair), com o foco do teclado, pelo botão de subseções ou quando a página aberta está na seção, e as mostra de imediato com as animações pausadas.
- [rail.css](../../services/frontend/src/styles/ui/sidebar/rail.css) — Quando o menu tem menos de 120 px (trilho entre 1024 e 1279 px ou menu recolhido), esconde os rótulos, mostra dicas que entram rápido e saem devagar e abre as subpáginas num painel flutuante à direita, com o nome da seção, que se desenrola na entrada e se recolhe na saída.
- [drawer.css](../../services/frontend/src/styles/ui/sidebar/drawer.css) — Abaixo de 1024 px, transforma o menu numa gaveta que desliza da esquerda sobre um fundo escurecido, com alvos de 44 px e a conta no pé.

### [ui/marks/](../../services/frontend/src/styles/ui/marks/)

- [index.ts](../../services/frontend/src/styles/ui/marks/index.ts) — Carrega, depois do cabeçalho, o estilo único da marca de seleção e os dois modos de deslizá-la.
- [mark.css](../../services/frontend/src/styles/ui/marks/mark.css) — Define o único estilo da marca de seleção em vídeo invertido, com `--select` sob o texto em `--select-ink`, para o cabeçalho e para as faixas de abas, e o contorno que a substitui nas cores forçadas.
- [slide.css](../../services/frontend/src/styles/ui/marks/slide.css) — Desliza a marca do cabeçalho com `translate` e `scale` até o destino durante a navegação e a nomeia nos dois documentos para que a View Transition a leve até a aba de destino, com o ícone e o rótulo surgindo sobre ela.
- [clip.css](../../services/frontend/src/styles/ui/marks/clip.css) — Cria a marca de cada aba das faixas marcadas com `data-tab-strip`, recorta-a por `--tab-clip`, anima o recorte com `--ease-out` e inverte por diferença os rótulos que ela atravessa.

### [ui/transitions/](../../services/frontend/src/styles/ui/transitions/)

- [index.ts](../../services/frontend/src/styles/ui/transitions/index.ts) — Carrega a chegada da página, a inversão em bloco das linhas e a troca de rótulos.
- [page.css](../../services/frontend/src/styles/ui/transitions/page.css) — Define a chegada da página na direção de leitura, com esmaecimento só na View Transition, e o deslizamento sem esmaecer que serve de alternativa antes da primeira pintura. As trocas na mesma página dos tipos `atlas-swap` e `atlas-theme` não nomeiam o conteúdo, e a troca de tema usa o esmaecimento padrão do navegador.
- [invert.css](../../services/frontend/src/styles/ui/transitions/invert.css) — Faz a linha marcada com `data-invert` e todos os descendentes trocarem cor, fundo e borda com a mesma duração, sem descompasso de contraste.
- [swap.css](../../services/frontend/src/styles/ui/transitions/swap.css) — Sobrepõe os rótulos de `.swap` numa única célula, para que a troca de texto mantenha a largura, e anima a saída e a entrada de cada rótulo.

### [ui/interaction/](../../services/frontend/src/styles/ui/interaction/)

- [index.ts](../../services/frontend/src/styles/ui/interaction/index.ts) — Carrega os painéis expansíveis, a ação de limpar filtros, os avisos transitórios e os menus flutuantes.
- [disclosure.css](../../services/frontend/src/styles/ui/interaction/disclosure.css) — Anima os painéis nativos nos dois sentidos e retira o conteúdo do percurso do teclado assim que a seção fecha.
- [filters.css](../../services/frontend/src/styles/ui/interaction/filters.css) — Mostra a ação de limpar ao detectar campos nomeados ativos ou rascunhos, ignorando a busca interna dos menus, anima sua entrada e respeita a preferência de movimento reduzido.
- [toast.css](../../services/frontend/src/styles/ui/interaction/toast.css) — Posiciona o aviso transitório em janela sem faixa colorida, com contagem visual do tempo e saída lateral.
- [menu.css](../../services/frontend/src/styles/ui/interaction/menu.css) — Desenha o menu flutuante `.menu` aberto com a Popover API, que se desenrola da borda do acionador sem esmaecer na entrada e se recolhe com esmaecimento na saída, e seus rótulos e itens com o atual preenchido.

### [ui/filters/](../../services/frontend/src/styles/ui/filters/)

- [index.ts](../../services/frontend/src/styles/ui/filters/index.ts) — Carrega a barra de filtros, os botões de cada filtro e os menus ancorados.
- [bar.css](../../services/frontend/src/styles/ui/filters/bar.css) — Põe a barra `.filters` numa caixa com o mesmo intervalo `--gap-bar` entre todos os controles: a busca de lupa interna, os botões dos filtros e, depois de um fio com o mesmo espaço dos dois lados, **Limpar filtros**. No celular, a primeira linha traz a busca e o botão **Filtros (n)** na mesma altura, que encolhe para o ícone e a contagem quando a barra marca `data-narrow` ou abaixo de 360 px, e a segunda, só com filtro ativo, reúne as etiquetas aplicadas, que rolam de lado, e **Limpar filtros**; sem busca, tudo fica numa só linha. A busca cresce até o recuo final da caixa, e a barra sem busca perde a moldura e encolhe até o conteúdo.
- [facet.css](../../services/frontend/src/styles/ui/filters/facet.css) — Desenha os botões dos filtros com o aspecto dos campos (superfície, borda de 1 px que se reforça ao passar o ponteiro, rótulo de 14 px e seta de 16 px em `--text-soft` que gira ao abrir), no tom suave de seleção quando abertos ou escolhidos, e une o valor escolhido, com o rótulo discreto e o valor em negrito, e o botão de remover num só controle com um fio entre as partes, a 16 px da seta e do ×. A seta desce 1 px para alinhar ao centro óptico do texto.
- [menu.css](../../services/frontend/src/styles/ui/filters/menu.css) — Ancora o menu `.filters-menu` ao botão pelo posicionamento por âncora, com centralização quando o navegador não o oferece, e organiza a busca, a lista rolável numa coluna que corta os rótulos longos com reticências, a marca da opção escolhida, que entra com uma escala curta, as contagens e o aviso de nenhuma opção.

### [ui/refine/](../../services/frontend/src/styles/ui/refine/)

- [index.ts](../../services/frontend/src/styles/ui/refine/index.ts) — Carrega a folha de filtros, seus grupos, as etiquetas aplicadas e o posicionamento por tela.
- [sheet.css](../../services/frontend/src/styles/ui/refine/sheet.css) — Desenha a folha `.filters-sheet` com cabeçalho, corpo rolável e rodapé de ações, que se desenrola ao abrir e se recolhe com esmaecimento ao fechar.
- [groups.css](../../services/frontend/src/styles/ui/refine/groups.css) — Organiza os grupos de cada filtro numa coluna que não se alarga com rótulos longos, as opções marcáveis em `.filters-choice` com a escolhida no tom suave de seleção e os campos de **Mais filtros** com rótulo visível.
- [chips.css](../../services/frontend/src/styles/ui/refine/chips.css) — Alinha as etiquetas dos filtros aplicados, com o rótulo e o valor num só texto, e corta o valor com reticências.
- [place.css](../../services/frontend/src/styles/ui/refine/place.css) — Esconde no computador o botão **Filtros**, as etiquetas e os grupos que já têm menu, ancora o painel **Mais filtros** ao botão e, no celular, transforma a folha numa gaveta inferior que sobe sobre um fundo esmaecido.

### [ui/account/](../../services/frontend/src/styles/ui/account/)

- [index.ts](../../services/frontend/src/styles/ui/account/index.ts) — Carrega a linha da conta e seu menu.
- [row.css](../../services/frontend/src/styles/ui/account/row.css) — Desenha a linha da conta no pé do menu lateral com avatar redondo, nome com reticências e engrenagem, a entrada discreta de quem visita, com **Criar conta** à direita, e o trilho só com o avatar e sua dica.
- [menu.css](../../services/frontend/src/styles/ui/account/menu.css) — Ancora o menu da conta acima da linha, desenrolando de baixo para cima, com o cabeçalho de nome e papel numa faixa rebaixada e os grupos de conta, preferências, equipe e sessão separados por fios de ponta a ponta, além da nota discreta do estado da sincronização.

### [ui/settings/](../../services/frontend/src/styles/ui/settings/)

- [index.ts](../../services/frontend/src/styles/ui/settings/index.ts) — Carrega o menu de configurações, a página e as linhas e o rodapé de ações.
- [nav.css](../../services/frontend/src/styles/ui/settings/nav.css) — Organiza no menu lateral a volta, o contexto, a busca com lupa interna e os grupos, e no trilho deixa só os ícones. A busca é compacta: da altura das linhas do menu, com texto pequeno e lupa de 14 px.
- [page.css](../../services/frontend/src/styles/ui/settings/page.css) — Centraliza a coluna de até 52 rem e separa as seções por fios, com as linhas de cada seção numa caixa. O fio entre seções tem o mesmo espaço acima e abaixo, sem recuo extra no fim da seção.
- [foot.css](../../services/frontend/src/styles/ui/settings/foot.css) — Fecha a caixa de configurações com o rodapé de ações: fio superior, `--pad-box`, fundo rebaixado, a nota à esquerda e os botões à direita, empilhados no celular.
- [row.css](../../services/frontend/src/styles/ui/settings/row.css) — Alinha o texto à esquerda e o controle à direita em cada linha, com fios entre elas, título vermelho nas ações perigosas, o formulário empilhado e, no celular, o controle abaixo do texto, exceto nas chaves.

### [ui/scene/](../../services/frontend/src/styles/ui/scene/)

- [index.ts](../../services/frontend/src/styles/ui/scene/index.ts) — Carrega a moldura das cenas 3D na folha compartilhada, antes dos ícones de categorias e disciplinas.
- [frame.css](../../services/frontend/src/styles/ui/scene/frame.css) — Define os tokens do traço técnico, com tinta escura sobre papel quente no tema claro, giz claro sobre carvão no escuro, aguada, destaque por área o tom claro do destaque e a cor `--scene-glyph` do traço de ícone, que parte de `--text-soft` e aceita `currentColor`, reserva a caixa de `--scene-size` na proporção `--scene-ratio`, encolhe com o contêiner sem transbordar, mesmo em trilhas de grade automáticas, e revela o canvas com `--duration-slow` depois do primeiro quadro.

### [ui/emblem/](../../services/frontend/src/styles/ui/emblem/)

- [index.ts](../../services/frontend/src/styles/ui/emblem/index.ts) — Carrega a caixa dos ícones de categorias e disciplinas por último na folha compartilhada.
- [emblem.css](../../services/frontend/src/styles/ui/emblem/emblem.css) — Reserva a caixa quadrada de `--emblem-size`, faz o objeto 3D ou a imagem própria ocupar a caixa sem distorção, desenha o ladrilho compacto do traço de ícone com borda de 1 px, cantos `--radius-m` e fundo `--raised`, com a imagem própria recuada, de cantos arredondados e em tons de cinza com um leve reforço de contraste, e emoldura o ícone acima do rótulo da faixa de título com borda de 1 px, fundo rebaixado e sombra rígida.
