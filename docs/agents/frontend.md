# Mapa do frontend

O Worker entrega a página com os dados da rota. O navegador hidrata essa mesma tela e carrega os módulos necessários à interação. O código abaixo está agrupado pelos diretórios de `services/frontend/src/`.

## Por onde começar

| Para trabalhar em | Percurso de leitura | Referências |
| --- | --- | --- |
| Navegação e carregamento | Acompanhe a requisição do Worker até a escolha de domínio e a hidratação. | [Aplicação e Workers](#application) |
| Aula e progresso | Siga o carregador de aulas, abra o leitor e veja onde ficam as anotações e o estado de conclusão. | [Biblioteca](#features-study)<br>[Leitor](#features-reading)<br>[Caderno](#features-notebook) |
| Correção e revisão | Acompanhe a resposta desde o formulário e a correção até a fila de revisões e o caderno de erros. | [Questões](#features-questions)<br>[Caderno](#features-notebook) |
| Edição de conteúdo | Comece pela sessão do editor e siga o formulário até o tratamento de uma revisão concorrente. | [Editor administrativo](#features-editor) |
| Visual de uma tela | Localize a tela no domínio que a apresenta e consulte os componentes e os estilos compartilhados. | [Interface](#ui)<br>[Estilos](styles.md) |

As folhas de estilo, os scripts de compilação e os testes de unidade têm inventários próprios.

- [Aparência](styles.md)
- [Ferramentas e testes do frontend](frontend-tools.md)

## Diretórios


- [Aplicação e Workers](#application)
- [Editor administrativo](#features-editor)
- [Arquivo de provas](#features-exams)
- [Página inicial](#features-home)
- [Identidade de estudantes](#features-identity)
- [Caderno e perfil local](#features-notebook)
- [Estudo sem rede](#features-offline)
- [Rotas e transporte de prática](#features-practice)
- [Banco e resolução de questões](#features-questions)
- [Leitor de aulas](#features-reading)
- [Busca no acervo](#features-search)
- [Simulados](#features-simulations)
- [Biblioteca e cursos](#features-study)
- [Treinos e desafios](#features-training)
- [Sincronização entre aparelhos](#features-vault)
- [Oficina de redação](#features-writing)
- [Componentes da interface](#ui)

## Entradas

**[src/](../../services/frontend/src/)**

- [index.ts](../../services/frontend/src/index.ts) — Entrega ao runtime da Cloudflare o manipulador de requisições de `application/server`.

**[features/](../../services/frontend/src/features)**

- [index.ts](../../services/frontend/src/features/index.ts) — Expõe as entradas de edição, da página inicial e da busca.

<a id="application"></a>

### Aplicação e Workers

<details>
<summary>Arquivos de <code>application/</code></summary>

**[application/](../../services/frontend/src/application/)**

- [index.ts](../../services/frontend/src/application/index.ts) — Expõe o componente raiz `Atlas` e os contratos de roteamento usados na renderização.

**[application/access/](../../services/frontend/src/application/access/)**

- [index.ts](../../services/frontend/src/application/access/index.ts) — Reúne a autorização da página e a seleção de cookies para o binding da API.
- [assets.ts](../../services/frontend/src/application/access/assets.ts) — Consulta a política antes de servir a interface Swagger ou disponibilizar o Service Worker de leitura pública.
- [headers.ts](../../services/frontend/src/application/access/headers.ts) — Filtra os cookies encaminhados conforme o domínio estudantil ou editorial.
- [session.ts](../../services/frontend/src/application/access/session.ts) — Exige sessão e cargo antes do SSR e responde aos redirecionamentos de acesso com cache privado.

**[application/client/](../../services/frontend/src/application/client/)**

- [app.tsx](../../services/frontend/src/application/client/app.tsx) — Monta a página com cabeçalho e conteúdo principal, passa ao cabeçalho quem está vendo e o menu de configurações da página, ou abre o leitor independente com seu próprio conteúdo principal.
- [arrival.ts](../../services/frontend/src/application/client/arrival.ts) — Guarda com a marca de saída de `~/ui/navigation` os índices das seções de saída e chegada da mesma aba e informa à página nova de qual seção o visitante veio.
- [index.ts](../../services/frontend/src/application/client/index.ts) — Lê o estado inicial e hidrata a busca das listagens ou a tela interativa da rota.
- [motion.ts](../../services/frontend/src/application/client/motion.ts) — Aplica a animação de entrada da página conforme as preferências de movimento do visitante.
- [view.ts](../../services/frontend/src/application/client/view.ts) — Seleciona o módulo de tela por seção e o carrega sob demanda durante a hidratação, e registra as ilhas das listagens servidas só em HTML, cada uma com o nome usado em `data-island` e o carregamento sob demanda do componente.

**[application/documentation/](../../services/frontend/src/application/documentation/)**

- [index.ts](../../services/frontend/src/application/documentation/index.ts) — Expõe a resposta da documentação da API para o Worker do frontend.
- [arrows.ts](../../services/frontend/src/application/documentation/arrows.ts) — Substitui as setas do Swagger pelo desenho pixelado de 16 px do Atlas, girado meia volta quando o grupo está aberto.
- [layout.tsx](../../services/frontend/src/application/documentation/layout.tsx) — Aplica ao Swagger local a barra do Atlas, o caminho, a faixa de título com o link do contrato OpenAPI e o menu lateral com a conta no pé, e ativa a base escura do leitor.
- [page.ts](../../services/frontend/src/application/documentation/page.ts) — Serve a página do Swagger e seus arquivos locais em `/api/docs`, com política de conteúdo própria.
- [viewer.ts](../../services/frontend/src/application/documentation/viewer.ts) — Inicializa o leitor Swagger com o contrato de mesma origem, execução desabilitada e consulta sem credenciais.

**[application/routing/](../../services/frontend/src/application/routing/)**

- [index.ts](../../services/frontend/src/application/routing/index.ts) — Reúne a seleção de rotas, o contrato de dados da página e a geração do título.
- [pages.ts](../../services/frontend/src/application/routing/pages.ts) — Associa cada domínio ao carregador e componente que atendem o caminho solicitado.
- [request.ts](../../services/frontend/src/application/routing/request.ts) — Define o estado inicial da página, com o nome de quem entrou para a linha da conta, e calcula o título do documento para uma rota.
- [settings.ts](../../services/frontend/src/application/routing/settings.ts) — Registra, por prefixo de endereço, os menus de configurações que trocam as seções do menu lateral e lhes repassa os dados da página: em `/conta`, o menu da conta com os grupos da equipe ajustados ao cargo, e em `/admin`, o menu da área editorial.
- [section.ts](../../services/frontend/src/application/routing/section.ts) — Converte o primeiro segmento da URL no nome da seção e define a ordem das folhas de estilo e quais delas cada seção carrega, com a base, a busca e as folhas de identidade e verificação em todas as páginas, para que a janela de acesso abra estilizada em qualquer rota. Também identifica as listagens e os cadernos de prova que entregam os resultados inteiramente em HTML.

**[application/server/](../../services/frontend/src/application/server/)**

- [index.ts](../../services/frontend/src/application/server/index.ts) — Decide entre encaminhar uma chamada à API, servir um ativo, inclusive as folhas de `/styles/`, ou renderizar um documento.
- [head.tsx](../../services/frontend/src/application/server/head.tsx) — Monta o cabeçalho do documento com os metadados, as fontes pré-carregadas, a folha do KaTeX, a permissão de View Transitions, a espera pelo conteúdo e os links dos módulos e das folhas da seção com os nomes versionados pelo build.
- [load.ts](../../services/frontend/src/application/server/load.ts) — Resolve a rota no servidor, consulta seus dados, entrega ao Início o estado da sessão em qualquer instalação, trata os endereços antigos de estratégias de prova e de `/sincronizar`, que leva ao caderno com o aviso da sincronização pela conta, e só fecha a leitura sem rede para quem não entrou numa instalação protegida.
- [render.tsx](../../services/frontend/src/application/server/render.tsx) — Renderiza o documento com o cabeçalho, a página e o estado inicial que o cliente usará na hidratação e define os cabeçalhos de cache da resposta.
- [subrequest.ts](../../services/frontend/src/application/server/subrequest.ts) — Constrói chamadas de leitura da página para a API e restringe o encaminhamento de cookies administrativos.

**[application/worker/](../../services/frontend/src/application/worker/)**

- [index.ts](../../services/frontend/src/application/worker/index.ts) — Expõe o adaptador dos bindings, as respostas de indisponibilidade e os cabeçalhos do documento.
- [response.ts](../../services/frontend/src/application/worker/response.ts) — Monta cabeçalhos de documentos e respostas HTTP de indisponibilidade do Worker.
- [runtime.ts](../../services/frontend/src/application/worker/runtime.ts) — Encaminha chamadas aos bindings de API e ativos e registra falhas antes de produzir a resposta.

</details>

<a id="features-editor"></a>

### Editor administrativo

<details>
<summary>Arquivos de <code>features/editor/</code></summary>

**[features/editor/](../../services/frontend/src/features/editor/)**

- [index.ts](../../services/frontend/src/features/editor/index.ts) — Expõe a tela `Editor` e seu carregador de sessão e conteúdo `loadEditor`.

**[features/editor/account/](../../services/frontend/src/features/editor/account/)**

- [index.ts](../../services/frontend/src/features/editor/account/index.ts) — Expõe o acesso da equipe e a página **Conta editorial**.
- [login.tsx](../../services/frontend/src/features/editor/account/login.tsx) — Apresenta o acesso da equipe no cartão das telas de conta, com usuário, senha e o link **Entrar como estudante**. `StaffPanel` recebe a ação de chegada, que a janela de acesso usa para seguir à área editorial, e `Login`, usado na página `/admin`, recarrega a página depois da entrada.
- [password.tsx](../../services/frontend/src/features/editor/account/password.tsx) — Monta a **Conta editorial**: com a conta de estudante da equipe, leva à página **Segurança**; com a sessão editorial própria, troca a senha, avisando que as outras sessões serão encerradas, e oferece **Sair da administração**.

**[features/editor/controls/](../../services/frontend/src/features/editor/controls/)**

- [index.ts](../../services/frontend/src/features/editor/controls/index.ts) — Reúne os controles de formulário compartilhados pelas telas editoriais.
- [field.tsx](../../services/frontend/src/features/editor/controls/field.tsx) — Associa rótulo, controle, dica e erro em um campo `.field` com identificadores estáveis. O erro aparece logo abaixo do controle, que fica marcado como inválido e descrito pela dica e pela mensagem.
- [select.tsx](../../services/frontend/src/features/editor/controls/select.tsx) — Monta as listas de formato, publicação, categoria e disciplina e o seletor de cargo, preservando valores importados fora das opções.
- [choices.tsx](../../services/frontend/src/features/editor/controls/choices.tsx) — Edita as alternativas numa lista em que cada linha tem a tecla da letra, o campo marcado como **Opcional** e o rádio **Correta**, que marca o gabarito na própria linha e grava a escolha no campo `answer`. Abaixo da lista, oferece **Sem gabarito** e, quando o gabarito importado não corresponde a nenhuma letra, **Manter o gabarito importado**.
- [progress.tsx](../../services/frontend/src/features/editor/controls/progress.tsx) — Anuncia o andamento de um lote com texto e barra de progresso compartilhada.

**[features/editor/detail/](../../services/frontend/src/features/editor/detail/)**

- [index.ts](../../services/frontend/src/features/editor/detail/index.ts) — Expõe o formulário de cadastro e alteração de registros, as seções de campos e a localização dos erros da API.
- [form.tsx](../../services/frontend/src/features/editor/detail/form.tsx) — Monta o formulário de cadastro ou alteração com as seções de campos, a família do registro e a coluna de situação e ações, preenche num registro novo o vínculo recebido no endereço, envia os campos ao recurso correto e abre o registro criado. Leva o foco ao campo recusado, mostra a exclusão recusada junto da ação e, ao adotar a versão remota, conserva a prévia de uma imagem de ícone recém-enviada.
- [fields.tsx](../../services/frontend/src/features/editor/detail/fields.tsx) — Distribui os campos visíveis do recurso em seções rotuladas, como **Identificação**, **Texto da questão**, **Respostas** e **Ícone**, com o seletor de ícone, os campos obrigatórios, o erro de cada campo e as dicas do identificador, que fica somente para leitura na categoria já criada, e da categoria ou disciplina que ainda falta cadastrar.
- [family.tsx](../../services/frontend/src/features/editor/detail/family.tsx) — Consulta as disciplinas de uma categoria ou as etapas de uma disciplina e as lista no registro em **Disciplinas desta categoria** ou **Etapas desta disciplina**, com a contagem de etapas ou aulas de cada uma e o atalho que abre o novo registro com o vínculo preenchido por `?categoria=` ou `?disciplina=`.
- [problems.ts](../../services/frontend/src/features/editor/detail/problems.ts) — Associa as mensagens de recusa da API ao identificador, à categoria, à disciplina ou ao ícone, usa a ação de exclusão como destino das recusas de exclusão e guarda o erro da última tentativa, levando o foco ao campo recusado.

**[features/editor/exports/](../../services/frontend/src/features/editor/exports/)**

- [index.ts](../../services/frontend/src/features/editor/exports/index.ts) — Expõe a exportação do acervo usada pela página **Importação e exportação**.
- [panel.tsx](../../services/frontend/src/features/editor/exports/panel.tsx) — Pede o plano de exportação e abre com transição os volumes numerados na ordem de restauração, cada um com a contagem de registros e o download. O mesmo botão anuncia a consulta em andamento e oculta os volumes.

**[features/editor/fields/](../../services/frontend/src/features/editor/fields/)**

- [index.ts](../../services/frontend/src/features/editor/fields/index.ts) — Reúne o campo editorial, o esquema dos tipos de material e os conversores de valores do formulário.
- [input.tsx](../../services/frontend/src/features/editor/fields/input.tsx) — Escolhe o controle de cada campo, preenche o valor inicial e a dica recebida, marca o erro e oferece sugestões aos vínculos, com uma dica que nomeia o registro vinculado. As etapas sugeridas trazem o nome da disciplina, e as provas, a instituição e o ano.
- [schema.ts](../../services/frontend/src/features/editor/fields/schema.ts) — Declara rótulos, rótulos próprios de cada recurso, campos por recurso e os obrigatórios das categorias, disciplinas e etapas, tipos de entrada, inclusive a descrição em texto simples, e a largura de cada campo na grade.
- [blocks.ts](../../services/frontend/src/features/editor/fields/blocks.ts) — Converte blocos de parágrafo em texto e reúne as alternativas de A a E.
- [values.ts](../../services/frontend/src/features/editor/fields/values.ts) — Compara o formulário com a versão-base e envia apenas os campos, alternativas, publicações e ícones alterados.

**[features/editor/hints/](../../services/frontend/src/features/editor/hints/)**

- [index.ts](../../services/frontend/src/features/editor/hints/index.ts) — Expõe a edição das pistas de uma questão.
- [page.tsx](../../services/frontend/src/features/editor/hints/page.tsx) — Compõe a seção **Pistas da questão** ao lado da coluna com as ações e o enunciado, grava a revisão e busca a versão atual em caso de conflito.
- [steps.tsx](../../services/frontend/src/features/editor/hints/steps.tsx) — Reúne os campos para orientar o estudante na primeira pista e sugerir o próximo passo na segunda e o bloco lateral com **Salvar pistas** e **Voltar às questões**.
- [statement.tsx](../../services/frontend/src/features/editor/hints/statement.tsx) — Mostra o enunciado da questão num bloco da coluna lateral.
- [current.tsx](../../services/frontend/src/features/editor/hints/current.tsx) — Apresenta as pistas da versão atual e permite adotá-la como base.

**[features/editor/icons/](../../services/frontend/src/features/editor/icons/)**

- [index.ts](../../services/frontend/src/features/editor/icons/index.ts) — Expõe o seletor de ícone, o estado inicial, a conversão em campos da API, o resumo em português e o envio da imagem própria.
- [choice.ts](../../services/frontend/src/features/editor/icons/choice.ts) — Lê a escolha gravada, converte o formulário em `iconPreset` e `iconAssetId`, enviando o novo campo e anulando o outro na troca, exige uma imagem enviada antes de salvar a imagem própria e conserva a prévia ao adotar a versão remota.
- [image.ts](../../services/frontend/src/features/editor/icons/image.ts) — Confere a descrição, o formato e o tamanho da imagem antes do envio, a envia por `POST /api/admin/assets` com o arquivo e o texto alternativo e acompanha o envio em andamento e o erro de cada campo.
- [picker.tsx](../../services/frontend/src/features/editor/icons/picker.tsx) — Agrupa num `fieldset` os botões de opção nativos dos 26 objetos 3D parados, da imagem própria e de sem ícone, guarda a escolha e a imagem enviada mesmo depois de uma gravação recusada e mostra o erro do ícone.
- [upload.tsx](../../services/frontend/src/features/editor/icons/upload.tsx) — Pede o texto alternativo e o arquivo da imagem própria, mostra a prévia e indica se ela já é o ícone gravado ou ainda precisa ser salva.

**[features/editor/history/](../../services/frontend/src/features/editor/history/)**

- [index.ts](../../services/frontend/src/features/editor/history/index.ts) — Expõe a **Auditoria**, a contagem usada no título das caixas e a tabela de alterações.
- [list.tsx](../../services/frontend/src/features/editor/history/list.tsx) — Apresenta a **Auditoria** com a busca da barra de filtros, a contagem no título da caixa, a tabela de alterações, o estado vazio e a paginação, e oferece a contagem de registros ou de contas usada pelas outras caixas.
- [table.tsx](../../services/frontend/src/features/editor/history/table.tsx) — Desenha a tabela de alterações com a ação numa etiqueta no tom correspondente, o recurso, o identificador, que nomeia a seção do site nas mudanças de visibilidade, e a data e a hora no fuso de São Paulo.
- [terms.ts](../../services/frontend/src/features/editor/history/terms.ts) — Traduz ações e recursos, inclusive categorias, disciplinas, etapas e seções do site, para exibição e busca em português, define o tom de cada ação, nomeia a seção alterada e formata a data das entradas.

**[features/editor/layout/](../../services/frontend/src/features/editor/layout/)**

- [index.ts](../../services/frontend/src/features/editor/layout/index.ts) — Expõe o componente que decide entre o acesso da equipe e as páginas da área editorial.
- [editor.tsx](../../services/frontend/src/features/editor/layout/editor.tsx) — Escolhe, a partir da sessão, da seção e da operação, entre o acesso da equipe, a **Visão geral**, as ferramentas, a edição das pistas, o formulário de um registro e a listagem da coleção, sempre dentro da moldura editorial.
- [shell.tsx](../../services/frontend/src/features/editor/layout/shell.tsx) — Compõe cada página editorial na moldura de configurações, com o título também na aba do navegador, o caminho dos registros, **Criar registro** no cabeçalho e as abas **Registro** e **Pistas** da questão.
- [heading.tsx](../../services/frontend/src/features/editor/layout/heading.tsx) — Define o título, a descrição, a área e a largura de cada página editorial, a começar pela **Visão geral**, e o caminho dos registros, que termina no título do registro ou em **Pistas**. Também indica quando o cabeçalho oferece **Criar registro** e quando a questão mostra suas abas.

**[features/editor/navigation/](../../services/frontend/src/features/editor/navigation/)**

- [index.ts](../../services/frontend/src/features/editor/navigation/index.ts) — Expõe as seções editoriais, os grupos da equipe, o menu da área editorial e a busca e a paginação das listas.
- [sections.ts](../../services/frontend/src/features/editor/navigation/sections.ts) — Declara o título, o ícone e a descrição de cada coleção, ferramenta e página de acesso, a cor de área das coleções e a ordem das coleções que aceitam cadastro, com categorias, disciplinas e etapas antes das aulas.
- [groups.ts](../../services/frontend/src/features/editor/navigation/groups.ts) — Monta os grupos da equipe, **Administração**, **Coleções** e **Ferramentas**, e reserva **Auditoria** e o grupo **Acesso** aos administradores ou ao cargo ainda desconhecido. Compõe o menu **Área editorial**, ausente sem sessão editorial, com o grupo **Conta**, que leva às páginas de **Minha conta** na sessão de estudante da equipe ou à **Conta editorial** na sessão editorial própria.
- [toolbar.tsx](../../services/frontend/src/features/editor/navigation/toolbar.tsx) — Oferece a busca das listas editoriais pela barra de filtros compartilhada, sem facetas, e a paginação com **Anterior**, **Próxima** e a página atual.

**[features/editor/overview/](../../services/frontend/src/features/editor/overview/)**

- [index.ts](../../services/frontend/src/features/editor/overview/index.ts) — Expõe o menu **Criar registro**, o carregador e a página **Visão geral**.
- [create.tsx](../../services/frontend/src/features/editor/overview/create.tsx) — Abre no cabeçalho da **Visão geral** o menu **Criar registro**, com um link de cadastro para cada coleção do acervo.
- [model.ts](../../services/frontend/src/features/editor/overview/model.ts) — Consulta o total de cada coleção, que fica vazio quando a contagem falha, e, para administradores, as seis alterações mais recentes do histórico.
- [page.tsx](../../services/frontend/src/features/editor/overview/page.tsx) — Apresenta a **Visão geral** com a tabela de registros por coleção, com **Criar** nas coleções do acervo, os atalhos para importar e exportar e, para administradores, as alterações recentes com o link para o histórico completo.

**[features/editor/records/](../../services/frontend/src/features/editor/records/)**

- [index.ts](../../services/frontend/src/features/editor/records/index.ts) — Expõe a listagem, a tabela, as colunas e as ações de cada linha e a preparação dos dados de cada registro.
- [catalog.tsx](../../services/frontend/src/features/editor/records/catalog.tsx) — Põe o cadastro rápido acima da seção da coleção, que reúne a busca da barra de filtros, exceto nas instituições, a contagem no título da caixa, a tabela, o estado vazio conforme a busca e a paginação.
- [table.tsx](../../services/frontend/src/features/editor/records/table.tsx) — Desenha a tabela densa da coleção: o registro na primeira coluna, com miniatura, link e detalhe; as colunas próprias da coleção, com etiquetas de situação, atalhos e travessão nos valores ausentes; e as ações da linha, que terminam no sinal **Editar**, um botão pequeno e discreto com o ícone de edição, oculto aos leitores de tela porque o link da linha já leva ao registro.
- [columns.ts](../../services/frontend/src/features/editor/records/columns.ts) — Declara o título da primeira coluna e as colunas de cada coleção, como ícone, contagens, categoria, disciplina, formato, situação, prova e instituição, com as contagens de disciplinas e etapas que levam à família no registro, e as ações **Nova disciplina** e **Nova etapa**, que abrem o novo registro com o vínculo preenchido.
- [display.ts](../../services/frontend/src/features/editor/records/display.ts) — Prepara o título, o detalhe e a miniatura de cada registro, com o trecho do enunciado nas questões e o identificador nas coleções de estrutura, além do título do registro aberto, da sigla da instituição e da conversão de valores em texto.

**[features/editor/revision/](../../services/frontend/src/features/editor/revision/)**

- [index.ts](../../services/frontend/src/features/editor/revision/index.ts) — Expõe o rascunho, a revisão de conflitos e a coluna de situação e ações do registro.
- [draft.ts](../../services/frontend/src/features/editor/revision/draft.ts) — Mantém a versão-base e os campos locais durante a gravação e a reconciliação de uma edição.
- [review.tsx](../../services/frontend/src/features/editor/revision/review.tsx) — Avisa que o registro mudou durante a edição, mostra a versão remota com os rótulos do recurso e o ícone em palavras, oferece adotá-la como base e apresenta o controle de conferência da transcrição.
- [side.tsx](../../services/frontend/src/features/editor/revision/side.tsx) — Mostra na coluna lateral a situação de publicação ou conferência das aulas, questões e redações e as ações **Salvar registro** ou **Criar registro**, **Voltar à coleção** e **Excluir registro**, com a recusa da exclusão logo abaixo da ação.
- [remove.tsx](../../services/frontend/src/features/editor/revision/remove.tsx) — Confirma a exclusão numa janela modal que começa em **Cancelar**, fecha com a animação de saída, inclusive por Escape, e devolve o foco ao botão. O botão fica descrito pela recusa da exclusão quando ela acontece.

**[features/editor/session/](../../services/frontend/src/features/editor/session/)**

- [index.ts](../../services/frontend/src/features/editor/session/index.ts) — Reúne o carregador editorial, o estado da tela e o cliente de ações autenticadas.
- [model.ts](../../services/frontend/src/features/editor/session/model.ts) — Carrega a sessão administrativa e, conforme a rota, as contagens da **Visão geral**, as contas, as políticas, as seções do site, o histórico, a coleção ou o registro, com as opções de vínculo, a família da categoria ou da disciplina e, num registro novo, o vínculo recebido por `?categoria=` ou `?disciplina=`.
- [state.ts](../../services/frontend/src/features/editor/session/state.ts) — Declara o estado editorial, com contagens, alterações recentes, família e vínculo pré-preenchido, o acesso à gestão de contas e as etiquetas de publicação e conferência.
- [request.ts](../../services/frontend/src/features/editor/session/request.ts) — Lê os dados da API durante a renderização, executa as gravações do editor com o token CSRF e sem redirecionamentos e fornece às telas o estado de envio e o aviso de resultado.
- [route.ts](../../services/frontend/src/features/editor/session/route.ts) — Reconhece as coleções, inclusive `categorias`, `disciplinas` e `etapas`, o identificador no caminho ou no parâmetro histórico `id`, as ferramentas, como `politicas` e `secoes`, os endereços antigos da transferência e da senha e a edição de pistas de questões.

**[features/editor/students/](../../services/frontend/src/features/editor/students/)**

- [index.ts](../../services/frontend/src/features/editor/students/index.ts) — Expõe as contas, as políticas de acesso e suas consultas.
- [model.ts](../../services/frontend/src/features/editor/students/model.ts) — Consulta a página de contas com a busca por e-mail e as políticas de acesso e descreve a situação de cada conta.
- [panel.tsx](../../services/frontend/src/features/editor/students/panel.tsx) — Apresenta **Contas cadastradas** com a contagem, a busca por e-mail, a tabela de e-mail, cargo e situação e a paginação, seguidas do cadastro de conta.
- [settings.tsx](../../services/frontend/src/features/editor/students/settings.tsx) — Apresenta em **Políticas de acesso** a caixa **Acesso à plataforma**, com as chaves de acesso obrigatório, cadastro público e confirmação de e-mail, trava as que o ambiente define, com o aviso correspondente, e grava só as editáveis por **Salvar configurações**, no rodapé da caixa.
- [accounts.tsx](../../services/frontend/src/features/editor/students/accounts.tsx) — Apresenta a caixa **Criar conta**, para estudantes, editores e administradores, com **E-mail**, **Cargo** e **Senha** na grade de campos e o envio no rodapé da caixa, e desenha cada conta como linha da tabela, com **Editar acesso**, que abre uma janela para mudar o cargo ou desativar a conta numa chave.

**[features/editor/transfer/](../../services/frontend/src/features/editor/transfer/)**

- [archive.ts](../../services/frontend/src/features/editor/transfer/archive.ts) — Lê arquivos ZIP com limite de tamanho e prepara volumes de importação em formato tar comprimido.
- [imports.tsx](../../services/frontend/src/features/editor/transfer/imports.tsx) — Apresenta **Importar pacote** com a área de escolha dos arquivos, envia os volumes do lote em ordem, retoma o envio em **Continuar importação** e mostra o progresso e, ao concluir, o recibo.
- [index.ts](../../services/frontend/src/features/editor/transfer/index.ts) — Expõe a importação usada pela página **Importação e exportação**.
- [receipt.tsx](../../services/frontend/src/features/editor/transfer/receipt.tsx) — Soma os registros importados de cada volume e apresenta o recibo com as coleções em português e as categorias provisórias criadas, cada uma com o link para receber um nome.
- [upload.ts](../../services/frontend/src/features/editor/transfer/upload.ts) — Prepara os volumes do lote, com o limite de 24 MiB e a conversão dos ZIPs, envia cada volume e retoma o envio no primeiro volume ainda pendente.

**[features/editor/utilities/](../../services/frontend/src/features/editor/utilities/)**

- [index.ts](../../services/frontend/src/features/editor/utilities/index.ts) — Expõe o cadastro rápido de instituições e o envio de arquivos.
- [panel.tsx](../../services/frontend/src/features/editor/utilities/panel.tsx) — Abre o formulário numa linha expansível acima da coleção, envia o cadastro da instituição ou o arquivo e oferece a edição do registro criado.
- [fields.tsx](../../services/frontend/src/features/editor/utilities/fields.tsx) — Declara os campos do envio de arquivos e do cadastro de instituições com suas dicas.

**[features/editor/visibility/](../../services/frontend/src/features/editor/visibility/)**

- [index.ts](../../services/frontend/src/features/editor/visibility/index.ts) — Expõe as seções do site, sua leitura e a página **Seções do site**.
- [model.ts](../../services/frontend/src/features/editor/visibility/model.ts) — Declara as seis seções do site com o nome e o que cada uma reúne, lê e grava a visibilidade em `/api/admin/sections`, descarta chaves desconhecidas e valores inválidos e separa só as seções alteradas.
- [panel.tsx](../../services/frontend/src/features/editor/visibility/panel.tsx) — Apresenta uma chave por seção em **Seções do site** e fecha a caixa com o rodapé que reúne a nota com quantas seções estão visíveis, **Desfazer alterações**, enquanto houver mudanças pendentes, e **Salvar seções**, que envia só as alterações. Num conflito 409, recarrega o estado atual e avisa que outra pessoa mudou as seções.

</details>

<a id="features-exams"></a>

### Arquivo de provas

<details>
<summary>Arquivos de <code>features/exams/</code></summary>

**[features/exams/](../../services/frontend/src/features/exams/)**

- [index.ts](../../services/frontend/src/features/exams/index.ts) — Expõe o arquivo de provas, a página do caderno e o contrato de uma edição.

**[features/exams/archive/](../../services/frontend/src/features/exams/archive/)**

- [index.ts](../../services/frontend/src/features/exams/archive/index.ts) — Expõe o arquivo de provas.
- [filters.tsx](../../services/frontend/src/features/exams/archive/filters.tsx) — Monta a barra de filtros do arquivo, com a busca, o ano e uma linha de bancas que se combinam como teclas alternáveis, mostram a marca de confirmação sem caixa vazia e conservam a busca e o ano ao limpar a seleção.
- [list.tsx](../../services/frontend/src/features/exams/archive/list.tsx) — Exibe a abertura do arquivo com o acesso aos simulados, a barra de filtros e o painel paginado de cadernos, com barra de título e uma linha clicável por edição.

**[features/exams/booklet/](../../services/frontend/src/features/exams/booklet/)**

- [index.ts](../../services/frontend/src/features/exams/booklet/index.ts) — Expõe a página do caderno e o contrato `Exam`.
- [exam.ts](../../services/frontend/src/features/exams/booklet/exam.ts) — Define `Exam`, o contrato de edição com instituição, fase, ano, links e metadados do caderno.
- [page.tsx](../../services/frontend/src/features/exams/booklet/page.tsx) — Apresenta a edição de prova com os links do caderno e do gabarito originais na abertura e divide a página entre a lista de questões e a coluna lateral.
- [questions.tsx](../../services/frontend/src/features/exams/booklet/questions.tsx) — Lista as questões do caderno em um painel paginado, com o número da questão na margem, o trecho do enunciado como título e o contexto do caderno no link.
- [rail.tsx](../../services/frontend/src/features/exams/booklet/rail.tsx) — Compõe a coluna lateral do caderno com instituição, ano, fase e questões disponíveis e os próximos passos para resolver a primeira questão ou montar um simulado.

</details>

<a id="features-home"></a>

### Página inicial

<details>
<summary>Arquivos de <code>features/home/</code></summary>

**[features/home/](../../services/frontend/src/features/home/)**

- [index.ts](../../services/frontend/src/features/home/index.ts) — Compõe o Início: o painel de estudo para quem já entrou, a apresentação do Atlas e **Continuar estudando** para os demais, os caminhos e as perguntas frequentes.

**[features/home/about/](../../services/frontend/src/features/home/about/)**

- [entries.tsx](../../services/frontend/src/features/home/about/entries.tsx) — Reúne as respostas sobre questões, acesso, caderno e créditos, considerando o estado da conta.
- [index.ts](../../services/frontend/src/features/home/about/index.ts) — Expõe as seções de apresentação do caderno e de perguntas frequentes da página inicial.
- [questions.tsx](../../services/frontend/src/features/home/about/questions.tsx) — Reúne numa só caixa, com o cabeçalho Sobre o Atlas e uma apresentação curta, as perguntas frequentes em painéis expansíveis, cada uma com a resposta e um botão discreto, como **Ver créditos das artes** na resposta sobre a autoria.
- [resume.tsx](../../services/frontend/src/features/home/about/resume.tsx) — Mostra **Continuar estudando** com os três registros mais recentes do caderno que têm destino, lidos no navegador depois da hidratação, com esqueleto durante a leitura e um convite ao caderno para quem ainda não registrou nada. Em modo compacto, só aparece quando existem registros.
- [today.tsx](../../services/frontend/src/features/home/about/today.tsx) — Mostra **Para hoje** com as revisões vencidas e os erros classificados do caderno deste aparelho, contados no navegador; sem nenhum dos dois, não aparece.

**[features/home/landing/](../../services/frontend/src/features/home/landing/)**

- [index.ts](../../services/frontend/src/features/home/landing/index.ts) — Expõe o painel de estudo, os caminhos, o cartão de caminho e a apresentação do Atlas.

- [band.tsx](../../services/frontend/src/features/home/landing/band.tsx) — Monta o cartão de um caminho: o ícone parado da área no ladrilho compacto do `Emblem`, com o traço em 60% da caixa, o título, a linha de apoio e a seta, com o cartão inteiro como link.
- [dash.tsx](../../services/frontend/src/features/home/landing/dash.tsx) — Abre o Início de quem já entrou com **O que você quer estudar hoje?**, o convite para entrar quando o acervo exige conta, **Continuar estudando** e **Para hoje**. A busca fica na barra superior.
- [paths.tsx](../../services/frontend/src/features/home/landing/paths.tsx) — Lista os cartões de Aulas, Questões, Simulados, Redações e Treinos em **Comece por um caminho**.
- [welcome.tsx](../../services/frontend/src/features/home/landing/welcome.tsx) — Apresenta o Atlas com o título “Seu mundo de estudos.”, o marca-texto sob “estudos.”, a descrição, **Explorar aulas** e **Conhecer o Atlas** e a pilha de livros 3D sobre papel pautado, com o cadeado quando o visitante precisa de conta.

</details>

<a id="features-identity"></a>

### Identidade de estudantes

<details>
<summary>Arquivos de <code>features/identity/</code></summary>

**[features/identity/](../../services/frontend/src/features/identity/)**

- [index.ts](../../services/frontend/src/features/identity/index.ts) — Expõe a tela de acesso de estudantes ao roteador de documentos.

**[features/identity/access/](../../services/frontend/src/features/identity/access/)**

- [index.ts](../../services/frontend/src/features/identity/access/index.ts) — Expõe navegação após autenticação e sincronização do estado de acesso entre abas.
- [browser.ts](../../services/frontend/src/features/identity/access/browser.ts) — Inicializa a observação da sessão, liga a janela de acesso para quem não entrou e, no modo privado, esconde a página ao sair e retira o leitor sem rede e seus caches apenas de quem não entrou, para que o estudante com conta continue estudando sem rede.
- [fragment.ts](../../services/frontend/src/features/identity/access/fragment.ts) — Retira o token da URL e só guarda o fragmento em memória quando o fluxo pode usá-lo.
- [tabs.ts](../../services/frontend/src/features/identity/access/tabs.ts) — Comunica a troca de sessão entre abas, invalida páginas restauradas após a troca e abre canais de atualização quando o navegador os permite.

**[features/identity/layout/](../../services/frontend/src/features/identity/layout/)**

- [index.ts](../../services/frontend/src/features/identity/layout/index.ts) — Expõe o componente de identidade para o navegador e o Worker.
- [route.ts](../../services/frontend/src/features/identity/layout/route.ts) — Declara os títulos das telas de conta e das quatro páginas de **Minha conta** e a frase de abertura da entrada, `entryLead`, que a página e a janela de acesso compartilham, e resolve a tela pelo caminho ou pelo parâmetro `conta`, levando à entrada quem abre uma página de configurações sem sessão.
- [navigation.ts](../../services/frontend/src/features/identity/layout/navigation.ts) — Mantém o endereço de confirmação em memória e acompanha a mudança de etapa na aba.
- [status.tsx](../../services/frontend/src/features/identity/layout/status.tsx) — Compõe o cartão das telas públicas de conta, sem ícone, com o retorno ao início ou ao login, o título focável, a descrição e a etapa animada. O contexto `IdentityFrame` troca a moldura: na página, o cartão usa `h1`, atualiza o título da aba e leva o foco ao título quando ele muda; na janela de acesso, usa `h2` como nome da janela e dispensa o retorno ao início.
- [page.tsx](../../services/frontend/src/features/identity/layout/page.tsx) — Escolhe a tela pela rota: as páginas de **Minha conta** com a sessão e, no cartão de conta, o cadastro, a confirmação do e-mail, a entrada e a recuperação, com o endereço de entrada conforme a política de acesso.

**[features/identity/dialog/](../../services/frontend/src/features/identity/dialog/)**

- [index.ts](../../services/frontend/src/features/identity/dialog/index.ts) — Expõe `watchDialog`, que liga a janela de acesso, e `openAccess`, que abre um passo da janela por código.
- [links.ts](../../services/frontend/src/features/identity/dialog/links.ts) — Declara os passos da janela (`entrar`, `cadastro`, `confirmacao`, `recuperar` e `equipe`), lê o passo de `?acesso=` ou dos endereços antigos (`/entrar`, `/cadastro` e `/?conta=`) e aceita em `next` só caminhos relativos da mesma origem. `withStep` grava ou retira do endereço o passo e o destino, e `arrival` escolhe a chegada depois da entrada: o `next`, o painel com login obrigatório ou a mesma página sem o passo.
- [watch.ts](../../services/frontend/src/features/identity/dialog/watch.ts) — Liga a janela para quem não entrou: troca os endereços antigos de entrada, cadastro, confirmação e recuperação pelo início com `?acesso=`, intercepta por delegação os cliques sem tecla modificadora nos links de entrada da mesma origem e no **Acesso da equipe** do menu **Mais** e acompanha **Voltar** e **Avançar** pelo `popstate`. `openAccess` grava o passo e o `next` seguro numa nova entrada do histórico, ou substitui a atual ao trocar de passo, e carrega `host.tsx` só no primeiro uso.
- [host.tsx](../../services/frontend/src/features/identity/dialog/host.tsx) — Monta numa raiz React própria o `<dialog>` de acesso, que abre como modal, consulta a sessão, mostra o passo pedido ou o aviso **Acesso indisponível** e leva o foco ao primeiro campo. Fecha com Escape, **Fechar** ou um clique no fundo, exceto durante um envio ou com o foco num aviso, volta no histórico quando a abertura criou uma entrada, anima a saída e devolve o foco a quem abriu ou ao botão do menu, já fechado, que continha esse controle.
- [steps.tsx](../../services/frontend/src/features/identity/dialog/steps.tsx) — Escolhe o conteúdo da janela pelo passo: a entrada com a frase de abertura, que leva ao destino calculado por `arrival`; o cadastro e a confirmação do e-mail, com o endereço trocado para `confirmacao` depois do cadastro; a recuperação com o retorno ao login; e o acesso da equipe, carregado sob demanda, que leva a `next` ou a `/admin` e vai direto à área editorial quando já existe sessão editorial. Com login obrigatório, o passo `equipe` usa a entrada de estudante, e `Waiting` mostra o esqueleto enquanto a sessão carrega.

**[features/identity/account/](../../services/frontend/src/features/identity/account/)**

- [index.ts](../../services/frontend/src/features/identity/account/index.ts) — Expõe as páginas de **Minha conta**.
- [account.tsx](../../services/frontend/src/features/identity/account/account.tsx) — Monta as páginas de **Minha conta** na moldura de configurações, com o título e a descrição de cada uma, e escolhe entre **Perfil**, **Segurança**, **Aparência** e **Caderno**, relendo a sessão quando os métodos de verificação mudam.
- [profile.tsx](../../services/frontend/src/features/identity/account/profile.tsx) — Apresenta o **Perfil** com o e-mail, que quebra antes da arroba, o nome de usuário, o cargo com o que ele permite e a seção **Sessão**, em que **Sair da conta** encerra a sessão e leva à entrada.
- [username.tsx](../../services/frontend/src/features/identity/account/username.tsx) — Expande a linha do nome de usuário, que mostra o nome atual, para definir, editar ou remover o identificador opcional da conta, com a regra de formato junto ao campo.

**[features/identity/security/](../../services/frontend/src/features/identity/security/)**

- [index.ts](../../services/frontend/src/features/identity/security/index.ts) — Expõe a página **Segurança** de Minha conta.
- [page.tsx](../../services/frontend/src/features/identity/security/page.tsx) — Monta a página **Segurança** com a troca de senha na seção **Acesso**, a verificação em duas etapas e a recuperação de senha.
- [password.tsx](../../services/frontend/src/features/identity/security/password.tsx) — Expande a linha **Senha** para trocar a senha atual pela nova e leva à entrada com o aviso de senha alterada, porque a troca encerra as sessões.
- [recovery.tsx](../../services/frontend/src/features/identity/security/recovery.tsx) — Informa em **Recuperação de senha** se o link por e-mail está disponível e explica como usá-lo, com o prazo de 15 minutos e o código do autenticador pedido às contas com TOTP.

**[features/identity/preferences/](../../services/frontend/src/features/identity/preferences/)**

- [index.ts](../../services/frontend/src/features/identity/preferences/index.ts) — Expõe as páginas **Aparência** e **Caderno** de Minha conta.
- [appearance.tsx](../../services/frontend/src/features/identity/preferences/appearance.tsx) — Apresenta a página **Aparência** com o grupo de rádios **Tema da interface**, em controle segmentado com **Claro**, **Escuro** e **Sistema**, e o botão **Pausar animações**, que troca o rótulo para **Retomar animações**. Os dois controles usam os mesmos ganchos do painel de aparência do cabeçalho.
- [notebook.tsx](../../services/frontend/src/features/identity/preferences/notebook.tsx) — Apresenta a página **Caderno** com **Abrir meu caderno** e a linha perigosa **Apagar meu caderno**, e anuncia a exclusão concluída.
- [erase.tsx](../../services/frontend/src/features/identity/preferences/erase.tsx) — Confirma **Apagar meu caderno** numa janela que começa em **Cancelar**, envia `DELETE /api/notebook`, ignora Escape enquanto a exclusão aguarda, mostra a recusa na própria janela e fecha com a animação de saída.

**[features/identity/settings/](../../services/frontend/src/features/identity/settings/)**

- [index.ts](../../services/frontend/src/features/identity/settings/index.ts) — Expõe a moldura e o cabeçalho das páginas de configurações, a seção e a linha expansível, o grupo **Conta** e o menu da conta.
- [frame.tsx](../../services/frontend/src/features/identity/settings/frame.tsx) — Define a moldura das páginas de configurações, centralizada ou larga, e o cabeçalho com o caminho opcional, o título focável, a descrição, as ações e um conteúdo extra, como abas.
- [rows.tsx](../../services/frontend/src/features/identity/settings/rows.tsx) — Oferece a seção de configurações com título, descrição e conteúdo lateral, em linhas ou em blocos, com o `footer` opcional que fecha a caixa, como o rodapé de ações, e a linha expansível que abre um formulário curto pelo botão com a seta.
- [links.ts](../../services/frontend/src/features/identity/settings/links.ts) — Declara o grupo **Conta** do menu de configurações com **Perfil**, **Segurança**, **Aparência** e **Caderno**, cada um com ícone e palavras-chave para a busca.
- [menu.ts](../../services/frontend/src/features/identity/settings/menu.ts) — Monta o menu **Configurações da conta** com o nome de quem entrou e o grupo **Conta**, seguido dos grupos da equipe só para editores e administradores.

**[features/identity/password/](../../services/frontend/src/features/identity/password/)**

- [index.ts](../../services/frontend/src/features/identity/password/index.ts) — Expõe o campo de senha compartilhado pelas telas de conta.
- [field.tsx](../../services/frontend/src/features/identity/password/field.tsx) — Rotula o campo de senha e permite revelar e ocultar o valor com um botão associado ao campo.
- [requirement.tsx](../../services/frontend/src/features/identity/password/requirement.tsx) — Mostra desde o início os requisitos de uma senha nova, sinaliza o estado durante a digitação e considera o tamanho máximo aceito.

**[features/identity/screen/](../../services/frontend/src/features/identity/screen/)**

- [index.ts](../../services/frontend/src/features/identity/screen/index.ts) — Expõe os formulários de login, cadastro e verificação ao componente de página.
- [inbox.tsx](../../services/frontend/src/features/identity/screen/inbox.tsx) — Apresenta no cartão de conta as instruções para confirmar o e-mail, com o prazo do link, mostra o endereço informado e permite o reenvio depois do cadastro na mesma aba.
- [login.tsx](../../services/frontend/src/features/identity/screen/login.tsx) — Autentica com e-mail e senha, oferece **Lembrar de mim**, **Esqueci minha senha** quando a recuperação está disponível e **Criar conta** quando o cadastro está aberto, anuncia a troca de senha concluída e abre o desafio de segundo fator quando a API exige. Ao concluir, segue para o destino recebido em `target`, como o que a janela de acesso calcula, ou para o destino seguro do endereço.
- [register.tsx](../../services/frontend/src/features/identity/screen/register.tsx) — Apresenta no cartão de conta o cadastro de estudante conforme a política da instalação, leva à confirmação do e-mail quando ela é exigida e mostra os avisos de cadastro fechado e recebido.
- [verify.tsx](../../services/frontend/src/features/identity/screen/verify.tsx) — Retira o token do fragmento da URL e anima o conteúdo ao passar das instruções à verificação e à confirmação do e-mail.

**[features/identity/session/](../../services/frontend/src/features/identity/session/)**

- [index.ts](../../services/frontend/src/features/identity/session/index.ts) — Reúne o cliente HTTP, os tipos de sessão e a identificação dos dados locais de cada aluno.
- [model.ts](../../services/frontend/src/features/identity/session/model.ts) — Valida o estado de autenticação retornado pela API e traduz cargos para a interface.
- [request.ts](../../services/frontend/src/features/identity/session/request.ts) — Consulta e altera os recursos de conta no mesmo domínio com cache desativado.
- [scope.ts](../../services/frontend/src/features/identity/session/scope.ts) — Deriva nomes distintos de armazenamento local a partir do identificador opaco do estudante.
- [navigation.ts](../../services/frontend/src/features/identity/session/navigation.ts) — Reconhece os endereços das telas de conta, inclusive as páginas de **Minha conta**, e monta em `homeEntry` o redirecionamento de quem não tem sessão quando o login é obrigatório: a entrada, o cadastro e os caminhos protegidos vão para a janela no início (`/?acesso=entrar` ou `/?acesso=cadastro`), com `next` nos caminhos de estudo, e a verificação do e-mail continua em `/?conta=verificar`. Mantém filtros de estudo conhecidos no destino pós-login, que leva ao **Perfil** por padrão, e remove destinos externos e dados privados.

**[features/identity/recovery/](../../services/frontend/src/features/identity/recovery/)**

- [index.ts](../../services/frontend/src/features/identity/recovery/index.ts) — Expõe o pedido de link e a redefinição da senha.
- [request.tsx](../../services/frontend/src/features/identity/recovery/request.tsx) — Envia o e-mail informado e apresenta a mesma confirmação para todos os endereços. Sem recuperação disponível, mostra a explicação da recuperação indisponível com **Voltar para o login** apontando para o endereço recebido em `login`.
- [challenge.ts](../../services/frontend/src/features/identity/recovery/challenge.ts) — Consulta o método exigido pelo link, obtém a prova correspondente e renova o desafio de passkey quando o estudante tenta novamente.
- [reset.tsx](../../services/frontend/src/features/identity/recovery/reset.tsx) — Encaminha um token presente ao formulário de redefinição, mostra a espera enquanto lê o fragmento e a falha quando falta o token e, sem recuperação disponível, a explicação com **Voltar para o login** apontando para o endereço recebido em `login`.
- [form.tsx](../../services/frontend/src/features/identity/recovery/form.tsx) — Mostra a senha nova e a prova exigida, confirma a troca e encaminha ao login.

**[features/identity/controls/](../../services/frontend/src/features/identity/controls/)**

- [index.ts](../../services/frontend/src/features/identity/controls/index.ts) — Expõe o formulário de ação, os campos rotulados de e-mail, senha e credenciais, o aviso, a janela modal e o fechamento animado das janelas, usados pelas telas de conta e pela área editorial.
- [action.tsx](../../services/frontend/src/features/identity/controls/action.tsx) — Monta o formulário com a classe do contexto, reúne **Cancelar** e o envio na linha de ações ou no rodapé entregue por `footer`, como o das caixas de configurações, troca o rótulo do botão por **Aguarde…** sem mudar a largura, mostra a recusa ligada aos campos, abaixo do botão ou acima do rodapé, e anuncia o resultado.
- [submission.ts](../../services/frontend/src/features/identity/controls/submission.ts) — Controla o envio do formulário, evita submissões simultâneas e converte falhas em avisos de confirmação.
- [dialog.tsx](../../services/frontend/src/features/identity/controls/dialog.tsx) — Mantém a janela modal de conta aberta até concluir a transição de saída e devolve o foco ao controle de origem. `closeModal` fecha outras janelas nativas depois da animação de saída, como a janela de acesso, a exclusão de registro e **Apagar meu caderno**.
- [field.tsx](../../services/frontend/src/features/identity/controls/field.tsx) — Associa rótulo, campo e dica pelo identificador nos formulários de conta e oferece os campos de e-mail e de credenciais.

**[features/identity/factors/](../../services/frontend/src/features/identity/factors/)**

- [index.ts](../../services/frontend/src/features/identity/factors/index.ts) — Expõe a gestão dos métodos de verificação da conta.
- [account.tsx](../../services/frontend/src/features/identity/factors/account.tsx) — Reúne na seção **Verificação em duas etapas** a situação **Ativada** ou **Desativada**, o aviso de conta sem segundo método, os métodos cadastrados, o carregamento e a falha com **Tentar novamente**, e abre a janela para configurar ou remover um método, levando o foco ao título ao concluir.
- [passkeys.tsx](../../services/frontend/src/features/identity/factors/passkeys.tsx) — Apresenta a linha **Passkeys** com **Cadastrar passkey** e a lista das passkeys cadastradas, cada uma com o nome, a data e a remoção.
- [registry.tsx](../../services/frontend/src/features/identity/factors/registry.tsx) — Carrega o inventário autenticado de métodos, descartando respostas antigas, e apresenta a linha do aplicativo autenticador, com a configuração ou a remoção, as passkeys e o estado de carregamento.

**[features/identity/setup/](../../services/frontend/src/features/identity/setup/)**

- [index.ts](../../services/frontend/src/features/identity/setup/index.ts) — Expõe a janela de configuração e remoção de um método de verificação e o tipo da escolha feita em Minha conta.
- [dialog.tsx](../../services/frontend/src/features/identity/setup/dialog.tsx) — Coordena na janela modal a confirmação de posse ou a remoção do método escolhido e fecha a janela após a transição de saída.
- [flow.ts](../../services/frontend/src/features/identity/setup/flow.ts) — Inicia o cadastro da passkey ou do autenticador com a senha atual e conclui a ativação ou a remoção na API da conta.
- [steps.tsx](../../services/frontend/src/features/identity/setup/steps.tsx) — Apresenta a senha, a confirmação de passkey, o vínculo do autenticador ou o alerta de remoção conforme a etapa.

**[features/identity/totp/](../../services/frontend/src/features/identity/totp/)**

- [index.ts](../../services/frontend/src/features/identity/totp/index.ts) — Expõe a preparação do autenticador e o campo de código numérico.
- [provision.tsx](../../services/frontend/src/features/identity/totp/provision.tsx) — Valida o endereço otpauth, gera o QR no navegador e oferece a chave de configuração manual.

**[features/identity/verification/](../../services/frontend/src/features/identity/verification/)**

- [index.ts](../../services/frontend/src/features/identity/verification/index.ts) — Expõe a segunda etapa de login, as opções de método e a prova e os estados da recuperação de senha.
- [challenge.tsx](../../services/frontend/src/features/identity/verification/challenge.tsx) — Oferece as passkeys e o aplicativo autenticador disponíveis para confirmar o acesso atual.
- [methods.tsx](../../services/frontend/src/features/identity/verification/methods.tsx) — Exibe o método disponível ou um grupo acessível de opções de segundo fator.
- [recovery.tsx](../../services/frontend/src/features/identity/verification/recovery.tsx) — Apresenta a nova senha e a prova exigida na redefinição, a verificação do link em andamento e a falha que pede outra tentativa ou outro link.
- [status.tsx](../../services/frontend/src/features/identity/verification/status.tsx) — Apresenta os avisos de confirmação, alerta e falha da recuperação com título e tom. `RecoveryUnavailable` explica, sem tom de alerta, que a instalação não envia e-mails de recuperação, lista os próximos passos em **Como voltar a entrar** e oferece **Voltar para o login** como ação principal.

**[features/identity/webauthn/](../../services/frontend/src/features/identity/webauthn/)**

- [index.ts](../../services/frontend/src/features/identity/webauthn/index.ts) — Expõe criação, prova de posse, autenticação e assinatura de um desafio de recuperação com passkey.
- [credential.ts](../../services/frontend/src/features/identity/webauthn/credential.ts) — Executa as cerimônias WebAuthn com o autenticador do aparelho e entrega as respostas à API da mesma origem.

</details>

<a id="features-notebook"></a>

### Caderno e perfil local

<details>
<summary>Arquivos de <code>features/notebook/</code></summary>

**[features/notebook/](../../services/frontend/src/features/notebook/)**

- [index.ts](../../services/frontend/src/features/notebook/index.ts) — Carrega o estilo do caderno e expõe suas rotas, carregador e tela.

**[features/notebook/calendar/](../../services/frontend/src/features/notebook/calendar/)**

- [index.ts](../../services/frontend/src/features/notebook/calendar/index.ts) — Expõe a tela de revisão espaçada pelo componente `Calendar`.
- [page.tsx](../../services/frontend/src/features/notebook/calendar/page.tsx) — Lê os planos de revisão do caderno, separa as etapas que vencem hoje e monta a sessão e o calendário na coluna principal.
- [plans.tsx](../../services/frontend/src/features/notebook/calendar/plans.tsx) — Monta o painel do calendário com um grupo numerado por habilidade, as etapas em linhas e a fila manual como última linha, ou explica como agendar a primeira retomada.
- [session.tsx](../../services/frontend/src/features/notebook/calendar/session.tsx) — Consulta as revisões de hoje no painel da sessão e lista em linhas até três questões que já venceram.
- [stage.tsx](../../services/frontend/src/features/notebook/calendar/stage.tsx) — Apresenta uma etapa em linha com marcador de situação, data e etiqueta, e torna a linha inteira o acesso à questão disponível.

**[features/notebook/collection/](../../services/frontend/src/features/notebook/collection/)**

- [browser.tsx](../../services/frontend/src/features/notebook/collection/browser.tsx) — Ordena os registros, aplica coleção e pesquisa e conduz a remoção com confirmação e saída animada da linha.
- [filters.tsx](../../services/frontend/src/features/notebook/collection/filters.tsx) — Renderiza a faixa de ferramentas com coleção e pesquisa, a contagem com a ação de limpar filtros e a mensagem sem resultados.
- [index.ts](../../services/frontend/src/features/notebook/collection/index.ts) — Expõe a tela `Collection` para navegar pelos registros locais.
- [model.ts](../../services/frontend/src/features/notebook/collection/model.ts) — Classifica os registros por coleção, define rótulos, áreas e ícones e prepara o texto pesquisável de cada linha.
- [row.tsx](../../services/frontend/src/features/notebook/collection/row.tsx) — Apresenta um registro em linha com ícone do tipo, coleção, data, estados e texto. A linha inteira abre o conteúdo e a remoção fica acima do link.

**[features/notebook/database/](../../services/frontend/src/features/notebook/database/)**

- [index.ts](../../services/frontend/src/features/notebook/database/index.ts) — Expõe abertura, leitura e transações de IndexedDB junto aos tipos persistidos.
- [io.ts](../../services/frontend/src/features/notebook/database/io.ts) — Encapsula a abertura de bancos, os pedidos de leitura e a conclusão de transações.
- [schema.ts](../../services/frontend/src/features/notebook/database/schema.ts) — Define a estrutura de armazenamento do caderno e abre a base IndexedDB do aparelho.
- [types.ts](../../services/frontend/src/features/notebook/database/types.ts) — Descreve registros, perfis, aparelhos e o estado de sincronização armazenados localmente.

**[features/notebook/layout/](../../services/frontend/src/features/notebook/layout/)**

- [box.tsx](../../services/frontend/src/features/notebook/layout/box.tsx) — Monta o painel do caderno com a barra de título, o título focável e a área de ações ou metadados.
- [frame.tsx](../../services/frontend/src/features/notebook/layout/frame.tsx) — Divide a página do caderno entre a coluna principal e a coluna lateral, que termina com as ferramentas.
- [index.ts](../../services/frontend/src/features/notebook/layout/index.ts) — Expõe o painel, a moldura com coluna lateral e as aberturas das rotas do caderno.
- [pages.ts](../../services/frontend/src/features/notebook/layout/pages.ts) — Define o título, o rótulo, a descrição e a ilustração da abertura de cada rota do caderno.
- [tools.tsx](../../services/frontend/src/features/notebook/layout/tools.tsx) — Lista na coluna lateral as páginas do caderno e marca a página aberta em vídeo invertido.

**[features/notebook/local/](../../services/frontend/src/features/notebook/local/)**

- [answers.ts](../../services/frontend/src/features/notebook/local/answers.ts) — Grava tentativas, motivos de erro e decisões de revisão no caderno do perfil ativo.
- [index.ts](../../services/frontend/src/features/notebook/local/index.ts) — Expõe registros, respostas, planos, notas e a identificação do perfil ativo para os fluxos de estudo.
- [notes.ts](../../services/frontend/src/features/notebook/local/notes.ts) — Consulta e grava anotações, conclusão de aulas e rascunhos de redação.
- [plans.ts](../../services/frontend/src/features/notebook/local/plans.ts) — Consulta habilidades de uma questão, agenda as etapas na fila de revisão e procura outra questão do mesmo assunto.

**[features/notebook/overview/](../../services/frontend/src/features/notebook/overview/)**

- [compose.tsx](../../services/frontend/src/features/notebook/overview/compose.tsx) — Permite escrever e salvar uma anotação com título na faixa que se abre abaixo da barra de título dos registros.
- [empty.tsx](../../services/frontend/src/features/notebook/overview/empty.tsx) — Apresenta o caderno vazio com ilustração e acesso às aulas e às questões.
- [index.ts](../../services/frontend/src/features/notebook/overview/index.ts) — Expõe a visão geral `Book` do caderno.
- [page.tsx](../../services/frontend/src/features/notebook/overview/page.tsx) — Carrega o resumo local e monta o painel dos registros com a nova anotação na barra de título, o esqueleto de carregamento e a coleção.

**[features/notebook/profile/](../../services/frontend/src/features/notebook/profile/)**

- [events.ts](../../services/frontend/src/features/notebook/profile/events.ts) — Obtém o dono ativo do caderno e notifica as telas quando ele muda.
- [index.ts](../../services/frontend/src/features/notebook/profile/index.ts) — Expõe o vínculo legado, a inicialização de perfis e a troca do dono ativo.
- [legacy.ts](../../services/frontend/src/features/notebook/profile/legacy.ts) — Migra vínculos e registros de instalações anteriores para o esquema por perfil.
- [state.ts](../../services/frontend/src/features/notebook/profile/state.ts) — Inicializa o perfil local e recupera a associação entre o aparelho e o dono do caderno.
- [switch.ts](../../services/frontend/src/features/notebook/profile/switch.ts) — Troca o dono ativo do caderno e propaga essa mudança às telas dependentes.

**[features/notebook/records/](../../services/frontend/src/features/notebook/records/)**

- [index.ts](../../services/frontend/src/features/notebook/records/index.ts) — Expõe as operações de consulta e gravação dos registros locais.
- [read.ts](../../services/frontend/src/features/notebook/records/read.ts) — Consulta o perfil e os registros na mesma transação. Usa o índice de coleção nas leituras de progresso e de tentativas.
- [write.ts](../../services/frontend/src/features/notebook/records/write.ts) — Atualiza um registro do perfil, calcula sua versão e propaga a alteração para as telas do caderno.

**[features/notebook/review/](../../services/frontend/src/features/notebook/review/)**

- [errors.tsx](../../services/frontend/src/features/notebook/review/errors.tsx) — Monta o painel das questões classificadas com os totais por causa na coluna lateral e devolve o foco ao título do painel quando uma classificação sai da lista.
- [index.ts](../../services/frontend/src/features/notebook/review/index.ts) — Expõe a tela do caderno de erros.
- [mistake.tsx](../../services/frontend/src/features/notebook/review/mistake.tsx) — Apresenta uma questão classificada em linha e abre a edição da classificação logo abaixo das ações.
- [practice.tsx](../../services/frontend/src/features/notebook/review/practice.tsx) — Procura outra questão do assunto, leva o foco à questão encontrada e agenda a revisão espaçada.
- [reasons.tsx](../../services/frontend/src/features/notebook/review/reasons.tsx) — Conta as causas registradas no painel lateral e oferece a edição ou a remoção da classificação.

**[features/notebook/screens/](../../services/frontend/src/features/notebook/screens/)**

- [connection.tsx](../../services/frontend/src/features/notebook/screens/connection.tsx) — Explica o acesso offline em uma instalação protegida e oferece as rotas do caderno e da biblioteca.
- [index.ts](../../services/frontend/src/features/notebook/screens/index.ts) — Expõe a correspondência de rotas, o carregador e o componente de página do caderno.
- [page.tsx](../../services/frontend/src/features/notebook/screens/page.tsx) — Resolve a tela solicitada e monta o caminho, a faixa de título e o conteúdo de cada página do caderno.
- [trail.tsx](../../services/frontend/src/features/notebook/screens/trail.tsx) — Mostra o caminho da página até o caderno e a seção atual.

**[features/notebook/shared/](../../services/frontend/src/features/notebook/shared/)**

- [actions.tsx](../../services/frontend/src/features/notebook/shared/actions.tsx) — Fornece o carregamento e a execução de tarefas, os avisos, as linhas de espera dos painéis e os destinos de registros.
- [confirm.tsx](../../services/frontend/src/features/notebook/shared/confirm.tsx) — Exibe a confirmação de uma ação destrutiva e informa ao componente se ela foi confirmada ou cancelada.
- [index.ts](../../services/frontend/src/features/notebook/shared/index.ts) — Expõe os auxiliares assíncronos, avisos, confirmações, transições e causas usados nas telas do caderno.
- [motion.tsx](../../services/frontend/src/features/notebook/shared/motion.tsx) — Abre e recolhe painéis com transição, conduz o ciclo do diálogo modal e aguarda o fim das animações.
- [reasons.ts](../../services/frontend/src/features/notebook/shared/reasons.ts) — Define as quatro causas exibidas na correção e normaliza classificações antigas para a contagem no caderno.

**[features/notebook/worker/](../../services/frontend/src/features/notebook/worker/)**

- [index.ts](../../services/frontend/src/features/notebook/worker/index.ts) — Implementa o ciclo do service worker e atende recursos de leitura sem rede conforme a política de cache.
- [policy.ts](../../services/frontend/src/features/notebook/worker/policy.ts) — Define a rota do leitor, os recursos do cache e reconhece as folhas, os módulos e a entrada com hash de qualquer versão publicada.
- [refresh.ts](../../services/frontend/src/features/notebook/worker/refresh.ts) — Serve os recursos com hash a partir do cache e, ao ativar uma nova versão, atualiza os leitores guardados e remove os arquivos antigos quando todos foram renovados.

</details>

<a id="features-offline"></a>

### Estudo sem rede

<details>
<summary>Arquivos de <code>features/offline/</code></summary>

**[features/offline/](../../services/frontend/src/features/offline/)**

- [index.ts](../../services/frontend/src/features/offline/index.ts) — Expõe o preparo da leitura sem rede e as operações sobre os pacotes salvos.

**[features/offline/download/](../../services/frontend/src/features/offline/download/)**

- [cache.ts](../../services/frontend/src/features/offline/download/cache.ts) — Consulta a disponibilidade dos recursos do leitor e atualiza o estado exibido na biblioteca.
- [catalog.ts](../../services/frontend/src/features/offline/download/catalog.ts) — Consulta os materiais disponíveis para download e valida as opções resultantes.
- [index.ts](../../services/frontend/src/features/offline/download/index.ts) — Expõe o catálogo de conjuntos, a preparação do leitor offline e o endereço a abrir após o download.
- [prepare.ts](../../services/frontend/src/features/offline/download/prepare.ts) — Prepara o service worker e os recursos necessários antes de abrir o leitor sem rede.
- [restriction.ts](../../services/frontend/src/features/offline/download/restriction.ts) — Consulta o desafio surpresa e o período de pausa da disciplina antes de autorizar o estudo sem rede.

**[features/offline/library/](../../services/frontend/src/features/offline/library/)**

- [index.ts](../../services/frontend/src/features/offline/library/index.ts) — Expõe a página da biblioteca sem rede e reexporta a consulta ao catálogo.
- [page.tsx](../../services/frontend/src/features/offline/library/page.tsx) — Compõe a biblioteca do aparelho na coluna principal e o painel de download com os estados do catálogo na coluna lateral.
- [picker.tsx](../../services/frontend/src/features/offline/library/picker.tsx) — Conduz a escolha da aula, a conferência do tamanho e a confirmação do download em três etapas listadas no topo do painel.
- [saved.tsx](../../services/frontend/src/features/offline/library/saved.tsx) — Mostra os conjuntos salvos em linhas com tamanho e data. A linha inteira abre a leitura e a remoção fica acima do link.
- [state.ts](../../services/frontend/src/features/offline/library/state.ts) — Mantém os downloads, calcula o tamanho do conjunto e acompanha a preparação ou exclusão de um pacote.

**[features/offline/questions/](../../services/frontend/src/features/offline/questions/)**

- [choices.tsx](../../services/frontend/src/features/offline/questions/choices.tsx) — Registra a resposta de uma questão salva e marca a alternativa escolhida e o gabarito.
- [index.ts](../../services/frontend/src/features/offline/questions/index.ts) — Expõe o exercício interativo disponível dentro de um pacote offline.
- [page.tsx](../../services/frontend/src/features/offline/questions/page.tsx) — Apresenta a questão salva num painel com barra de título, material de apoio, enunciado, resposta e resolução.
- [pieces.ts](../../services/frontend/src/features/offline/questions/pieces.ts) — Extrai passagens e destaques do material da questão para a leitura offline.
- [support.tsx](../../services/frontend/src/features/offline/questions/support.tsx) — Apresenta os materiais de apoio associados à questão armazenada.

**[features/offline/reader/](../../services/frontend/src/features/offline/reader/)**

- [chapters.tsx](../../services/frontend/src/features/offline/reader/chapters.tsx) — Renderiza teoria, exemplos, exercícios e fontes do pacote local em painéis expansíveis cujo cabeçalho funciona como barra de título.
- [figures.tsx](../../services/frontend/src/features/offline/reader/figures.tsx) — Exibe figuras e galerias de materiais salvos, recuperando os arquivos disponíveis no aparelho.
- [index.ts](../../services/frontend/src/features/offline/reader/index.ts) — Expõe o componente `Reader` que pode abrir independentemente da navegação principal.
- [packet.ts](../../services/frontend/src/features/offline/reader/packet.ts) — Carrega o pacote pelo identificador e prepara endereços locais para as imagens.
- [page.tsx](../../services/frontend/src/features/offline/reader/page.tsx) — Seleciona o pacote da URL e apresenta a barra do leitor, a faixa de título da aula, os capítulos, as questões ou o estado de indisponibilidade.

**[features/offline/storage/](../../services/frontend/src/features/offline/storage/)**

- [commit.ts](../../services/frontend/src/features/offline/storage/commit.ts) — Grava registros e mídia de um pacote em uma transação de manutenção da biblioteca.
- [index.ts](../../services/frontend/src/features/offline/storage/index.ts) — Expõe as operações da biblioteca local e os contratos de pacotes, itens e mídia.
- [legacy.ts](../../services/frontend/src/features/offline/storage/legacy.ts) — Importa pacotes completos do esquema anterior e remove as cópias legadas quando cabível.
- [library.ts](../../services/frontend/src/features/offline/storage/library.ts) — Inicializa a biblioteca do aparelho e coordena salvar, abrir, listar e excluir pacotes.
- [types.ts](../../services/frontend/src/features/offline/storage/types.ts) — Descreve os dados de um pacote e os recursos de mídia necessários para a leitura local.

</details>

<a id="features-practice"></a>

### Rotas e transporte de prática

<details>
<summary>Arquivos de <code>features/practice/</code></summary>

**[features/practice/](../../services/frontend/src/features/practice/)**

- [index.ts](../../services/frontend/src/features/practice/index.ts) — Expõe a detecção de rotas, o carregamento e a tela de prática e inclui seus estilos.

**[features/practice/layout/](../../services/frontend/src/features/practice/layout/)**

- [index.ts](../../services/frontend/src/features/practice/layout/index.ts) — Expõe as peças de composição comuns às telas de questões, provas, simulados e redação.
- [rail.tsx](../../services/frontend/src/features/practice/layout/rail.tsx) — Oferece a coluna lateral das páginas de detalhe, os blocos com título, que podem formar uma região nomeada, a lista de dados em pares e as linhas de atalho, internas ou externas.
- [row.tsx](../../services/frontend/src/features/practice/layout/row.tsx) — Desenha a linha clicável das coleções, com título, linha de dados, marcador numérico opcional e ação, e calcula o intervalo exibido de uma página.

**[features/practice/routing/](../../services/frontend/src/features/practice/routing/)**

- [index.ts](../../services/frontend/src/features/practice/routing/index.ts) — Expõe a identificação das rotas de prática, os parâmetros públicos e o carregador de dados.
- [load.ts](../../services/frontend/src/features/practice/routing/load.ts) — Consulta os recursos do backend para provas, questões, redações e simulados conforme a URL.
- [query.ts](../../services/frontend/src/features/practice/routing/query.ts) — Traduz os parâmetros públicos da URL para o contrato da API e identifica caminhos de prática.

**[features/practice/screen/](../../services/frontend/src/features/practice/screen/)**

- [index.ts](../../services/frontend/src/features/practice/screen/index.ts) — Expõe o componente que apresenta a rota de prática já carregada.
- [page.tsx](../../services/frontend/src/features/practice/screen/page.tsx) — Identifica a área da seção pelo caminho e a oferece às molduras de prática antes de apresentar a tela.
- [view.tsx](../../services/frontend/src/features/practice/screen/view.tsx) — Escolhe banco, questão, caderno, simulado ou tela de redação usando o caminho e os dados recebidos.

**[features/practice/transport/](../../services/frontend/src/features/practice/transport/)**

- [catalog.ts](../../services/frontend/src/features/practice/transport/catalog.ts) — Define os contratos compartilhados de filtros, paginação e catálogo de instituições e disciplinas.
- [client.ts](../../services/frontend/src/features/practice/transport/client.ts) — Oferece a `PracticeApi` para consultar recursos de prática pelo transporte recebido do chamador.
- [index.ts](../../services/frontend/src/features/practice/transport/index.ts) — Expõe o cliente de prática e os tipos comuns das respostas do catálogo.

</details>

<a id="features-questions"></a>

### Banco e resolução de questões

<details>
<summary>Arquivos de <code>features/questions/</code></summary>

**[features/questions/](../../services/frontend/src/features/questions/)**

- [index.ts](../../services/frontend/src/features/questions/index.ts) — Expõe a página da questão e os componentes e funções necessários para responder e corrigir.

**[features/questions/answer/](../../services/frontend/src/features/questions/answer/)**

- [choices.tsx](../../services/frontend/src/features/questions/answer/choices.tsx) — Renderiza alternativas de escolha e proposições selecionáveis das questões de somatória.
- [form.tsx](../../services/frontend/src/features/questions/answer/form.tsx) — Compõe os controles de resposta para o tipo da questão, aciona o registro da tentativa e oferece **Revisar depois**, que mostra sempre o ícone, fica verde quando marcado e só carimba o ícone depois de um clique.
- [grading.ts](../../services/frontend/src/features/questions/answer/grading.ts) — Calcula somatórias, interpreta o gabarito e classifica respostas objetivas, discursivas ou anuladas.
- [index.ts](../../services/frontend/src/features/questions/answer/index.ts) — Expõe seletores de respostas, formulário, regras de correção e registro do motivo do erro.
- [reason.tsx](../../services/frontend/src/features/questions/answer/reason.tsx) — Oferece os motivos de erro e grava a classificação da tentativa no caderno local.

**[features/questions/bank/](../../services/frontend/src/features/questions/bank/)**

- [facets.ts](../../services/frontend/src/features/questions/bank/facets.ts) — Declara os filtros do banco, as opções de ordenação e de resolução e converte as facetas da API em opções de seleção.
- [filters.tsx](../../services/frontend/src/features/questions/bank/filters.tsx) — Constrói a barra de filtros do banco, com a busca, os seletores principais e as ações na primeira linha e o grupo expansível Mais filtros, que nomeia os filtros que reúne, na segunda.
- [index.ts](../../services/frontend/src/features/questions/bank/index.ts) — Expõe o componente `Bank`, entrada da lista de questões.
- [list.tsx](../../services/frontend/src/features/questions/bank/list.tsx) — Exibe a barra de filtros e o painel paginado de questões, com barra de título, intervalo exibido, uma linha clicável por questão e o aviso de busca sem resultados dentro do painel.
        - [selection.ts](../../services/frontend/src/features/questions/bank/selection.ts) — Separa os tipos de questão da redação e conserva os filtros compatíveis no link para a oficina.

**[features/questions/document/](../../services/frontend/src/features/questions/document/)**

- [body.tsx](../../services/frontend/src/features/questions/document/body.tsx) — Agrupa passagens, citações e fontes do material de apoio preservando a sequência de leitura.
- [context.tsx](../../services/frontend/src/features/questions/document/context.tsx) — Separa o apoio em documentos pelos cabeçalhos e permite expandir e recolher cada texto com o painel compartilhado.
- [index.ts](../../services/frontend/src/features/questions/document/index.ts) — Expõe a apresentação expansível dos documentos de apoio de uma questão.
- [sources.tsx](../../services/frontend/src/features/questions/document/sources.tsx) — Exibe as atribuições de cada passagem e liga o texto à fonte publicada quando disponível.

**[features/questions/reader/](../../services/frontend/src/features/questions/reader/)**

- [index.ts](../../services/frontend/src/features/questions/reader/index.ts) — Expõe a tela de resolução e os contratos de questão e alternativa.
- [page.tsx](../../services/frontend/src/features/questions/reader/page.tsx) — Mostra na abertura a disciplina, o tipo e a dificuldade e divide a questão entre a coluna principal, com apoio, enunciado, resposta, pistas e resolução na medida de leitura, e a coluna lateral.
- [question.ts](../../services/frontend/src/features/questions/reader/question.ts) — Define o formato consumido pelo leitor para enunciado, alternativas, comentários e dados da prova.
- [notes.tsx](../../services/frontend/src/features/questions/reader/notes.tsx) — Carrega e salva a anotação da questão no caderno, em um bloco da coluna lateral, e avisa quando ela não pode ser aberta ou gravada.
- [resources.tsx](../../services/frontend/src/features/questions/reader/resources.tsx) — Compõe a coluna lateral fixa com a região **Caderno da prova**, que reúne prova, caderno, fase e os acessos ao caderno e ao PDF, as anotações e o próximo passo entre questões.

**[features/questions/record/](../../services/frontend/src/features/questions/record/)**

- [attempt.ts](../../services/frontend/src/features/questions/record/attempt.ts) — Mantém o estado da tentativa, restaura o registro salvo, executa a correção e grava o resultado e a marcação de revisão no caderno.
- [feedback.tsx](../../services/frontend/src/features/questions/record/feedback.tsx) — Apresenta o resultado da correção e as ações disponíveis após responder.
- [history.ts](../../services/frontend/src/features/questions/record/history.ts) — Lê a tentativa já registrada no caderno, informa quando ele está indisponível e converte a resposta salva em proposições e autoavaliação.
- [index.ts](../../services/frontend/src/features/questions/record/index.ts) — Expõe o estado da tentativa, o retorno da correção e o formulário de autoavaliação.
- [written.tsx](../../services/frontend/src/features/questions/record/written.tsx) — Coleta a resposta discursiva e a avaliação do próprio estudante.

**[features/questions/solution/](../../services/frontend/src/features/questions/solution/)**

- [explanation.tsx](../../services/frontend/src/features/questions/solution/explanation.tsx) — Apresenta a resolução comentada e sua atribuição dentro da área de correção.
- [guidance.tsx](../../services/frontend/src/features/questions/solution/guidance.tsx) — Organiza pistas e resolução para o estudante consultar durante ou depois da tentativa, com a resolução em um painel cuja barra de título abre e recolhe o conteúdo.
- [hints.tsx](../../services/frontend/src/features/questions/solution/hints.tsx) — Revela uma pista por vez em um painel numerado, informa quantas já apareceram na barra de título, mantém a ação como última linha e leva o foco à última pista ao concluir.
- [index.ts](../../services/frontend/src/features/questions/solution/index.ts) — Expõe a seção de orientação que reúne pistas e resolução.

</details>

<a id="features-reading"></a>

### Leitor de aulas

<details>
<summary>Arquivos de <code>features/reading/</code></summary>

**[features/reading/](../../services/frontend/src/features/reading/)**

- [index.ts](../../services/frontend/src/features/reading/index.ts) — Expõe `Reader`, a entrada do leitor de aula para o domínio de estudo.

**[features/reading/actions/](../../services/frontend/src/features/reading/actions/)**

- [application.tsx](../../services/frontend/src/features/reading/actions/application.tsx) — Apresenta num painel a questão de prova vinculada ao fim dos exercícios, com a origem e a linha que leva à resolução.
- [exercises.tsx](../../services/frontend/src/features/reading/actions/exercises.tsx) — Apresenta a verificação e as atividades de prática da aula em janelas com enunciado, resposta e raciocínio.
- [index.ts](../../services/frontend/src/features/reading/actions/index.ts) — Expõe os exercícios do leitor e o acompanhamento do progresso.
- [progress.ts](../../services/frontend/src/features/reading/actions/progress.ts) — Carrega o progresso da aula no aparelho e coordena as atualizações de conclusão.
- [prompts.ts](../../services/frontend/src/features/reading/actions/prompts.ts) — Organiza enunciados e resoluções das atividades de cada aula e preserva a relação entre as perguntas e seus exemplos.

**[features/reading/completion/](../../services/frontend/src/features/reading/completion/)**

- [button.tsx](../../services/frontend/src/features/reading/completion/button.tsx) — Confere a gravação local e anima a mudança de largura, cor e rótulo do botão de conclusão da aula ou estratégia.
- [closing.tsx](../../services/frontend/src/features/reading/completion/closing.tsx) — Reúne no fim da aula as fontes, as anotações e a faixa `#concluir` com a conclusão e os atalhos para a aula anterior e a próxima.
- [index.ts](../../services/frontend/src/features/reading/completion/index.ts) — Expõe o botão de conclusão, o encerramento da aula, o painel de progresso e a âncora das fontes usada pelo sumário.
- [sources.tsx](../../services/frontend/src/features/reading/completion/sources.tsx) — Organiza as citações e apresenta a bibliografia publicada com a aula no painel de fontes.
- [status.tsx](../../services/frontend/src/features/reading/completion/status.tsx) — Mostra na coluna lateral o estado da leitura, da verificação e da aula rápida em linhas que levam a cada etapa e o acesso ao estudo sem rede.

**[features/reading/circuit/](../../services/frontend/src/features/reading/circuit/)**

- [diagram.tsx](../../services/frontend/src/features/reading/circuit/diagram.tsx) — Desenha o circuito correspondente às escolhas feitas no laboratório da aula.
- [index.ts](../../services/frontend/src/features/reading/circuit/index.ts) — Expõe o laboratório de circuitos que o leitor pode incorporar à aula.
- [lab.tsx](../../services/frontend/src/features/reading/circuit/lab.tsx) — Apresenta o laboratório de circuitos com a situação inicial, o diagrama, a previsão e o teste e troca o circuito na rodada seguinte.
- [meter.tsx](../../services/frontend/src/features/reading/circuit/meter.tsx) — Oferece os controles de tensão e resistência e a tabela com as medidas inicial e proposta, que rola dentro da janela quando falta largura.
- [review.tsx](../../services/frontend/src/features/reading/circuit/review.tsx) — Conduz a comparação depois do teste com os controles, o raciocínio do estudante, a conclusão e o aviso de falha ao gravar.

**[features/reading/content/](../../services/frontend/src/features/reading/content/)**

- [chapters.ts](../../services/frontend/src/features/reading/content/chapters.ts) — Define o capítulo da aula e particiona os blocos em teoria, exemplos e exercícios, descartando fontes, citações e legendas repetidas.
- [examples.tsx](../../services/frontend/src/features/reading/content/examples.tsx) — Organiza a seção de exemplos resolvidos a partir do material publicado.
- [index.ts](../../services/frontend/src/features/reading/content/index.ts) — Expõe a divisão em capítulos e a seção de exemplos resolvidos.
- [lanes.ts](../../services/frontend/src/features/reading/content/lanes.ts) — Classifica cada título em teoria, exemplos ou exercícios e reconhece a pergunta que abre uma prática e o enunciado da resolução comentada.
- [sorter.ts](../../services/frontend/src/features/reading/content/sorter.ts) — Mantém as faixas de capítulos enquanto percorre a aula, agrupa as atividades editoriais e os exemplos destacados e abre capítulos e práticas.

**[features/reading/contents/](../../services/frontend/src/features/reading/contents/)**

- [entries.ts](../../services/frontend/src/features/reading/contents/entries.ts) — Seleciona os links de cada modo, inclui os exercícios da aula e acrescenta as fontes ao final.
- [examples.ts](../../services/frontend/src/features/reading/contents/examples.ts) — Ordena os exemplos adaptados, guiados e resolvidos no sumário.
- [index.tsx](../../services/frontend/src/features/reading/contents/index.tsx) — Exibe o botão e o menu do sumário e o painel lateral **Nesta aula**, ou **Nesta estratégia** nas estratégias de prova, com os destinos da página.
- [position.ts](../../services/frontend/src/features/reading/contents/position.ts) — Acompanha o botão ao abrir, rolar e redimensionar o menu em navegadores sem posicionamento por âncora CSS.
- [theory.ts](../../services/frontend/src/features/reading/contents/theory.ts) — Organiza os títulos, as representações e os complementos da teoria.

**[features/reading/diagnostic/](../../services/frontend/src/features/reading/diagnostic/)**

- [index.ts](../../services/frontend/src/features/reading/diagnostic/index.ts) — Expõe o diagnóstico que antecede o estudo de juros compostos.
- [interest.tsx](../../services/frontend/src/features/reading/diagnostic/interest.tsx) — Apresenta o diagnóstico de juros compostos com a abertura, a questão da vez e a data de retorno.
- [items.ts](../../services/frontend/src/features/reading/diagnostic/items.ts) — Mantém o conjunto de perguntas e pistas usadas nesse diagnóstico.
- [probe.ts](../../services/frontend/src/features/reading/diagnostic/probe.ts) — Conduz as etapas do diagnóstico, confere a resposta, mostra a pista e guarda no caderno o momento de revisão.
- [question.tsx](../../services/frontend/src/features/reading/diagnostic/question.tsx) — Mostra a questão do diagnóstico com as alternativas, a pista e as ações de conferir e de tentar outra questão.

**[features/reading/examples/](../../services/frontend/src/features/reading/examples/)**

- [card.tsx](../../services/frontend/src/features/reading/examples/card.tsx) — Exibe a citação da questão de origem como primeira linha, que só vira link quando há questão no banco ou PDF da prova, o texto de apoio e o ponto de partida com fio lateral, o enunciado e a resolução na última linha.
- [choices.ts](../../services/frontend/src/features/reading/examples/choices.ts) — Seleciona exemplos com enunciado e solução e organiza o estudo guiado e a aplicação da fórmula na posição editorial da aula.
- [index.ts](../../services/frontend/src/features/reading/examples/index.ts) — Expõe o cartão de exemplo, a abertura do exemplo guiado, os exemplos autorais e a seleção dos exemplos válidos da aula.
- [opening.tsx](../../services/frontend/src/features/reading/examples/opening.tsx) — Abre o exemplo guiado com a cena, a definição em duas colunas e os passos da situação.
- [worked.tsx](../../services/frontend/src/features/reading/examples/worked.tsx) — Exibe os exemplos autorais da aula, associa o título às tabelas que repetem a mesma legenda e apresenta passos, respostas e perguntas.

**[features/reading/experiment/](../../services/frontend/src/features/reading/experiment/)**

- [circuits.ts](../../services/frontend/src/features/reading/experiment/circuits.ts) — Define os circuitos do laboratório, calcula a corrente e grava cada experiência no caderno local.
- [index.ts](../../services/frontend/src/features/reading/experiment/index.ts) — Expõe os circuitos, o cálculo da corrente e o estado do laboratório de circuitos.
- [trial.ts](../../services/frontend/src/features/reading/experiment/trial.ts) — Mantém a previsão, o teste, as medidas, o raciocínio e a comparação de cada rodada do laboratório e devolve o foco ao corpo da janela.

**[features/reading/layout/](../../services/frontend/src/features/reading/layout/)**

- [header.tsx](../../services/frontend/src/features/reading/layout/header.tsx) — Compõe o caminho da página, terminado no título da aula ou estratégia, e a abertura com módulo, título, etapa e os dados de formato e duração.
- [index.ts](../../services/frontend/src/features/reading/layout/index.ts) — Expõe o cabeçalho do leitor e as abas de modo.
- [tabs.tsx](../../services/frontend/src/features/reading/layout/tabs.tsx) — Constrói a barra de abas da aula com o sumário e o tamanho do texto e guarda essa preferência no aparelho.

**[features/reading/materials/](../../services/frontend/src/features/reading/materials/)**

- [asides.tsx](../../services/frontend/src/features/reading/materials/asides.tsx) — Apresenta os lembretes, as retomadas e as tabelas comparativas que ocupam a coluna de leitura.
- [blocks.tsx](../../services/frontend/src/features/reading/materials/blocks.tsx) — Escolhe a apresentação de cada bloco de leitura, une parágrafo e tabela com legenda e identifica a repetição do guia de fórmulas.
- [formulas.tsx](../../services/frontend/src/features/reading/materials/formulas.tsx) — Apresenta fórmulas e seus termos usando os componentes matemáticos do conteúdo rico.
- [index.ts](../../services/frontend/src/features/reading/materials/index.ts) — Expõe os blocos de leitura, os painéis e as fórmulas.
- [panel.tsx](../../services/frontend/src/features/reading/materials/panel.tsx) — Encapsula material suplementar num painel expansível cuja barra traz ícone, título e a seta de abertura.

**[features/reading/modes/](../../services/frontend/src/features/reading/modes/)**

- [index.tsx](../../services/frontend/src/features/reading/modes/index.tsx) — Renderiza os links de navegação dos modos e a camada visual que realça o texto sob o marcador.
- [marker.ts](../../services/frontend/src/features/reading/modes/marker.ts) — Mede os quatro limites do modo selecionado após a navegação ou o redimensionamento da barra.
- [options.ts](../../services/frontend/src/features/reading/modes/options.ts) — Define os modos da aula, seus nomes e os endereços de cada um.

**[features/reading/notes/](../../services/frontend/src/features/reading/notes/)**

- [draft.ts](../../services/frontend/src/features/reading/notes/draft.ts) — Carrega e grava o rascunho da anotação ou da resposta no caderno local e informa o resultado.
- [form.tsx](../../services/frontend/src/features/reading/notes/form.tsx) — Apresenta o campo de anotação da aula no painel expansível ou o campo de resposta do exercício.
- [index.ts](../../services/frontend/src/features/reading/notes/index.ts) — Expõe o formulário de anotações do leitor.

**[features/reading/pilots/](../../services/frontend/src/features/reading/pilots/)**

- [fractions.tsx](../../services/frontend/src/features/reading/pilots/fractions.tsx) — Desenha as barras do modelo de frações e explica a equivalência entre elas.
- [guided.tsx](../../services/frontend/src/features/reading/pilots/guided.tsx) — Conduz o estudo guiado por etapas selecionáveis, com a leitura anunciada a cada troca.
- [index.ts](../../services/frontend/src/features/reading/pilots/index.ts) — Reúne os laboratórios de circuitos, juros, frações, estudo guiado e polinômios incorporáveis ao leitor.
- [polynomial.tsx](../../services/frontend/src/features/reading/pilots/polynomial.tsx) — Calcula a divisão sintética e apresenta a manipulação dos coeficientes de um polinômio.

**[features/reading/publication/](../../services/frontend/src/features/reading/publication/)**

- [index.ts](../../services/frontend/src/features/reading/publication/index.ts) — Expõe os contratos de publicação da aula e do conteúdo de estudo complementar.
- [activities.ts](../../services/frontend/src/features/reading/publication/activities.ts) — Relaciona os títulos editoriais e as âncoras das atividades ao capítulo de origem, às remissões e à ordem de prática.
- [lesson.ts](../../services/frontend/src/features/reading/publication/lesson.ts) — Descreve a aula e os blocos estruturados que chegam ao leitor.
- [supplement.ts](../../services/frontend/src/features/reading/publication/supplement.ts) — Define exemplos, pares, material de estudo e o conjunto de dados de leitura.
- [titles.ts](../../services/frontend/src/features/reading/publication/titles.ts) — Reúne os rótulos editoriais da prática de frações e os títulos próprios das atividades de outras aulas.

**[features/reading/screen/](../../services/frontend/src/features/reading/screen/)**

- [index.ts](../../services/frontend/src/features/reading/screen/index.ts) — Expõe o componente da página de leitura de uma aula.
- [lesson.tsx](../../services/frontend/src/features/reading/screen/lesson.tsx) — Escolhe o conteúdo do modo aberto: teoria com pilotos, exemplos, exercícios ou aula rápida.
- [mode.ts](../../services/frontend/src/features/reading/screen/mode.ts) — Mantém a seleção do modo de leitura sincronizada com o endereço e anima a chegada do conteúdo com os tokens de movimento.
- [page.tsx](../../services/frontend/src/features/reading/screen/page.tsx) — Combina abertura, abas, conteúdo do modo e encerramento na coluna principal e reúne o sumário, o progresso e a sequência na coluna lateral fixa.
- [quick.tsx](../../services/frontend/src/features/reading/screen/quick.tsx) — Apresenta o resumo da aula ou um painel com os marcos da leitura e da verificação, cada um com seu estado e o link **Ler a aula** ou **Fazer a verificação**, que o estudante precisa concluir para liberá-lo.

**[features/reading/sections/](../../services/frontend/src/features/reading/sections/)**

- [index.ts](../../services/frontend/src/features/reading/sections/index.ts) — Expõe a teoria da aula, a divisão das páginas e a apresentação de uma metodologia dividida em etapas.
- [method.tsx](../../services/frontend/src/features/reading/sections/method.tsx) — Renderiza a introdução e os passos do método com âncoras para a navegação entre capítulos.
- [pages.ts](../../services/frontend/src/features/reading/sections/pages.ts) — Agrupa os capítulos em teoria, método e leitura complementar, na ordem usada pelo sumário.
- [prose.tsx](../../services/frontend/src/features/reading/sections/prose.tsx) — Apresenta títulos, introduções, blocos editoriais e modelos dentro de cada página da aula.
- [theory.tsx](../../services/frontend/src/features/reading/sections/theory.tsx) — Apresenta a explicação teórica, os capítulos selecionados e as janelas de conceitos da aula.

**[features/reading/sequence/](../../services/frontend/src/features/reading/sequence/)**

- [index.ts](../../services/frontend/src/features/reading/sequence/index.ts) — Expõe o painel da sequência de estudo usado na coluna lateral do leitor.
- [panel.tsx](../../services/frontend/src/features/reading/sequence/panel.tsx) — Monta o painel da sequência com o nome da coleção e a posição no curso como dados separados na barra de título, a abertura ou a introdução da unidade, as leituras vizinhas e a linha de retorno ao curso.
- [steps.tsx](../../services/frontend/src/features/reading/sequence/steps.tsx) — Renderiza a linha da sequência com ícone, rótulo e título e a seta só quando o destino avança.
- [unit.tsx](../../services/frontend/src/features/reading/sequence/unit.tsx) — Mostra a introdução expansível da unidade com o texto de abertura e os links das aulas e resolve os endereços das aulas da unidade.

**[features/reading/solution/](../../services/frontend/src/features/reading/solution/)**

- [answer.tsx](../../services/frontend/src/features/reading/solution/answer.tsx) — Apresenta respostas comentadas e relaciona cada classificação enumerada à respectiva explicação.
- [index.ts](../../services/frontend/src/features/reading/solution/index.ts) — Expõe a faixa que revela a resolução, os passos dos exemplos e a resposta comentada.
- [reveal.tsx](../../services/frontend/src/features/reading/solution/reveal.tsx) — Revela a resolução em um painel expansível com ícone opcional e rótulos de abrir e recolher.
- [steps.tsx](../../services/frontend/src/features/reading/solution/steps.tsx) — Numera os passos da resolução de um exemplo, transforma igualdades em fórmulas e destaca a resposta.

**[features/reading/verification/](../../services/frontend/src/features/reading/verification/)**

- [assessment.tsx](../../services/frontend/src/features/reading/verification/assessment.tsx) — Compõe o painel de verificação com a barra de título, a linha que inicia ou refaz a prova, as questões e o retorno do resultado.
- [controller.ts](../../services/frontend/src/features/reading/verification/controller.ts) — Carrega a verificação, envia as respostas e atualiza o estado observado pela tela.
- [form.tsx](../../services/frontend/src/features/reading/verification/form.tsx) — Renderiza os itens de verificação e reúne as opções marcadas para a correção.
- [index.ts](../../services/frontend/src/features/reading/verification/index.ts) — Expõe a seção de verificação que o leitor incorpora ao fim da aula.

</details>

<a id="features-search"></a>

### Busca no acervo

<details>
<summary>Arquivos de <code>features/search/</code></summary>

**[features/search/](../../services/frontend/src/features/search/)**

- [index.ts](../../services/frontend/src/features/search/index.ts) — Expõe a busca rápida do cabeçalho, o carregador de resultados e a página de pesquisa completa.

**[features/search/data/](../../services/frontend/src/features/search/data/)**

- [index.ts](../../services/frontend/src/features/search/data/index.ts) — Reúne a consulta ao acervo, os atalhos iniciais, os tipos e filtros dos resultados e a nomeação das áreas.
- [model.ts](../../services/frontend/src/features/search/data/model.ts) — Define o tamanho da página e os atalhos para a biblioteca de aulas, o banco de questões e a oficina de redação e consulta o acervo a partir de dois caracteres, convertendo cada grupo da resposta em resultados.
- [result.ts](../../services/frontend/src/features/search/data/result.ts) — Converte um item encontrado no título, no tipo, no contexto em partes separadas, no ícone, no destino e na área de cada aula, estratégia, questão ou proposta de redação.
- [kinds.ts](../../services/frontend/src/features/search/data/kinds.ts) — Declara os quatro tipos de resultado com a cor de área e lê `tipo` e `area` do endereço para filtrar os resultados e montar as facetas **Tipo** e **Área** com as contagens, omitindo a faceta de uma só opção quando ela não está aplicada.
- [areas.ts](../../services/frontend/src/features/search/data/areas.ts) — Troca o identificador das áreas pelo nome da categoria e consulta o catálogo só quando algum resultado chegou sem esse nome.

**[features/search/finder/](../../services/frontend/src/features/search/finder/)**

- [control.ts](../../services/frontend/src/features/search/finder/control.ts) — Vincula as sugestões ao termo consultado e descarta respostas antigas.
- [finder.tsx](../../services/frontend/src/features/search/finder/finder.tsx) — Abre a busca rápida do cabeçalho e conecta teclado, campo e lista de sugestões.
- [index.ts](../../services/frontend/src/features/search/finder/index.ts) — Expõe o componente de busca rápida `Finder`.
- [keys.ts](../../services/frontend/src/features/search/finder/keys.ts) — Focaliza o campo pelos atalhos de teclado e pelos botões marcados com `data-search-focus`, abrindo antes a folha da busca no celular, e calcula o próximo item da lista ao usar as setas.
- [options.tsx](../../services/frontend/src/features/search/finder/options.tsx) — Apresenta as sugestões navegáveis, com a opção ativa invertida por inteiro e o tipo e o contexto em partes separadas, e o link para todos os resultados.

**[features/search/query/](../../services/frontend/src/features/search/query/)**

- [empty.tsx](../../services/frontend/src/features/search/query/empty.tsx) — Apresenta os estados sem termo, com o convite **Buscar no Atlas**, que leva à busca do topo, e sem resultados, com dicas para ajustar o termo, ambos seguidos dos atalhos de **Comece por uma seção**.
- [filters.tsx](../../services/frontend/src/features/search/query/filters.tsx) — Monta os filtros dos resultados com a `FilterBar` compartilhada, sem campo de busca (`search={false}`), com os menus de **Tipo** e **Área**, conserva o termo da página por `keep` e informa o total filtrado.
- [groups.tsx](../../services/frontend/src/features/search/query/groups.tsx) — Agrupa os resultados por tipo em caixas na cor da área, com a contagem no título, desenha cada resultado com o tipo e as partes do contexto na linha `.meta`, separados por pontos, e leva ao banco de questões quando a página de questões fica cheia.
- [index.ts](../../services/frontend/src/features/search/query/index.ts) — Expõe o carregador e a página de resultados.
- [results.tsx](../../services/frontend/src/features/search/query/results.tsx) — Carrega a consulta da URL com os nomes das áreas e apresenta a página **Busca no acervo**, sem campo próprio, com a situação da consulta em texto no cabeçalho, sem marcador de cor, os filtros, os grupos de resultados e os estados sem termo e sem resultados.

</details>

<a id="features-simulations"></a>

### Simulados

<details>
<summary>Arquivos de <code>features/simulations/</code></summary>

**[features/simulations/](../../services/frontend/src/features/simulations/)**

- [index.ts](../../services/frontend/src/features/simulations/index.ts) — Expõe `Simulation`, a entrada da configuração e execução de simulados.

**[features/simulations/outcome/](../../services/frontend/src/features/simulations/outcome/)**

- [index.ts](../../services/frontend/src/features/simulations/outcome/index.ts) — Expõe a apresentação do resultado do simulado.
- [correction.tsx](../../services/frontend/src/features/simulations/outcome/correction.tsx) — Lista a correção por questão em linhas numeradas com a resposta, o gabarito, o tempo e o desfecho alinhados, abre o motivo do erro nas incorretas e termina com o recomeço.
- [labels.ts](../../services/frontend/src/features/simulations/outcome/labels.ts) — Define os nomes no singular e no plural e o ícone de cada desfecho e traduz o estado de uma questão corrigida.
- [result.tsx](../../services/frontend/src/features/simulations/outcome/result.tsx) — Apresenta acertos, erros, omissões e alterações em uma faixa dividida em quatro, seguida do painel de correção.

**[features/simulations/reading/](../../services/frontend/src/features/simulations/reading/)**

- [index.ts](../../services/frontend/src/features/simulations/reading/index.ts) — Expõe o leitor dos itens do simulado, a folha da questão atual, a navegação numerada e a faixa de estado.
- [item.tsx](../../services/frontend/src/features/simulations/reading/item.tsx) — Renderiza o enunciado e usa o painel de material de apoio da questão durante o simulado.
- [navigation.tsx](../../services/frontend/src/features/simulations/reading/navigation.tsx) — Apresenta a faixa de estado com o título do caderno, o progresso e o relógio e a navegação numerada com os estados atual, respondido e em branco.
- [paper.tsx](../../services/frontend/src/features/simulations/reading/paper.tsx) — Apresenta a questão atual do simulado com título, origem, enunciado, alternativas e a ação de limpar a resposta.

**[features/simulations/runner/](../../services/frontend/src/features/simulations/runner/)**

- [active.tsx](../../services/frontend/src/features/simulations/runner/active.tsx) — Constrói a tela de prova em andamento, com a faixa de estado e a questão atual na coluna principal e as teclas de questão e a correção na coluna lateral.
- [attempt.ts](../../services/frontend/src/features/simulations/runner/attempt.ts) — Guarda a sessão na aba, avança o relógio do modo cronometrado, corrige a prova uma única vez e a encerra ao vencer o prazo.
- [index.ts](../../services/frontend/src/features/simulations/runner/index.ts) — Expõe a página que alterna entre configuração, prova e resultado.
- [page.tsx](../../services/frontend/src/features/simulations/runner/page.tsx) — Recupera a sessão existente ou abre a configuração de um novo simulado.
- [session.tsx](../../services/frontend/src/features/simulations/runner/session.tsx) — Alterna entre configuração, prova e resultado, leva o foco ao título de cada etapa e mostra os avisos da sessão.

**[features/simulations/session/](../../services/frontend/src/features/simulations/session/)**

- [index.ts](../../services/frontend/src/features/simulations/session/index.ts) — Expõe as operações de consulta e correção, o modelo da sessão e sua persistência.
- [service.ts](../../services/frontend/src/features/simulations/session/service.ts) — Sorteia itens pela API, consulta seus detalhes e registra os resultados corrigidos no caderno.
- [state.ts](../../services/frontend/src/features/simulations/session/state.ts) — Define o estado da prova e calcula a navegação entre itens e o relógio da sessão.
- [storage.ts](../../services/frontend/src/features/simulations/session/storage.ts) — Persiste a sessão do simulado e a recupera após recarregar a página.

**[features/simulations/setup/](../../services/frontend/src/features/simulations/setup/)**

- [index.ts](../../services/frontend/src/features/simulations/setup/index.ts) — Expõe o formulário de preparação do simulado.
- [filters.tsx](../../services/frontend/src/features/simulations/setup/filters.tsx) — Preenche os filtros de banca e disciplina com os valores publicados do acervo.
- [form.tsx](../../services/frontend/src/features/simulations/setup/form.tsx) — Apresenta os ajustes como linhas de um painel, valida o plano escolhido, solicita o sorteio com os filtros de acervo e inicia a sessão ou explica por que não foi possível.
- [plan.tsx](../../services/frontend/src/features/simulations/setup/plan.tsx) — Apresenta os ajustes de quantidade e duração, o interruptor de tempo livre e o botão de início e coloca as regras do simulado na coluna lateral.
- [quantity.tsx](../../services/frontend/src/features/simulations/setup/quantity.tsx) — Mantém o campo numérico editável e permite aumentar e reduzir o valor com os limites da prova.

</details>

<a id="features-study"></a>

### Biblioteca e cursos

<details>
<summary>Arquivos de <code>features/study/</code></summary>

**[features/study/](../../services/frontend/src/features/study/)**

- [index.ts](../../services/frontend/src/features/study/index.ts) — Expõe a navegação, o carregamento e as telas de estudo e inclui seus estilos.

**[features/study/catalog/](../../services/frontend/src/features/study/catalog/)**

- [areas.tsx](../../services/frontend/src/features/study/catalog/areas.tsx) — Oferece todas as áreas e cada categoria com aulas publicadas, na ordem e com o nome e o ícone recebidos da API, numa faixa dividida em partes iguais, com as contagens de cursos e de aulas como dados separados, a área ativa em vídeo invertido e a opção de removê-la preservando os demais filtros.
- [courses.tsx](../../services/frontend/src/features/study/catalog/courses.tsx) — Lista os cursos da seleção num painel agrupado pela categoria, na ordem das categorias, com o ícone, a descrição, as etapas e as aulas em cada linha, ou informa que não há curso.
- [filter.tsx](../../services/frontend/src/features/study/catalog/filter.tsx) — Apresenta numa faixa compacta a pesquisa e as seleções de disciplina e formato com rótulos acoplados, conserva num campo oculto a área escolhida quando ela é uma categoria publicada e oferece buscar e limpar.
- [index.ts](../../services/frontend/src/features/study/catalog/index.ts) — Expõe a biblioteca de aulas.
- [library.tsx](../../services/frontend/src/features/study/catalog/library.tsx) — Compõe a página da biblioteca com a abertura da área escolhida, cujo rótulo e arte vêm do nome e do ícone da categoria, a faixa de áreas, a faixa de filtros e o painel de cursos ou de resultados.

**[features/study/course/](../../services/frontend/src/features/study/course/)**

- [classification.ts](../../services/frontend/src/features/study/course/classification.ts) — Define a resposta da coleção de aulas com as categorias das facetas, os nomes dos tipos de conteúdo e o rótulo da contagem de aulas.
- [index.ts](../../services/frontend/src/features/study/course/index.ts) — Expõe os rótulos de classificação, os contratos de cursos e tópicos e os auxiliares de agrupamento e contagem.
- [outline.ts](../../services/frontend/src/features/study/course/outline.ts) — Descreve cursos, com o ícone e o resumo da categoria, e tópicos, agrupa os itens da estrutura curricular e formata quantidades no singular ou no plural.

**[features/study/curriculum/](../../services/frontend/src/features/study/curriculum/)**

- [index.ts](../../services/frontend/src/features/study/curriculum/index.ts) — Expõe a página do curso, seu contrato de dados e o diretório expansível de aulas.
- [page.tsx](../../services/frontend/src/features/study/curriculum/page.tsx) — Compõe a página do curso com caminho, abertura com o ícone da disciplina, o nome da categoria, a capa e o acesso à primeira aula, os painéis de etapas e unidades na coluna principal e o resumo na coluna lateral.
- [sections.tsx](../../services/frontend/src/features/study/curriculum/sections.tsx) — Apresenta as etapas do curso, com a etapa pedida aberta, as aulas complementares agrupadas por unidade e o aviso de curso sem aulas publicadas.
- [stage.tsx](../../services/frontend/src/features/study/curriculum/stage.tsx) — Renderiza uma etapa, unidade ou módulo de estratégias expansível com as linhas das aulas e, por último, a linha que abre o treino da etapa.
- [summary.tsx](../../services/frontend/src/features/study/curriculum/summary.tsx) — Monta a coluna lateral do curso com etapas, aulas e minutos de leitura, o atalho para os cursos da mesma categoria e o acesso ao treino guiado.

**[features/study/layout/](../../services/frontend/src/features/study/layout/)**

- [chrome.tsx](../../services/frontend/src/features/study/layout/chrome.tsx) — Fornece a abertura sobre o PageHeader com os dados em linha, a capa ou a arte opcional, o ícone acima do rótulo e as ações.
- [icon.tsx](../../services/frontend/src/features/study/layout/icon.tsx) — Mostra o ícone decorativo de um curso ou trilha, com o ícone da disciplina, depois o da categoria e por fim o ícone neutro.
- [index.ts](../../services/frontend/src/features/study/layout/index.ts) — Expõe os componentes de apresentação comuns ao catálogo e às telas de estudo.
- [panel.tsx](../../services/frontend/src/features/study/layout/panel.tsx) — Fornece o painel rotulado com barra de título e dados separados em itens, a linha de grupo com marcador e contagem e a linha de estado vazio com arte e ação opcionais.
- [rows.tsx](../../services/frontend/src/features/study/layout/rows.tsx) — Renderiza a linha de lista em que o item inteiro é o link, com marcador, título, detalhe, dados e indicação, marca a página atual com `aria-current` sem a seta e monta a sequência de dados separados por ponto.

**[features/study/questions/](../../services/frontend/src/features/study/questions/)**

- [group.tsx](../../services/frontend/src/features/study/questions/group.tsx) — Apresenta uma questão com suas alternativas e, depois da correção, marca com `data-correct` o retorno e as alternativas escolhida e do gabarito.
- [index.ts](../../services/frontend/src/features/study/questions/index.ts) — Expõe o grupo de questões e os contratos de avaliação de aprendizagem.
- [model.ts](../../services/frontend/src/features/study/questions/model.ts) — Define itens, alternativas, respostas e resultados aceitos nas verificações.

**[features/study/routing/](../../services/frontend/src/features/study/routing/)**

- [index.ts](../../services/frontend/src/features/study/routing/index.ts) — Expõe links canônicos das aulas e dos cursos, os passos do caminho e o carregador de rotas de estudo.
- [links.ts](../../services/frontend/src/features/study/routing/links.ts) — Constrói o endereço de uma aula e de um curso e formata sua informação de atualização.
- [request.ts](../../services/frontend/src/features/study/routing/request.ts) — Identifica rotas de estudo, traduz seus parâmetros e carrega o recurso correspondente.
- [trail.ts](../../services/frontend/src/features/study/routing/trail.ts) — Define o nome e o endereço da biblioteca de aulas, dos treinos guiados e das estratégias de prova, iguais aos títulos dessas páginas, e os passos que antecedem uma aula ou estratégia no caminho.

**[features/study/results/](../../services/frontend/src/features/study/results/)**

- [index.ts](../../services/frontend/src/features/study/results/index.ts) — Expõe a lista de resultados da biblioteca e a linha de aula.
- [listing.tsx](../../services/frontend/src/features/study/results/listing.tsx) — Renderiza uma aula encontrada como linha numerada com subtítulo, curso, formato, duração e o indicador de leitura.
- [pages.tsx](../../services/frontend/src/features/study/results/pages.tsx) — Monta a faixa de paginação com todas as páginas até sete ou com a primeira, a última e as vizinhas, preservando os filtros.
- [results.tsx](../../services/frontend/src/features/study/results/results.tsx) — Apresenta num painel o total e a posição da página, as aulas encontradas com a paginação na última linha ou o estado vazio com retorno à biblioteca completa.

**[features/study/screen/](../../services/frontend/src/features/study/screen/)**

- [index.ts](../../services/frontend/src/features/study/screen/index.ts) — Expõe a página que resolve o tipo de tela de estudo.
- [page.tsx](../../services/frontend/src/features/study/screen/page.tsx) — Envolve a tela escolhida na moldura de estudo, marca a tela e a área da página e mostra a falha comum quando os dados faltam.
- [views.tsx](../../services/frontend/src/features/study/screen/views.tsx) — Escolhe entre biblioteca, curso, trilha, estratégias, treinos e leitor pelos dados e pelo endereço, passa ao desafio surpresa os passos que antecedem a página e define a seção da página de falha.

</details>

<a id="features-training"></a>

### Treinos e desafios

<details>
<summary>Arquivos de <code>features/training/</code></summary>

**[features/training/](../../services/frontend/src/features/training/)**

- [index.ts](../../services/frontend/src/features/training/index.ts) — Expõe as páginas de treinos, estratégias e trilha, as etapas e o controle de acesso ao desafio surpresa.

**[features/training/attempt/](../../services/frontend/src/features/training/attempt/)**

- [draw.ts](../../services/frontend/src/features/training/attempt/draw.ts) — Decide quando entrar em um desafio e sorteia a atividade entre os candidatos disponíveis.
- [grading.ts](../../services/frontend/src/features/training/attempt/grading.ts) — Corrige a tentativa do desafio, calcula o estado resultante do treino e devolve o resultado de cada questão quando é preciso tentar de novo.
- [index.ts](../../services/frontend/src/features/training/attempt/index.ts) — Expõe o estado acumulado do curso e o controlador das sessões de treino.
- [model.ts](../../services/frontend/src/features/training/attempt/model.ts) — Normaliza o progresso salvo e acumula os resultados do curso.
- [session.ts](../../services/frontend/src/features/training/attempt/session.ts) — Controla a entrada, a resposta e a atualização persistida do desafio de treino.

**[features/training/challenge/](../../services/frontend/src/features/training/challenge/)**

- [attempt.ts](../../services/frontend/src/features/training/challenge/attempt.ts) — Grava cada escolha sem desativar as questões, corrige a tentativa sem tirar o foco do botão e guarda o retorno de cada questão até a resposta mudar, com a escolha, a correção e as mensagens em funções separadas.
- [guard.tsx](../../services/frontend/src/features/training/challenge/guard.tsx) — Decide entre a leitura, o desafio surpresa e a pausa a partir do estado do curso e repassa os passos que antecedem a página no caminho.
- [index.ts](../../services/frontend/src/features/training/challenge/index.ts) — Expõe o controle que intercala o desafio no percurso de estudo.
- [panel.tsx](../../services/frontend/src/features/training/challenge/panel.tsx) — Exibe o desafio em andamento, com **Treino surpresa** no fim do caminho, num painel com barra de título, questões na cor dos treinos e a correção na última linha, e informa o acerto de cada questão, o retorno geral e as falhas de gravação.
- [pause.tsx](../../services/frontend/src/features/training/challenge/pause.tsx) — Mostra o horário de retomada da disciplina após o desafio, com o título da pausa no fim do caminho, e os caminhos para continuar estudando.

**[features/training/completion/](../../services/frontend/src/features/training/completion/)**

- [button.tsx](../../services/frontend/src/features/training/completion/button.tsx) — Alterna a conclusão da atividade com marca de verificação e nome acessível iniciado pelo rótulo visível, **Concluir** ou **Concluída**, reflete o salvamento em andamento e anima a mudança de tamanho do botão.
- [index.ts](../../services/frontend/src/features/training/completion/index.ts) — Expõe o botão de conclusão de atividade.

**[features/training/directory/](../../services/frontend/src/features/training/directory/)**

- [catalog.tsx](../../services/frontend/src/features/training/directory/catalog.tsx) — Apresenta a entrada de treinos num painel com as trilhas por disciplina, cada uma com o ícone da disciplina, e, no grupo de método, a linha das estratégias de prova.
- [copy.ts](../../services/frontend/src/features/training/directory/copy.ts) — Fornece as descrições das disciplinas apresentadas no catálogo de treinos.
- [index.ts](../../services/frontend/src/features/training/directory/index.ts) — Expõe as páginas de entrada de treinos e de estratégias de prova.
- [strategies.tsx](../../services/frontend/src/features/training/directory/strategies.tsx) — Agrupa as estratégias de prova por módulo em diretórios expansíveis dentro de um painel, com o primeiro aberto, ou informa que não há estratégia publicada.

**[features/training/stages/](../../services/frontend/src/features/training/stages/)**

- [activity.ts](../../services/frontend/src/features/training/stages/activity.ts) — Numera as atividades na ordem da etapa e reúne seus destinos por grupo, com título, origem, duração da aula e ação de estudo.
- [index.ts](../../services/frontend/src/features/training/stages/index.ts) — Expõe os contratos da trilha, o agrupamento das atividades e o progresso registrado.
- [outline.ts](../../services/frontend/src/features/training/stages/outline.ts) — Define os dados de cada etapa, os tipos de atividade e a resposta da trilha.
- [progress.ts](../../services/frontend/src/features/training/stages/progress.ts) — Consulta o avanço registrado no aparelho para as etapas do curso.

**[features/training/surprise/](../../services/frontend/src/features/training/surprise/)**

- [index.ts](../../services/frontend/src/features/training/surprise/index.ts) — Expõe o estado do treino surpresa usado pelo controle das telas de estudo.
- [state.ts](../../services/frontend/src/features/training/surprise/state.ts) — Carrega e sincroniza o estado do desafio entre abas, pede o sorteio quando a aula chega direto de outra e encerra a pausa no horário previsto.
- [trail.ts](../../services/frontend/src/features/training/surprise/trail.ts) — Guarda a última aula da aba e a saída de cada página de estudo e reconhece a chegada direta de outra aula pelo registro de navegação, sem depender do Referer.

**[features/training/track/](../../services/frontend/src/features/training/track/)**

- [activities.tsx](../../services/frontend/src/features/training/track/activities.tsx) — Apresenta a etapa escolhida num painel com a posição, como **Etapa 1 de 3**, e a contagem de atividades como dados separados na barra de título e grupos de atividades identificados por ícone.
- [index.ts](../../services/frontend/src/features/training/track/index.ts) — Expõe a página da trilha.
- [overview.tsx](../../services/frontend/src/features/training/track/overview.tsx) — Mostra numa faixa compacta a porcentagem, a barra e a contagem do progresso e, abaixo dela, o painel **Etapas do treino** com um link por etapa e a etapa aberta marcada como página atual.
- [row.tsx](../../services/frontend/src/features/training/track/row.tsx) — Renderiza a linha de uma atividade com número, título, origem, duração e nota, o link do destino e o botão de conclusão.
- [track.tsx](../../services/frontend/src/features/training/track/track.tsx) — Compõe a página da trilha com caminho, abertura, faixa de progresso, avisos e o painel da etapa ou o aviso de etapas não publicadas.

</details>

<a id="features-vault"></a>

### Sincronização entre aparelhos

<details>
<summary>Arquivos de <code>features/vault/</code></summary>

**[features/vault/](../../services/frontend/src/features/vault/)**

- [index.ts](../../services/frontend/src/features/vault/index.ts) — Coordena o envio e o recebimento dos registros do perfil e expõe as operações de vínculo com o cofre.

**[features/vault/account/](../../services/frontend/src/features/vault/account/)**

- [client.ts](../../services/frontend/src/features/vault/account/client.ts) — Encapsula as chamadas ao cofre remoto e representa as falhas de comunicação com o serviço.
- [index.ts](../../services/frontend/src/features/vault/account/index.ts) — Expõe o cliente remoto e as operações para criar ou recuperar o vínculo do aparelho.
- [links.ts](../../services/frontend/src/features/vault/account/links.ts) — Cria ou restaura a conexão do aparelho com o cofre e associa o perfil local correspondente.
- [manage.ts](../../services/frontend/src/features/vault/account/manage.ts) — Executa a alteração de nome ou a remoção de um aparelho vinculado ao cofre.

**[features/vault/connection/](../../services/frontend/src/features/vault/connection/)**

- [index.ts](../../services/frontend/src/features/vault/connection/index.ts) — Expõe a tela de sincronização `Sync`.
- [page.tsx](../../services/frontend/src/features/vault/connection/page.tsx) — Monta a página com o painel de conexão ou de aparelhos na coluna principal e a explicação do cofre na coluna lateral, e leva o foco ao título do painel quando o vínculo muda.
- [state.ts](../../services/frontend/src/features/vault/connection/state.ts) — Mantém o estado da conexão e coordena as ações e mensagens da tela de sincronização.
- [status.tsx](../../services/frontend/src/features/vault/connection/status.tsx) — Mostra o estado da sincronização na primeira linha do painel, com a última atualização, e explica como o cofre protege o caderno.

**[features/vault/devices/](../../services/frontend/src/features/vault/devices/)**

- [danger.tsx](../../services/frontend/src/features/vault/devices/danger.tsx) — Define as confirmações da desconexão local, da remoção de aparelho e da exclusão do cofre e apresenta o painel expansível que oferece a desconexão e a exclusão.
- [index.ts](../../services/frontend/src/features/vault/devices/index.ts) — Expõe o painel de gerenciamento de aparelhos `Manage`.
- [manage.tsx](../../services/frontend/src/features/vault/devices/manage.tsx) — Monta o painel dos aparelhos conectados, a frase, o painel de vínculo e as confirmações do caderno conectado.
- [phrase.tsx](../../services/frontend/src/features/vault/devices/phrase.tsx) — Revela a frase de sincronização sob demanda em seu painel, permite copiá-la e a retira da página ao ocultar.
- [row.tsx](../../services/frontend/src/features/vault/devices/row.tsx) — Apresenta um aparelho em linha com nome, plataforma, troca de nome e remoção.

**[features/vault/identity/](../../services/frontend/src/features/vault/identity/)**

- [derive.ts](../../services/frontend/src/features/vault/identity/derive.ts) — Deriva da frase de sincronização o identificador do cofre e as chaves de sua identidade.
- [encoding.ts](../../services/frontend/src/features/vault/identity/encoding.ts) — Converte os bytes da identidade em base32 ou base64 e oferece a função de hash.
- [index.ts](../../services/frontend/src/features/vault/identity/index.ts) — Expõe a criação de frases, a derivação da identidade e as conversões de bytes usadas pelo cofre.
- [phrase.ts](../../services/frontend/src/features/vault/identity/phrase.ts) — Gera e decodifica a frase usada para associar aparelhos ao mesmo caderno.

**[features/vault/incoming/](../../services/frontend/src/features/vault/incoming/)**

- [index.ts](../../services/frontend/src/features/vault/incoming/index.ts) — Expõe a leitura das páginas remotas e a incorporação de registros na base local.
- [merge.ts](../../services/frontend/src/features/vault/incoming/merge.ts) — Concilia um registro recebido com sua versão local dentro de uma transação IndexedDB.
- [pull.ts](../../services/frontend/src/features/vault/incoming/pull.ts) — Recebe lotes remotos, abre os registros cifrados e aplica as alterações ao caderno.

**[features/vault/outgoing/](../../services/frontend/src/features/vault/outgoing/)**

- [acknowledge.ts](../../services/frontend/src/features/vault/outgoing/acknowledge.ts) — Processa os recibos do serviço e marca os registros locais confirmados.
- [index.ts](../../services/frontend/src/features/vault/outgoing/index.ts) — Expõe o preparo dos lotes cifrados e o controlador de envio.
- [queue.ts](../../services/frontend/src/features/vault/outgoing/queue.ts) — Cifra registros pendentes e divide o envio por quantidade de itens e tamanho em bytes.
- [send.ts](../../services/frontend/src/features/vault/outgoing/send.ts) — Transmite os lotes preparados e encaminha suas confirmações para a persistência local.

**[features/vault/pairing/](../../services/frontend/src/features/vault/pairing/)**

- [form.tsx](../../services/frontend/src/features/vault/pairing/form.tsx) — Coleta o nome do aparelho e a frase para criar ou recuperar uma conexão, com o título e as etapas do cofre ao lado dos campos.
- [index.ts](../../services/frontend/src/features/vault/pairing/index.ts) — Expõe o painel de conexão `Connect`.
- [panel.tsx](../../services/frontend/src/features/vault/pairing/panel.tsx) — Monta o painel de conexão com o estado do vínculo, a restauração do vínculo anterior e as linhas de primeiro aparelho e de frase.
- [phrase.tsx](../../services/frontend/src/features/vault/pairing/phrase.tsx) — Apresenta o campo da frase de sincronização, liga o erro ao campo e leva o foco a ele quando a frase é recusada.

**[features/vault/records/](../../services/frontend/src/features/vault/records/)**

- [envelope.ts](../../services/frontend/src/features/vault/records/envelope.ts) — Cifra e abre o envelope de um registro com a identidade e o contexto do cofre.
- [index.ts](../../services/frontend/src/features/vault/records/index.ts) — Expõe o formato do envelope e as operações de cifrar e abrir seus registros.

</details>

<a id="features-writing"></a>

### Oficina de redação

<details>
<summary>Arquivos de <code>features/writing/</code></summary>

**[features/writing/](../../services/frontend/src/features/writing/)**

- [index.ts](../../services/frontend/src/features/writing/index.ts) — Expõe a atividade guiada, a oficina, o modelo comentado, o repertório e os leitores de proposta.

**[features/writing/activity/](../../services/frontend/src/features/writing/activity/)**

- [content.json](../../services/frontend/src/features/writing/activity/content.json) — Armazena o texto, as orientações e as referências da atividade de convocação comunitária.
- [index.ts](../../services/frontend/src/features/writing/activity/index.ts) — Expõe o endereço, o título e a página da atividade guiada de redação e a tela de atividade inexistente.
- [page.tsx](../../services/frontend/src/features/writing/activity/page.tsx) — Apresenta o material da atividade de escrita e conecta seu rascunho ao caderno.
- [search.ts](../../services/frontend/src/features/writing/activity/search.ts) — Reconhece quando a busca de propostas corresponde à atividade da oficina.

**[features/writing/draft/](../../services/frontend/src/features/writing/draft/)**

- [desk.tsx](../../services/frontend/src/features/writing/draft/desk.tsx) — Divide a página entre as folhas da proposta e a coluna do rascunho e oferece o atalho para a área de escrita nas telas estreitas.
- [draft.tsx](../../services/frontend/src/features/writing/draft/draft.tsx) — Disponibiliza o rascunho persistido da redação em um bloco da coluna lateral fixa, com o estado, a contagem de palavras e o aviso de gravação.
- [index.ts](../../services/frontend/src/features/writing/draft/index.ts) — Expõe a mesa de escrita e o editor de rascunho da oficina.
- [status.ts](../../services/frontend/src/features/writing/draft/status.ts) — Deriva o estado do rascunho, sua etiqueta e a contagem de palavras.

**[features/writing/layout/](../../services/frontend/src/features/writing/layout/)**

- [frame.tsx](../../services/frontend/src/features/writing/layout/frame.tsx) — Monta o quadro das telas de redação com o caminho da página e a área da oficina.
- [index.ts](../../services/frontend/src/features/writing/layout/index.ts) — Expõe o quadro das telas da oficina e os links para fontes externas.
- [links.tsx](../../services/frontend/src/features/writing/layout/links.tsx) — Identifica o domínio das fontes externas e apresenta o link de fonte que abre em nova aba.

**[features/writing/library/](../../services/frontend/src/features/writing/library/)**

- [filters.tsx](../../services/frontend/src/features/writing/library/filters.tsx) — Monta, com os campos compartilhados, a linha de busca, instituição, ano e limpeza de filtros de cada coleção.
- [index.ts](../../services/frontend/src/features/writing/library/index.ts) — Expõe a página da oficina de redação.
- [page.tsx](../../services/frontend/src/features/writing/library/page.tsx) — Monta a oficina de redação com a barra de abas e filtros e o painel da coleção selecionada, inclusive o estado vazio.
- [rows.tsx](../../services/frontend/src/features/writing/library/rows.tsx) — Transforma propostas, modelos e referências em linhas navegáveis da oficina.
- [sections.tsx](../../services/frontend/src/features/writing/library/sections.tsx) — Declara as seções da oficina e renderiza as abas que alternam entre elas.

**[features/writing/model/](../../services/frontend/src/features/writing/model/)**

- [index.ts](../../services/frontend/src/features/writing/model/index.ts) — Expõe a página do modelo comentado de redação.
- [notes.tsx](../../services/frontend/src/features/writing/model/notes.tsx) — Compõe a coluna lateral do modelo com banca, ano, gênero, autor e nota, os comentários numerados, as fontes e o próximo passo.
- [page.tsx](../../services/frontend/src/features/writing/model/page.tsx) — Apresenta a redação-modelo na medida de leitura ao lado da coluna lateral.

**[features/writing/reader/](../../services/frontend/src/features/writing/reader/)**

- [blocks.tsx](../../services/frontend/src/features/writing/reader/blocks.tsx) — Apresenta cada folha da proposta como documento com título, o texto de apoio com crédito e o tema da redação.
- [essay.tsx](../../services/frontend/src/features/writing/reader/essay.tsx) — Apresenta a proposta, seus textos de apoio, as orientações e o link para a fonte original.
- [index.ts](../../services/frontend/src/features/writing/reader/index.ts) — Expõe o leitor de proposta, suas folhas e os contratos dos materiais de escrita.
- [material.ts](../../services/frontend/src/features/writing/reader/material.ts) — Define os contratos de propostas, modelos comentados, repertórios e contagens da oficina.
- [parts.ts](../../services/frontend/src/features/writing/reader/parts.ts) — Separa a proposta em orientação, textos de apoio e tema a partir dos blocos do acervo.

**[features/writing/reference/](../../services/frontend/src/features/writing/reference/)**

- [card.tsx](../../services/frontend/src/features/writing/reference/card.tsx) — Apresenta o repertório como linha que expande na coleção da oficina.
- [content.tsx](../../services/frontend/src/features/writing/reference/content.tsx) — Apresenta a ideia, os usos na dissertação, o alcance e, na coleção, a fonte do repertório; na página própria, os usos e o alcance viram painéis.
- [index.ts](../../services/frontend/src/features/writing/reference/index.ts) — Expõe o repertório de redação na coleção e em página própria.
- [page.tsx](../../services/frontend/src/features/writing/reference/page.tsx) — Apresenta o repertório em página própria, na moldura da oficina, com a ficha na coluna principal e o autor, a fonte e o próximo passo na coluna lateral.

</details>

<a id="ui"></a>

### Componentes da interface

<details>
<summary>Arquivos de <code>ui/</code></summary>

**[ui/](../../services/frontend/src/ui/)**

- [index.ts](../../services/frontend/src/ui/index.ts) — Reúne os elementos compartilhados de marca, mensagens e cabeçalho.

**[ui/results/](../../services/frontend/src/ui/results/)**

- [index.ts](../../services/frontend/src/ui/results/index.ts) — Busca a próxima página do catálogo, cancela pedidos substituídos e devolve o documento recebido para atualizar a barra de filtros.
- [rows.ts](../../services/frontend/src/ui/results/rows.ts) — Mantém os itens comuns entre duas listas e substitui os resultados e a paginação.
- [motion.ts](../../services/frontend/src/ui/results/motion.ts) — Anima os itens que entram e saem com as durações e curvas dos tokens de movimento e respeita a preferência por movimento reduzido.

**[ui/catalog/](../../services/frontend/src/ui/catalog/)**

- [index.ts](../../services/frontend/src/ui/catalog/index.ts) — Reúne a inicialização dos catálogos no navegador e as páginas próximas na navegação.
- [hydrate.ts](../../services/frontend/src/ui/catalog/hydrate.ts) — Hidrata a busca, as abas e uma ilha para cada ícone 3D das disciplinas, trata as ilustrações indisponíveis, liga os controles da barra de filtros, monta as ilhas registradas na página e nos resultados atualizados e aplica os filtros dos catálogos de prática.
- [query.ts](../../services/frontend/src/ui/catalog/query.ts) — Constrói endereços do formulário, identifica os filtros aplicados, lê instituições repetidas ou separadas por vírgulas e reconhece o clique principal num link.
- [selection.ts](../../services/frontend/src/ui/catalog/selection.ts) — Encaminha os filtros, os links da barra de filtros, a paginação e o histórico às listas de cadernos, questões e redações, aplica as seleções ao mudar fora da folha de filtros, fecha os painéis abertos ao enviar, atualiza a barra com a página recebida e devolve o foco aos resultados.
- [pagination.ts](../../services/frontend/src/ui/catalog/pagination.ts) — Seleciona os extremos e a vizinhança da página atual em tempo constante.

**[ui/filters/](../../services/frontend/src/ui/filters/)**

- [index.ts](../../services/frontend/src/ui/filters/index.ts) — Expõe a barra de filtros compartilhada, seus menus, a folha do celular, as partes reutilizáveis, o modelo dos filtros e os controles do navegador.

**[ui/filters/model/](../../services/frontend/src/ui/filters/model/)**

- [index.ts](../../services/frontend/src/ui/filters/model/index.ts) — Reúne os tipos, as leituras da consulta, os endereços e os nomes dos painéis.
- [facets.ts](../../services/frontend/src/ui/filters/model/facets.ts) — Define as opções e os filtros, lê valores repetidos ou separados por vírgulas, encontra o rótulo de um valor, acrescenta a opção que limpa o filtro, reconhece as listas longas e escreve as contagens com o separador de milhar brasileiro.
- [links.ts](../../services/frontend/src/ui/filters/model/links.ts) — Monta o endereço de cada opção com a consulta inteira e sem a página atual, alterna os filtros múltiplos, remove um valor ou um filtro, limpa a busca e os filtros conhecidos e descreve os filtros aplicados.
- [names.ts](../../services/frontend/src/ui/filters/model/names.ts) — Gera os identificadores dos menus e da folha e o nome de âncora usado no posicionamento.

**[ui/filters/bar/](../../services/frontend/src/ui/filters/bar/)**

- [index.ts](../../services/frontend/src/ui/filters/bar/index.ts) — Expõe a barra de filtros, seus grupos e o menu de cada filtro.
- [bar.tsx](../../services/frontend/src/ui/filters/bar/bar.tsx) — Monta o formulário numa caixa com a busca de lupa interna, os botões dos filtros, **Mais filtros**, o botão **Filtros** do celular e a folha (só quando há filtros ou campos extras), **Limpar filtros**, as etiquetas aplicadas, a folha, os parâmetros preservados e o total, guardado fora da vista para a região que o anuncia depois de cada atualização. Com `search={false}`, dispensa o campo de busca para as páginas que já têm a sua. Marca `data-narrow` quando o texto de apoio passa de 18 caracteres, para o botão **Filtros** do celular encolher.
- [groups.tsx](../../services/frontend/src/ui/filters/bar/groups.tsx) — Agrupa à esquerda os botões dos filtros e **Mais filtros** e, no fim da barra, os filtros com `align: "end"`, como a ordenação, que mostram sempre o valor atual e não contam como filtro aplicado.
- [menu.tsx](../../services/frontend/src/ui/filters/bar/menu.tsx) — Desenha o botão de um filtro com o valor escolhido, o botão de remover acoplado e o menu ancorado da Popover API.
- [options.tsx](../../services/frontend/src/ui/filters/bar/options.tsx) — Lista as opções do menu como links com a consulta inteira, a marca na escolhida, as contagens e, nas listas longas, a busca e o aviso de nenhuma opção.

**[ui/filters/sheet/](../../services/frontend/src/ui/filters/sheet/)**

- [index.ts](../../services/frontend/src/ui/filters/sheet/index.ts) — Expõe a folha de filtros e o botão que a abre no celular.
- [sheet.tsx](../../services/frontend/src/ui/filters/sheet/sheet.tsx) — Desenha a folha inferior **Filtros** do celular, que no computador vira o painel **Mais filtros**, com **Limpar**, **Aplicar** e o botão **Filtros (n)**, cujo nome acessível traz a contagem mesmo quando o rótulo some no celular.
- [groups.tsx](../../services/frontend/src/ui/filters/sheet/groups.tsx) — Apresenta cada filtro da folha como grupo de opções marcáveis ou, nas listas longas, como seleção, e mantém escolhido um valor desconhecido do endereço.

**[ui/filters/parts/](../../services/frontend/src/ui/filters/parts/)**

- [index.ts](../../services/frontend/src/ui/filters/parts/index.ts) — Expõe as etiquetas, a ação de limpar, os campos e a busca da barra.
- [chips.tsx](../../services/frontend/src/ui/filters/parts/chips.tsx) — Lista os filtros aplicados como etiquetas, como **Área: Matemática**, que removem cada valor e termina com **Limpar filtros**, a ação de limpar visível no celular sempre que há busca ou filtro, também sem JavaScript.
- [fields.tsx](../../services/frontend/src/ui/filters/parts/fields.tsx) — Oferece a seleção e o campo de texto com rótulo visível para **Mais filtros** e os campos ocultos que preservam parâmetros no envio sem JavaScript.
- [search.tsx](../../services/frontend/src/ui/filters/parts/search.tsx) — Desenha a busca com a lupa dentro do campo, enviada pela tecla Enter.
- [clear.tsx](../../services/frontend/src/ui/filters/parts/clear.tsx) — Separa por um fio, desenhado pelo próprio link, a ação **Limpar filtros**, um botão discreto da mesma altura dos outros controles que leva `data-clear` e a animação de entrada e aparece quando há algum filtro ou busca.

**[ui/filters/client/](../../services/frontend/src/ui/filters/client/)**

- [index.ts](../../services/frontend/src/ui/filters/client/index.ts) — Expõe os controles da barra, o estado do formulário de filtros e os auxiliares de foco `captureFocus` e `restoreFocus`, reaproveitados pelo caderno.
- [controls.ts](../../services/frontend/src/ui/filters/client/controls.ts) — Leva o foco para dentro do menu ao abrir, filtra as listas longas, navega pelas opções com as setas, fecha os painéis e troca a barra pela da página recebida, preservando o foco e anunciando o total.
- [find.ts](../../services/frontend/src/ui/filters/client/find.ts) — Compara as opções sem acentos nem maiúsculas, mostra o aviso de nenhuma opção e move o foco entre as opções visíveis.
- [focus.ts](../../services/frontend/src/ui/filters/client/focus.ts) — Guarda o controle focado pela chave e a posição do cursor e devolve o foco ao mesmo controle ou ao vizinho mais próximo depois da troca.
- [form.ts](../../services/frontend/src/ui/filters/client/form.ts) — Reflete o endereço nos controles do formulário, marca opções e caixas pela consulta, encontra o destino das ações de limpar e aplica o texto digitado aos links da barra.

**[ui/settings/](../../services/frontend/src/ui/settings/)**

- [index.ts](../../services/frontend/src/ui/settings/index.ts) — Expõe o menu de configurações do menu lateral e as peças das páginas de configurações.

**[ui/settings/nav/](../../services/frontend/src/ui/settings/nav/)**

- [index.ts](../../services/frontend/src/ui/settings/nav/index.ts) — Reúne o modelo e o desenho do menu de configurações.
- [menu.ts](../../services/frontend/src/ui/settings/nav/menu.ts) — Define o menu de configurações (rótulo, contexto, volta e grupos de links com ícone e palavras-chave), encontra o item da página aberta e filtra os itens sem acentos. O menu pode trocar o texto de apoio da busca em `placeholder`.
- [nav.tsx](../../services/frontend/src/ui/settings/nav/nav.tsx) — Desenha no menu lateral **Voltar ao Atlas**, a linha de contexto, **Buscar configurações** (revelada depois da hidratação; sem JavaScript, a lista inteira) e os grupos com a página aberta no fundo suave. O texto de apoio vem de `placeholder`, com **Buscar configurações** por padrão.

**[ui/settings/page/](../../services/frontend/src/ui/settings/page/)**

- [index.ts](../../services/frontend/src/ui/settings/page/index.ts) — Reúne a página, as seções e as linhas de configuração.
- [page.tsx](../../services/frontend/src/ui/settings/page/page.tsx) — Monta a coluna centralizada da página de configurações com título, descrição e ações, e as seções separadas por fios, com título opcional. A seção aceita `footer`, e `SettingsFooter` monta o rodapé de ações com a nota e os botões, como última parte da caixa.
- [row.tsx](../../services/frontend/src/ui/settings/page/row.tsx) — Oferece a linha de configuração com título e descrição à esquerda e o controle à direita, nas variantes de perigo e de formulário empilhado, e a linha com chave liga e desliga rotulada pelo título.

**[ui/islands/](../../services/frontend/src/ui/islands/)**

- [index.ts](../../services/frontend/src/ui/islands/index.ts) — Expõe o envoltório das ilhas e a montagem nas listagens.
- [island.tsx](../../services/frontend/src/ui/islands/island.tsx) — Envolve um componente interativo de uma página servida só em HTML com `data-island`, o nome registrado, e `data-island-props`, as propriedades em JSON, sem alterar o layout.
- [mount.ts](../../services/frontend/src/ui/islands/mount.ts) — Hidrata cada `[data-island]` ainda não montado com o componente do registro recebido, carregado sob demanda, e ignora nomes desconhecidos e propriedades inválidas.

**[ui/marks/](../../services/frontend/src/ui/marks/)**

- [index.ts](../../services/frontend/src/ui/marks/index.ts) — Expõe o deslizamento da marca de seleção do cabeçalho e o recorte da marca nas faixas de abas.
- [follow.ts](../../services/frontend/src/ui/marks/follow.ts) — Acompanha a navegação entre documentos de uma faixa: leva a marca à aba de destino quando a navegação começa, devolve a seleção se o pedido for cancelado e a restaura ao voltar do cache do navegador. Sem a Navigation API, as faixas de abas seguem o clique simples.
- [slide.ts](../../services/frontend/src/ui/marks/slide.ts) — Desliza a marca do cabeçalho até o destino nos dois eixos com `translate` e `scale` e marca a saída do documento para a View Transition continuar o movimento na página nova.
- [clip.ts](../../services/frontend/src/ui/marks/clip.ts) — Recorta a marca de cada aba das faixas pela aba ativa, considera as quebras de linha e só desliza na chegada quando a página anterior não fez o trajeto. Com movimento reduzido, a seleção muda de imediato.
- [history.ts](../../services/frontend/src/ui/marks/history.ts) — Guarda a aba de origem e a escolhida até a chegada ou o cancelamento, reconhece a chegada cujo deslizamento já começou na página anterior e encontra a aba de um endereço.

**[ui/navigation/](../../services/frontend/src/ui/navigation/)**

- [index.ts](../../services/frontend/src/ui/navigation/index.ts) — Expõe a identificação das navegações entre documentos, o clique simples e a marca de saída guardada na aba.
- [events.ts](../../services/frontend/src/ui/navigation/events.ts) — Identifica as navegações entre documentos que a página pode acompanhar e o clique simples, sem botão secundário nem teclas modificadoras.
- [departure.ts](../../services/frontend/src/ui/navigation/departure.ts) — Guarda no `sessionStorage` a origem e o destino de uma saída e devolve a origem uma única vez à página de destino, mesmo quando o armazenamento está indisponível.

**[ui/appearance/](../../services/frontend/src/ui/appearance/)**

- [index.ts](../../services/frontend/src/ui/appearance/index.ts) — Expõe o painel **Aparência**, a leitura da preferência de tema e `watchAppearance`, que liga o tema e a pausa das animações no navegador.
- [preference.ts](../../services/frontend/src/ui/appearance/preference.ts) — Define os temas Claro, Escuro e Sistema, lê o cookie `atlas_theme` enviado ao Worker do frontend, monta o cookie gravado pelo navegador e guarda as cores da barra do navegador de cada tema.
- [theme.ts](../../services/frontend/src/ui/appearance/theme.ts) — Aplica `data-theme` na raiz, marca a opção escolhida, grava o cookie e o espelho no `localStorage`, acompanha a escolha feita em outra aba e troca o tema com um esmaecimento da View Transition quando o movimento é permitido.
- [motion.ts](../../services/frontend/src/ui/appearance/motion.ts) — Restaura a escolha guardada no `localStorage` como `data-motion` na raiz, alterna entre `paused` e `running` no botão **Pausar animações** e acompanha a mesma escolha feita em outra aba.
- [panel.tsx](../../services/frontend/src/ui/appearance/panel.tsx) — Oferece o painel **Aparência** completo (Claro, Escuro e Sistema com rótulos e **Pausar animações**), a linha compacta `ThemeChoice` com as três opções só em ícone para o menu da conta e o botão `MotionToggle`, que vira uma linha de menu.

**[ui/common/](../../services/frontend/src/ui/common/)**

- [brand.tsx](../../services/frontend/src/ui/common/brand.tsx) — Compõe a marca do Atlas utilizada nas barras: o símbolo e o nome “Atlas”, anunciados como “Atlas de estudos, início”.
- [index.ts](../../services/frontend/src/ui/common/index.ts) — Expõe a marca, a trilha de navegação e a tela de conteúdo indisponível.
- [keys.ts](../../services/frontend/src/ui/common/keys.ts) — Gera chaves React estáveis para listas e distingue ocorrências repetidas com o mesmo conteúdo.
- [mark.tsx](../../services/frontend/src/ui/common/mark.tsx) — Desenha o símbolo vetorial da marca, um A branco sobre o quadrado azul de caneta cortado por um traço de marca-texto, usado pelo componente `Brand` e pelo favicon.
- [message.tsx](../../services/frontend/src/ui/common/message.tsx) — Apresenta os estados de endereço inexistente ou conteúdo indisponível com a trilha da seção, a faixa de erro e os caminhos de `~/ui/page` para continuar.

**[ui/content/](../../services/frontend/src/ui/content/)**

- [index.ts](../../services/frontend/src/ui/content/index.ts) — Expõe `RichText` como entrada para apresentar material editorial estruturado.
- [inline.ts](../../services/frontend/src/ui/content/inline.ts) — Converte marcações editoriais de negrito, itálico, sublinhado e índices em elementos de texto.
- [objects.tsx](../../services/frontend/src/ui/content/objects.tsx) — Renderiza tabelas e mídias dos blocos de conteúdo, com legenda e endereço apropriados.
- [prose.tsx](../../services/frontend/src/ui/content/prose.tsx) — Omite os delimitadores de anotação interlinear e escolhe texto simples, Markdown ou fórmulas conforme a notação recebida.
- [rich.tsx](../../services/frontend/src/ui/content/rich.tsx) — Transforma blocos de conteúdo em títulos, listas, destaques, tabelas e imagens.

**[ui/elements/](../../services/frontend/src/ui/elements/)**

- [art.tsx](../../services/frontend/src/ui/elements/art.tsx) — Mostra ilustrações decorativas e retira as que falham, inclusive em listagens de HTML estático.
- [blocks.tsx](../../services/frontend/src/ui/elements/blocks.tsx) — Fornece painéis, estados vazios e botões com retorno de pressão. O resumo de painel mantém o retorno visual após a ativação por teclado, mouse ou toque.
- [icons.tsx](../../services/frontend/src/ui/elements/icons.tsx) — Oferece o componente único `Icon`, que desenha em SVG o ícone do vocabulário compartilhado no tamanho pedido, com `currentColor`, oculto dos leitores de tela ou anunciado como imagem quando recebe `label`. Nomes desconhecidos usam o livro aberto.
- [index.ts](../../services/frontend/src/ui/elements/index.ts) — Expõe os componentes de página, a ilustração, os ícones e o aviso compartilhado.

**[ui/emblem/](../../services/frontend/src/ui/emblem/)**

- [index.ts](../../services/frontend/src/ui/emblem/index.ts) — Expõe o ícone de categorias e disciplinas, a escolha entre as opções recebidas, a leitura do formato da API e as ilhas das listagens estáticas.
- [model.ts](../../services/frontend/src/ui/emblem/model.ts) — Valida o ícone recebido da API, escolhe a primeira opção válida com o livro como ícone neutro e monta o endereço codificado da imagem própria.
- [view.tsx](../../services/frontend/src/ui/emblem/view.tsx) — Desenha o ícone numa caixa quadrada: um objeto 3D parado com o nome em português ou uma imagem própria com o texto alternativo, ambos decorativos quando o texto ao lado já nomeia o item. Com `variant="glyph"`, a caixa vira um ladrilho compacto e o traço de ícone ocupa 60% dela, como 24 px numa caixa de 40 px.
- [listing.ts](../../services/frontend/src/ui/emblem/listing.ts) — Encontra os ícones 3D do HTML de uma listagem sem hidratação e prepara a cena de cada um para ser hidratada no próprio lugar, com o traço de ícone quando a caixa traz `data-variant="glyph"`.

**[ui/about/](../../services/frontend/src/ui/about/)**

- [index.ts](../../services/frontend/src/ui/about/index.ts) — Expõe o menu **Mais** do pé do menu lateral.
- [more.tsx](../../services/frontend/src/ui/about/more.tsx) — Abre para cima, pela Popover API e também sem JavaScript, o menu **Mais** com **Créditos das artes**, que leva à seção Sobre o Atlas do Início, **Documentação da API** e, nas instalações abertas, **Acesso da equipe**. No trilho, resta o ícone com a dica.

**[ui/glyphs/](../../services/frontend/src/ui/glyphs/)**

- [index.ts](../../services/frontend/src/ui/glyphs/index.ts) — Reúne por nome os desenhos vetoriais de todos os ícones da interface, define o tipo `Glyph` (grade e caminhos) e devolve o livro aberto para nomes desconhecidos.
- [access.ts](../../services/frontend/src/ui/glyphs/access.ts) — Guarda os ícones de acesso do IBM Carbon: cadeado, chave, escudo, conta, pessoa, inscrição, entrada, saída, e-mail, arroba, telefone, visibilidade e ajustes.
- [actions.ts](../../services/frontend/src/ui/glyphs/actions.ts) — Guarda as setas, divisas, sinais, marcas de conclusão, busca, menu, ajuste, envio, download, atualização, sincronização, sorteio, lixeira, cópia, filtro, link e reticências.
- [sections.ts](../../services/frontend/src/ui/glyphs/sections.ts) — Guarda os ícones das seções e dos materiais: início, aulas, questões, redações, provas, treinos, caderno, aparelhos, livro, notas, arquivos, marcadores, calendário e lista.
- [status.ts](../../services/frontend/src/ui/glyphs/status.ts) — Guarda os ícones de informação, alerta, erro, ajuda, sucesso, estado vazio, estrela, relógio, tempo livre, histórico, bússola, bandeira, sem conexão, os temas claro, escuro e do sistema, a aparência e a pausa.

**[ui/header/](../../services/frontend/src/ui/header/)**

- [index.ts](../../services/frontend/src/ui/header/index.ts) — Expõe a barra superior, o menu lateral, os atalhos, a ordem e os nomes das seções, o comportamento do menu e da gaveta e a observação da conexão.

**[ui/header/motion/](../../services/frontend/src/ui/header/motion/)**

- [index.ts](../../services/frontend/src/ui/header/motion/index.ts) — Expõe o comportamento da gaveta, da busca do celular, do menu lateral e da saída da conta executado no navegador.
- [menu.ts](../../services/frontend/src/ui/header/motion/menu.ts) — Leva o foco à página aberta da gaveta de seções, sem abrir o teclado, e ao campo da busca do celular quando abrem e as fecha ao voltar pelo histórico e ao alargar a tela. Escape, o toque fora e a devolução do foco vêm da Popover API.
- [side.ts](../../services/frontend/src/ui/header/motion/side.ts) — Recolhe e expande o menu lateral pelo botão **Recolher menu**, mantém `aria-expanded`, grava a escolha no cookie `atlas_menu` lido pelo Worker e num espelho local e acompanha outras abas.
- [signout.ts](../../services/frontend/src/ui/header/motion/signout.ts) — Encerra a sessão pelo item **Sair** do menu da conta e leva à tela de entrada. Sem JavaScript, o item leva à página **Minha conta**, que também oferece a saída.

**[ui/header/order/](../../services/frontend/src/ui/header/order/)**

- [index.ts](../../services/frontend/src/ui/header/order/index.ts) — Expõe o mapa de destinos da navegação e a ordem das páginas.
- [sections.ts](../../services/frontend/src/ui/header/order/sections.ts) — Define as seções do menu lateral e suas subpáginas (Provas e Treinos), as ferramentas do caderno, os atalhos pessoais, o nome canônico de cada página de seção, usado no caminho das páginas de erro e no título do documento, e a escolha do destino mais específico para um endereço. Também encontra a seção aberta a partir do endereço.
- [travel.ts](../../services/frontend/src/ui/header/order/travel.ts) — Ordena as seções e os atalhos para a direção da chegada das páginas, reconhece as páginas de seção e devolve a seção de um endereço para o caminho das páginas de erro.

**[ui/header/status/](../../services/frontend/src/ui/header/status/)**

- [index.ts](../../services/frontend/src/ui/header/status/index.ts) — Expõe a observação da conexão do aparelho e o aviso do estado da sincronização.
- [sync.ts](../../services/frontend/src/ui/header/status/sync.ts) — Define o evento `atlas-sync`, que o caderno dispara com o tom e o texto do estado da sincronização por `announceSync`, e mostra esse texto na nota do menu da conta.
- [watch.ts](../../services/frontend/src/ui/header/status/watch.ts) — Marca a raiz do documento com `data-offline` quando o navegador perde a conexão e remove a marca ao reconectar.

**[ui/header/side/](../../services/frontend/src/ui/header/side/)**

- [index.ts](../../services/frontend/src/ui/header/side/index.ts) — Expõe o menu lateral, a linha da conta e o tipo de quem está vendo a página.
- [side.tsx](../../services/frontend/src/ui/header/side/side.tsx) — Desenha o menu lateral `#secoes`, uma coluna da altura da tela sob a barra com a área rolável no alto (as seções e o grupo **Seu caderno**, ou o menu de configurações da página) e o pé fixo com a conta. No celular, o mesmo elemento vira a gaveta da Popover API.
- [sections.tsx](../../services/frontend/src/ui/header/side/sections.tsx) — Lista as seções com as subpáginas de Provas e Treinos, o botão de subseções e a marca na página aberta, e oferece o link de seção reutilizado pelo grupo **Seu caderno**.
- [account.tsx](../../services/frontend/src/ui/header/side/account.tsx) — Mostra a conta no pé do menu, como no Replit: avatar com a inicial, nome com reticências e a engrenagem das configurações. A linha abre para cima o menu da conta com **Minha conta**, **Área editorial** para a equipe, **Aparência**, **Pausar animações**, o estado da sincronização e **Sair**. No trilho, resta o avatar.
- [foot.tsx](../../services/frontend/src/ui/header/side/foot.tsx) — Oferece no pé do menu, para quem visita uma instalação aberta, uma linha discreta com o avatar genérico e **Entrar**, nas proporções da linha da conta, e o link **Criar conta** com o cadastro aberto; reúne ainda o avatar e o link de menu usados pela conta.

**[ui/header/view/](../../services/frontend/src/ui/header/view/)**

- [index.ts](../../services/frontend/src/ui/header/view/index.ts) — Expõe a barra superior, os atalhos, a conexão e as preferências.
- [header.tsx](../../services/frontend/src/ui/header/view/header.tsx) — Compõe a barra superior fixa do painel: **Menu lateral** no computador ou **Menu** no celular, a marca, a busca interativa centralizada, a lupa que abre a busca no celular, os atalhos pessoais, o aviso de falta de conexão e, só para quem não entrou, **Aparência**. A conta fica no pé do menu lateral, que vem logo depois e recebe o menu de configurações da página quando há um. O mesmo módulo expõe `PublicBar`, a barra das instalações protegidas sem sessão, com a marca por extenso, os atalhos de texto, **Aparência** e, fora das telas de entrada e cadastro, **Criar conta** quando o cadastro está aberto e **Entrar**.
- [links.tsx](../../services/frontend/src/ui/header/view/links.tsx) — Renderiza **Meu caderno** e **Entrar** como atalhos com nome acessível, dica e estado atual.
- [status.tsx](../../services/frontend/src/ui/header/view/status.tsx) — Mostra o aviso **Sem conexão** na barra, com ícone, rótulo e explicação para leitores de tela, apenas quando a raiz recebe `data-offline`, e abre o painel **Aparência** pelo botão da barra.

**[ui/session/](../../services/frontend/src/ui/session/)**

- [index.ts](../../services/frontend/src/ui/session/index.ts) — Expõe o sinal de sessão compartilhado pelas áreas.
- [session.ts](../../services/frontend/src/ui/session/session.ts) — Classifica a sessão em `student`, `staff` ou `none` para o atributo `data-session` da raiz, responde `signedIn()` no navegador e oferece `useSession`, que acompanha o evento `atlas-session`.

**[ui/motion/](../../services/frontend/src/ui/motion/)

- [index.ts](../../services/frontend/src/ui/motion/index.ts) — Expõe os auxiliares de movimento compartilhados pelas áreas.
- [size.ts](../../services/frontend/src/ui/motion/size.ts) — `animateSize` e `useAnimatedSize` animam a altura de um contêiner cujo conteúdo muda, partindo da altura atual quando outra animação está em curso, e `reducedMotion` consulta a preferência.
- [flip.ts](../../services/frontend/src/ui/motion/flip.ts) — `flip` mede os elementos antes e depois de uma mudança e os desliza da posição anterior até a nova, cancelando o deslizamento anterior.
- [exit.ts](../../services/frontend/src/ui/motion/exit.ts) — `afterMotion` espera as animações finitas do próprio elemento e de seus pseudoelementos, sem esperar as dos descendentes, como um aviso dentro de uma janela, e `useExit` mantém o elemento montado com `closing` até a saída terminar.
- [swap.ts](../../services/frontend/src/ui/motion/swap.ts) — `swapView` troca um conteúdo dentro de uma View Transition do tipo `atlas-swap`, com esmaecimento sem esticar a imagem, e aplica a mudança de imediato sem suporte ou com movimento reduzido.

**[ui/interaction/](../../services/frontend/src/ui/interaction/)**

- [index.ts](../../services/frontend/src/ui/interaction/index.ts) — Expõe o ajuste animado dos botões de conclusão, o anel de foco animado e a leitura dos tokens de movimento.
- [focus.ts](../../services/frontend/src/ui/interaction/focus.ts) — Liga, a partir de `entryMotion`, o anel de foco que aparece inteiro no primeiro quadro e afina de 4 para 2 px em `--duration-quick`. Com movimento reduzido ou sem contorno, nada anima.
- [resize.ts](../../services/frontend/src/ui/interaction/resize.ts) — Mede a largura antes e depois da mudança de estado e respeita a preferência por movimento reduzido.
- [tokens.ts](../../services/frontend/src/ui/interaction/tokens.ts) — Lê as durações e curvas de movimento dos tokens com uma única regra de valor ausente.

**[ui/media/](../../services/frontend/src/ui/media/)**

- [address.ts](../../services/frontend/src/ui/media/address.ts) — Normaliza endereços locais de mídia e resolve fontes de imagem aceitas pela interface.
- [credits.ts](../../services/frontend/src/ui/media/credits.ts) — Centraliza a autoria das ilustrações e o endereço das obras e licenças.
- [dimensions.ts](../../services/frontend/src/ui/media/dimensions.ts) — Associa as dimensões fornecidas pelo catálogo às imagens dos materiais para reservar o espaço da figura antes do carregamento.
- [index.ts](../../services/frontend/src/ui/media/index.ts) — Expõe as dimensões das figuras do catálogo e a seleção de endereços de imagem aceitos pela interface.

**[ui/notifications/](../../services/frontend/src/ui/notifications/)**

- [index.tsx](../../services/frontend/src/ui/notifications/index.tsx) — Anuncia cada mensagem no formulário e exibe seu cartão na pilha de avisos.
- [card.tsx](../../services/frontend/src/ui/notifications/card.tsx) — Mostra o tom do aviso, controla o fechamento automático e devolve o foco ao controle anterior no fechamento manual.
- [notice.ts](../../services/frontend/src/ui/notifications/notice.ts) — Acompanha a mensagem até o fim da saída e descarta avisos ao restaurar uma página do histórico.
- [stack.ts](../../services/frontend/src/ui/notifications/stack.ts) — Mantém os avisos na camada do diálogo ativo e os recoloca na página quando o diálogo sai.

**[ui/page/](../../services/frontend/src/ui/page/)**

- [index.ts](../../services/frontend/src/ui/page/index.ts) — Expõe a trilha, a faixa de título compartilhada das páginas e a lista de caminhos das páginas de erro.
- [crumb.tsx](../../services/frontend/src/ui/page/crumb.tsx) — Monta a trilha "Caminho da página" a partir de Início com os passos recebidos. Cada passo com endereço vira link, e o último sem endereço recebe `aria-current="page"`.
- [header.tsx](../../services/frontend/src/ui/page/header.tsx) — Compõe a faixa de título com sinal de área, rótulo, título, descrição, ações e arte, que permanece visível no celular quando é capa. Aceita `art` para usar um componente no lugar da ilustração, `badge` para um ícone acima do rótulo e `titleId` e `focusable` para que o título já venha do servidor com identificador e foco programático.
- [ways.tsx](../../services/frontend/src/ui/page/ways.tsx) — Lista os caminhos para continuar das páginas de erro como linhas do painel `.board`, com ícone, título, descrição e seta.

**[ui/practice/](../../services/frontend/src/ui/practice/)**

- [index.ts](../../services/frontend/src/ui/practice/index.ts) — Expõe cabeçalhos, moldura de página, leitura de blocos, paginação e componentes de listagem compartilhados na prática e na oficina.

**[ui/practice/heading/](../../services/frontend/src/ui/practice/heading/)**

- [index.ts](../../services/frontend/src/ui/practice/heading/index.ts) — Expõe o título das seções de prática.
- [titles.tsx](../../services/frontend/src/ui/practice/heading/titles.tsx) — Apresenta o título das seções de prática com o detalhe opcional.

**[ui/practice/layout/](../../services/frontend/src/ui/practice/layout/)**

- [frame.tsx](../../services/frontend/src/ui/practice/layout/frame.tsx) — Compõe a moldura das páginas de prática com o caminho da página e a área da seção, a abertura `pr-banner` com o `PageHeader` compartilhado e os links para fontes externas.
- [index.ts](../../services/frontend/src/ui/practice/layout/index.ts) — Expõe a moldura de prática e os formatadores de títulos, contagens, endereços e resumos.
- [text.ts](../../services/frontend/src/ui/practice/layout/text.ts) — Formata rótulos de dificuldade e formato e contagens, valida endereços externos e cria os endereços de cadernos e resumos de enunciados. Os nomes das áreas vêm das categorias da API.

**[ui/practice/listing/](../../services/frontend/src/ui/practice/listing/)**

- [fields.tsx](../../services/frontend/src/ui/practice/listing/fields.tsx) — Apresenta campos e seletores de filtro e conduz o envio da consulta de listagem.
- [badge.tsx](../../services/frontend/src/ui/practice/listing/badge.tsx) — Mostra a etiqueta de dificuldade com barras pixeladas, tom do estado e nome acessível.
- [index.ts](../../services/frontend/src/ui/practice/listing/index.ts) — Expõe os controles de filtro, a paginação e a etiqueta de dificuldade das listas de prática.
- [pages.tsx](../../services/frontend/src/ui/practice/listing/pages.tsx) — Produz os controles de página anterior e seguinte mantendo os parâmetros da consulta.

**[ui/practice/reading/](../../services/frontend/src/ui/practice/reading/)**

- [blocks.tsx](../../services/frontend/src/ui/practice/reading/blocks.tsx) — Agrupa parágrafos, citações e subitens para apresentar materiais dentro de questões, simulados e redações.
- [figure.tsx](../../services/frontend/src/ui/practice/reading/figure.tsx) — Apresenta citações e textos de apoio como figuras com a fonte ou a atribuição na legenda.
- [index.ts](../../services/frontend/src/ui/practice/reading/index.ts) — Expõe a leitura de blocos, a legenda de fonte e o contrato dos blocos de conteúdo.
- [structure.ts](../../services/frontend/src/ui/practice/reading/structure.ts) — Descreve a estrutura dos blocos de apoio, incluindo mídia, atribuição, fonte e subitens.

**[ui/scene/](../../services/frontend/src/ui/scene/)**

- [index.ts](../../services/frontend/src/ui/scene/index.ts) — Expõe o componente `Scene`, as chaves `models` com os nomes `labels` em português, a validação `isModel` e os tipos `Model`, `Preset` e `Variant`, sem incluir o renderizador no módulo da página.

**[ui/scene/view/](../../services/frontend/src/ui/scene/view/)**

- [index.ts](../../services/frontend/src/ui/scene/view/index.ts) — Expõe o componente das cenas.
- [scene.tsx](../../services/frontend/src/ui/scene/view/scene.tsx) — Renderiza no servidor a caixa de `--scene-size` com a proporção de `width` e `height`, o canvas no tamanho da caixa e os atributos das escolhas. Sem `label`, a caixa fica oculta dos leitores de tela; com `label`, vira uma imagem nomeada.
- [settings.ts](../../services/frontend/src/ui/scene/view/settings.ts) — Resolve os padrões de cada predefinição, inclusive a sombra hachurada da abertura e dos ícones parados e o traço de ícone, sempre parado e sem sombra, e grava as escolhas em atributos `data-` usados pelas folhas de estilo e pelos testes.
- [loader.ts](../../services/frontend/src/ui/scene/view/loader.ts) — Espera a cena entrar na tela e o navegador ficar ocioso para importar o renderizador uma única vez, impede ativações duplicadas do mesmo canvas e mantém a caixa vazia quando o módulo, o `IntersectionObserver` ou o `ResizeObserver` faltam.

**[ui/scene/presets/](../../services/frontend/src/ui/scene/presets/)**

- [index.ts](../../services/frontend/src/ui/scene/presets/index.ts) — Expõe as chaves dos objetos, os nomes em português e a família de cada chave.
- [shelf.ts](../../services/frontend/src/ui/scene/presets/shelf.ts) — Lista as 26 chaves gravadas pelo acervo, em ordem fixa, e indica o módulo que constrói cada uma. Uma chave publicada nunca muda de nome nem sai da lista.
- [labels.ts](../../services/frontend/src/ui/scene/presets/labels.ts) — Dá a cada chave um nome em português para seletores e textos alternativos, num objeto literal que o empacotador descarta das páginas que não o usam.

**[ui/scene/render/](../../services/frontend/src/ui/scene/render/)**

- [index.ts](../../services/frontend/src/ui/scene/render/index.ts) — Entrada do módulo carregado sob demanda. Valida a chave, carrega a malha e os traços, calcula a sombra de contato e entrega a cena animada ao relógio ou o ícone parado ao estúdio, devolvendo a liberação.
- [clock.ts](../../services/frontend/src/ui/scene/render/clock.ts) — Conduz um único laço de quadros para as cenas animadas, pausa as que saem da tela e a aba oculta e, com movimento reduzido ou com `data-motion="paused"` no documento, observado por um único `MutationObserver`, desenha um só quadro parado na pose em que a cena estava, sem salto ao pausar nem ao retomar.
- [stage.ts](../../services/frontend/src/ui/scene/render/stage.ts) — Mantém o contexto WebGL de uma cena animada, ajusta a resolução à caixa e à densidade da tela com um `ResizeObserver`, relê as cores quando o tema muda, revela o canvas depois do primeiro quadro e refaz os recursos quando o contexto perdido é restaurado.
- [studio.ts](../../services/frontend/src/ui/scene/render/studio.ts) — Desenha os ícones parados num único contexto fora da tela com pelo menos o dobro de pixels, transfere cada quadro para o canvas do ícone em lotes de até 8 ms, redesenha os ícones montados quando o tema muda e libera o contexto depois de dois segundos ociosos.
- [raster.ts](../../services/frontend/src/ui/scene/render/raster.ts) — Calcula a resolução pela caixa e pela densidade da tela, limitada a 1,6 milhão de pixels, monta a câmera e o estilo de cada quadro e entrega o quadro ao canvas visível.

**[ui/scene/gpu/](../../services/frontend/src/ui/scene/gpu/)**

- [index.ts](../../services/frontend/src/ui/scene/gpu/index.ts) — Expõe o contexto WebGL, o contexto compartilhado dos ícones parados, o pipeline e a montagem dos traços.
- [pipeline.ts](../../services/frontend/src/ui/scene/gpu/pipeline.ts) — Abre o contexto com antisserrilhamento e transparência, abre o contexto compartilhado dos ícones parados fora da tela e com estêncil e compõe, a cada quadro, a sombra hachurada, os corpos, o contorno e os traços de tinta.
- [bodies.ts](../../services/frontend/src/ui/scene/gpu/bodies.ts) — Desenha o preenchimento em papel com hachuras, a sombra de contato e o contorno por casco invertido com largura constante na tela, afastado em profundidade para não atravessar faces finas. No traço de ícone, monocromático, as faces ficam transparentes, o elemento de destaque recebe um tom claro da cor do traço e o estêncil limita o contorno à silhueta externa e aos vãos.
- [strokes.ts](../../services/frontend/src/ui/scene/gpu/strokes.ts) — Transforma cada aresta e linha de detalhe em quatro cantos com largura constante na tela, esconde os traços cobertos pelo objeto e omite os traços mais leves que o limite do estilo, como os detalhes finos dos ícones pequenos e as arestas das peças secundárias no traço de ícone.
- [program.ts](../../services/frontend/src/ui/scene/gpu/program.ts) — Compila e liga um programa, acompanha a compilação paralela quando o navegador a oferece e liga os atributos do buffer de cada passagem.

**[ui/scene/glsl/](../../services/frontend/src/ui/scene/glsl/)**

- [index.ts](../../services/frontend/src/ui/scene/glsl/index.ts) — Monta os shaders GLSL ES 1.0 e liga as derivadas que suavizam as hachuras quando o navegador oferece a extensão.
- [vertex.ts](../../services/frontend/src/ui/scene/glsl/vertex.ts) — Define os atributos e os uniformes dos corpos e o vertex shader, que lê o tom e os acabamentos de cada material e expande o contorno na direção da normal média de cada vértice.
- [surface.ts](../../services/frontend/src/ui/scene/glsl/surface.ts) — Define a luz vinda de cima e da esquerda, a rampa de três tons, as hachuras simples e cruzadas presas ao objeto, a sombra hachurada do chão, o contorno em tinta e, no traço de ícone, as faces transparentes com o destaque num tom claro da cor do traço.
- [stroke.ts](../../services/frontend/src/ui/scene/glsl/stroke.ts) — Define os shaders dos traços de tinta, com largura em pixels e um pequeno avanço na direção da câmera para que as arestas visíveis apareçam sobre as faces.

**[ui/scene/camera/](../../services/frontend/src/ui/scene/camera/)**

- [index.ts](../../services/frontend/src/ui/scene/camera/index.ts) — Expõe a câmera, o enquadramento e a nuvem de pontos usada para medir o objeto.
- [lens.ts](../../services/frontend/src/ui/scene/camera/lens.ts) — Monta a câmera de cada predefinição e devolve a matriz, o olho e a escala da projeção usada para medir hachuras e traços.
- [sweep.ts](../../services/frontend/src/ui/scene/camera/sweep.ts) — Reúne os vértices, os traços e a borda da sombra na pose parada ou em toda a volta da abertura, inclinados pela elevação da câmera.
- [fit.ts](../../services/frontend/src/ui/scene/camera/fit.ts) — Ajusta distância e deslocamento da câmera até a projeção ocupar 78% da caixa, com 11% de margem em cada lado, centraliza o desenho e desce a abertura um pouco abaixo do centro.
- [cover.ts](../../services/frontend/src/ui/scene/camera/cover.ts) — Rasteriza a silhueta numa grade de 24 × 24 e afasta os objetos cheios para que todos os ícones pareçam do mesmo tamanho.

**[ui/scene/motion/](../../services/frontend/src/ui/scene/motion/)**

- [index.ts](../../services/frontend/src/ui/scene/motion/index.ts) — Expõe a composição de matrizes, a coreografia, as predefinições e as regras de agenda.
- [policy.ts](../../services/frontend/src/ui/scene/motion/policy.ts) — Define o contrato das cenas agendadas e decide quando um quadro vence no limite de 30 por segundo, quanto o tempo avança depois de uma pausa e quando a pausa global ou o movimento reduzido pedem um quadro parado.
- [rig.ts](../../services/frontend/src/ui/scene/motion/rig.ts) — Resolve as predefinições `band`, `hero`, de ícone parado e de traço de ícone, este mais frontal e com 82% da caixa, em campo de visão, elevação, distância, giro, balanço, órbitas, chão e regra de enquadramento.
- [orbit.ts](../../services/frontend/src/ui/scene/motion/orbit.ts) — Calcula, sem alocar memória a cada quadro, o giro e o balanço do objeto principal e, na faixa, as órbitas das quatro cópias menores e mais escuras.
- [matrix.ts](../../services/frontend/src/ui/scene/motion/matrix.ts) — Compõe matrizes de pose, perspectiva com proporção e produtos de matrizes.

**[ui/scene/geometry/](../../services/frontend/src/ui/scene/geometry/)**

- [index.ts](../../services/frontend/src/ui/scene/geometry/index.ts) — Expõe a malha, os formatos de vértice e de traço, o ponto mais baixo e o posicionamento relativo de peças.
- [mesh.ts](../../services/frontend/src/ui/scene/geometry/mesh.ts) — Acumula as peças com posição, normal e material, registra linhas de detalhe com peso e, ao fechar cada peça, extrai as arestas de tinta e as normais do contorno.
- [edges.ts](../../services/frontend/src/ui/scene/geometry/edges.ts) — Marca como aresta de tinta as dobras acima de 32°, as bordas abertas e as divisas entre materiais, dá peso menor às arestas das peças secundárias e calcula a normal média ponderada pelo ângulo de cada vértice da peça.
- [space.ts](../../services/frontend/src/ui/scene/geometry/space.ts) — Compõe o referencial de cada peça, gira normais com a escala inversa, calcula a normal de cada face e o ângulo de cada canto e posiciona pontos num referencial girado e inclinado.
- [bounds.ts](../../services/frontend/src/ui/scene/geometry/bounds.ts) — Centraliza a malha e os traços pela caixa envolvente e os inscreve na esfera unitária.

**[ui/scene/solids/](../../services/frontend/src/ui/scene/solids/)**

- [index.ts](../../services/frontend/src/ui/scene/solids/index.ts) — Expõe os sólidos usados pelos modelos.
- [cube.ts](../../services/frontend/src/ui/scene/solids/cube.ts) — Gera caixas de arestas vivas e o bloco de folhas com três linhas finas em cada borda.
- [lathe.ts](../../services/frontend/src/ui/scene/solids/lathe.ts) — Gera sólidos de revolução em qualquer eixo, com normais suaves nas curvas e quinas vivas nas dobras do perfil.
- [ring.ts](../../services/frontend/src/ui/scene/solids/ring.ts) — Gera anéis, tubos em arco e o perfil de lombada usado pelos livros.
- [sphere.ts](../../services/frontend/src/ui/scene/solids/sphere.ts) — Subdivide o icosaedro com normais suaves, escolhe o material de cada face pela direção do seu centro e expõe as doze direções dos vértices.

**[ui/scene/pen/](../../services/frontend/src/ui/scene/pen/)**

- [index.ts](../../services/frontend/src/ui/scene/pen/index.ts) — Expõe o estilo do desenho.
- [style.ts](../../services/frontend/src/ui/scene/pen/style.ts) — Escolhe, pelo tamanho da caixa, a espessura do contorno e dos traços internos, a distância entre as hachuras, a hachura cruzada e o peso mínimo dos traços. O traço de ícone usa contorno de 1 a 1,5 px, de 20 a 32 px, traços internos a 70% do contorno e só as arestas de peso 1.

**[ui/scene/floor/](../../services/frontend/src/ui/scene/floor/)**

- [index.ts](../../services/frontend/src/ui/scene/floor/index.ts) — Expõe a sombra de contato e o plano do chão.
- [contact.ts](../../services/frontend/src/ui/scene/floor/contact.ts) — Mede a base do objeto na pose parada ou em toda a volta, posiciona a sombra hachurada um pouco para a direita e para trás, longe da luz, e acrescenta o plano do chão ao buffer.

**[ui/scene/models/](../../services/frontend/src/ui/scene/models/)**

- [index.ts](../../services/frontend/src/ui/scene/models/index.ts) — Expõe a construção das malhas.
- [catalog.ts](../../services/frontend/src/ui/scene/models/catalog.ts) — Importa sob demanda a família de cada chave, constrói a malha e os traços normalizados e os guarda para as cenas seguintes da página.

**[ui/scene/desk/](../../services/frontend/src/ui/scene/desk/)**

- [index.ts](../../services/frontend/src/ui/scene/desk/index.ts) — Entrada da família de materiais de estudo, carregada em módulo próprio.
- [paper.ts](../../services/frontend/src/ui/scene/desk/paper.ts) — Desenha o livro de capa dura com faixas na lombada, etiqueta e fita e o caderno de espiral com elástico, com a capa no tom claro do destaque.
- [stack.ts](../../services/frontend/src/ui/scene/desk/stack.ts) — Desenha a pilha da abertura: três livros fechados com linhas nas bordas das folhas, um deles no tom do destaque, e um livro aberto com folhas em leque.
- [sheets.ts](../../services/frontend/src/ui/scene/desk/sheets.ts) — Desenha as folhas de prova em leque e a prancheta, com cabeçalho, linhas de tinta e marcas de acerto no destaque.
- [school.ts](../../services/frontend/src/ui/scene/desk/school.ts) — Desenha o capelo com borla no destaque e a calculadora com visor e uma tecla em destaque.

**[ui/scene/kit/](../../services/frontend/src/ui/scene/kit/)**

- [index.ts](../../services/frontend/src/ui/scene/kit/index.ts) — Entrada da família de ferramentas e aparelhos, carregada em módulo próprio.
- [tools.ts](../../services/frontend/src/ui/scene/kit/tools.ts) — Desenha o lápis sextavado com anéis na ponteira, a lupa com reflexos, o cadeado e a engrenagem.
- [round.ts](../../services/frontend/src/ui/scene/kit/round.ts) — Desenha o cronômetro com mostrador limpo, ponteiros e coroa e o alvo de anéis concêntricos com um dardo cravado.
- [devices.ts](../../services/frontend/src/ui/scene/kit/devices.ts) — Desenha o computador portátil com teclado em linhas, o celular e os balões de fala.

**[ui/scene/world/](../../services/frontend/src/ui/scene/world/)**

- [index.ts](../../services/frontend/src/ui/scene/world/index.ts) — Entrada da família de ciências e sociedade, carregada em módulo próprio.
- [globe.ts](../../services/frontend/src/ui/scene/world/globe.ts) — Desenha o globo com continentes no tom do destaque, equador e meridianos em tinta, meridiano inclinado e base.
- [science.ts](../../services/frontend/src/ui/scene/world/science.ts) — Desenha o frasco com líquido no destaque e bolhas, o ímã em ferradura e a lâmpada com raios em traço.
- [nature.ts](../../services/frontend/src/ui/scene/world/nature.ts) — Desenha a planta com nervuras, a bola de futebol com gomos pelos vértices do icosaedro e a paleta de pintura.
- [civics.ts](../../services/frontend/src/ui/scene/world/civics.ts) — Desenha o templo de colunas, a balança de pratos e a placa de direção.

**[ui/scene/palette/](../../services/frontend/src/ui/scene/palette/)**

- [index.ts](../../services/frontend/src/ui/scene/palette/index.ts) — Expõe os tons, os acabamentos, a leitura dos tokens e a observação do tema.
- [tone.ts](../../services/frontend/src/ui/scene/palette/tone.ts) — Define os tons papel, aguada, tinta, destaque e tom claro, os acabamentos com e sem hachura e a marca das peças secundárias, que o traço de ícone omite.
- [color.ts](../../services/frontend/src/ui/scene/palette/color.ts) — Converte `--scene-paper`, `--scene-wash`, `--scene-ink`, `--scene-area` e `--scene-tint` lidos em hexadecimal, `rgb()` ou `color(srgb)` na paleta do shader.
- [probe.ts](../../services/frontend/src/ui/scene/palette/probe.ts) — Resolve os tokens num elemento temporário dentro da cena, para que `light-dark()` e `color-mix()` cheguem ao shader já calculados no tema e na área da página.
- [scheme.ts](../../services/frontend/src/ui/scene/palette/scheme.ts) — Avisa as cenas quando `data-theme` ou a preferência de cor do sistema mudam, com um único `MutationObserver`.

**[ui/text/](../../services/frontend/src/ui/text/)**

- [deferred.ts](../../services/frontend/src/ui/text/deferred.ts) — Carrega os renderizadores de Markdown e notação matemática sob demanda no cliente.
- [excerpt.ts](../../services/frontend/src/ui/text/excerpt.ts) — Recorta o texto para criar uma prévia, respeitando os limites de tamanho e de sentença.
- [formats.tsx](../../services/frontend/src/ui/text/formats.tsx) — Configura a leitura de notação matemática em Markdown e sua renderização com KaTeX.
- [index.ts](../../services/frontend/src/ui/text/index.ts) — Expõe `excerpt` para gerar resumos dos materiais sem carregar os renderizadores ricos.
- [markdown.tsx](../../services/frontend/src/ui/text/markdown.tsx) — Configura o Markdown com extensões de tabelas e marcações editoriais e adapta a saída ao contexto compacto.

</details>
