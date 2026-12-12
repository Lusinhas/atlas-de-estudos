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
- [Caderno da conta](#features-notebook)
- [Estudo sem rede](#features-offline)
- [Rotas e transporte de prática](#features-practice)
- [Banco e resolução de questões](#features-questions)
- [Leitor de aulas](#features-reading)
- [Busca no acervo](#features-search)
- [Simulados](#features-simulations)
- [Biblioteca e cursos](#features-study)
- [Treinos e desafios](#features-training)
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
- [assets.ts](../../services/frontend/src/application/access/assets.ts) — Consulta a política antes de servir a interface Swagger ou o Service Worker do leitor sem rede, que fica fechado só nas instalações protegidas.
- [headers.ts](../../services/frontend/src/application/access/headers.ts) — Filtra os cookies encaminhados conforme o domínio estudantil ou editorial e deixa passar o marcador `atlas_bookmark` do D1 em todo caminho da API.
- [session.ts](../../services/frontend/src/application/access/session.ts) — Exige sessão e cargo antes do SSR e responde aos redirecionamentos de acesso com cache privado. `editorialTeam` consulta `/api/admin/me` fora da área editorial e do leitor sem rede só quando o pedido traz o cookie da sessão editorial e não há sessão de estudante, e devolve o usuário da equipe; uma falha da consulta deixa a página sem a conta, sem derrubá-la.

**[application/client/](../../services/frontend/src/application/client/)**

- [app.tsx](../../services/frontend/src/application/client/app.tsx) — Monta a página com cabeçalho e conteúdo principal dentro da identidade do site, passa ao cabeçalho quem está vendo e o menu de configurações da página, ou abre o leitor independente com seu próprio conteúdo principal. Sem sessão de estudante, a conta que o menu de configurações traz, como a da sessão editorial própria, vale como quem entrou: a linha da conta mostra esse nome, e a barra deixa de oferecer **Entrar**, **Aparência** e **Acesso da equipe**. Fora da área editorial, essa conta vem de `team`, no estado da página, e o menu dela traz também **Área editorial**.
- [arrival.ts](../../services/frontend/src/application/client/arrival.ts) — Guarda com a marca de saída de `~/ui/navigation` os índices das seções de saída e chegada da mesma aba e informa à página nova de qual seção o visitante veio.
- [index.ts](../../services/frontend/src/application/client/index.ts) — Lê o estado inicial, adota a identidade do site para as raízes separadas, guarda o HTML dos trechos de leitura estáticos antes da hidratação e hidrata a busca das listagens ou a tela interativa da rota.
- [motion.ts](../../services/frontend/src/application/client/motion.ts) — Liga os movimentos compartilhados da página (marcas, a retomada das faixas de abas antes da primeira pintura, menu lateral, foco, a saída dos popovers, o recolhimento dos menus abertos antes da navegação, a dobra dos grupos do menu lateral na chegada, o painel das subseções no trilho, a contenção do foco nas folhas e menus, a aba atual à vista e o deslizamento até as caixas da mesma página), marca o conteúdo como ocupado durante a troca de documento, leva o foco ao conteúdo ao trocar de seção, aplica a subida de entrada quando não há View Transition e pula a transição entre páginas quando as animações estão pausadas.
- [view.ts](../../services/frontend/src/application/client/view.ts) — Seleciona o módulo de tela por seção e o carrega sob demanda durante a hidratação, e registra as ilhas das listagens servidas só em HTML, cada uma com o nome usado em `data-island` e o carregamento sob demanda do componente.

**[application/documentation/](../../services/frontend/src/application/documentation/)**

- [index.ts](../../services/frontend/src/application/documentation/index.ts) — Expõe a resposta da documentação da API para o Worker do frontend.

**[application/documentation/page/](../../services/frontend/src/application/documentation/page/)**

- [index.ts](../../services/frontend/src/application/documentation/page/index.ts) — Expõe a resposta que serve a página da documentação da API.
- [layout.tsx](../../services/frontend/src/application/documentation/page/layout.tsx) — Aplica ao Swagger local a barra com a marca configurada, o título com o nome do site, o favicon e o manifesto, o caminho, a faixa de título com o link do contrato OpenAPI e o menu lateral com a conta no pé, no tema que a pessoa escolheu no aparelho, com a mesma permissão de View Transitions e a mesma espera pelo conteúdo das outras páginas, para a troca animar nos dois sentidos.
- [page.ts](../../services/frontend/src/application/documentation/page/page.ts) — Serve a página do Swagger e seus arquivos locais em `/api/docs`, com política de conteúdo própria, que libera o manifesto da mesma origem, o tema lido do cookie de aparência e a identidade lida pelo cache do Worker.

**[application/documentation/viewer/](../../services/frontend/src/application/documentation/viewer/)**

- [index.ts](../../services/frontend/src/application/documentation/viewer/index.ts) — Entrada do navegador que inicializa o leitor Swagger com o contrato de mesma origem, execução desabilitada e consulta sem credenciais, troca o título fixo do contrato por “API do <nome do site>”, desliga o realce de sintaxe, feito para fundo escuro, para os exemplos ficarem em texto simples legível nos dois temas, aplica os complementos do leitor, traduz os rótulos e liga o painel **Aparência** da barra.
- [plugins.ts](../../services/frontend/src/application/documentation/viewer/plugins.ts) — Complementos do Swagger UI: escondem os botões de autorização, trocam as setas pelo desenho de 16 px do Atlas, girado meia volta quando o grupo está aberto, e rebaixam a `h2` o título do contrato OpenAPI 3.1, para o `h1` da página continuar único.
- [words.ts](../../services/frontend/src/application/documentation/viewer/words.ts) — Traduz para o português os rótulos, os textos de apoio e as dicas fixas do Swagger UI, como **Servidores**, **Esquemas**, **Parâmetros**, **Vínculos**, **Tipo** e **Abrir grupo**, e acompanha as partes que o leitor desenha depois, sem tocar nos nomes dos esquemas nem nos exemplos.

**[application/routing/](../../services/frontend/src/application/routing/)**

- [index.ts](../../services/frontend/src/application/routing/index.ts) — Reúne a seleção de rotas, o contrato de dados da página e a geração do título.
- [pages.ts](../../services/frontend/src/application/routing/pages.ts) — Associa cada domínio ao carregador e componente que atendem o caminho solicitado.
- [request.ts](../../services/frontend/src/application/routing/request.ts) — Define o estado inicial da página, com o nome de quem entrou para a linha da conta, o usuário da sessão editorial fora da área editorial (`team`) e a identidade do site, e calcula o título do documento para uma rota, com o título ou, na falta dele, o nome do registro aberto (aula, curso, trilha, proposta, modelo, prova, repertório ou atividade), terminado pelo nome completo configurado.
- [settings.ts](../../services/frontend/src/application/routing/settings.ts) — Registra, por prefixo de endereço, os menus de configurações que trocam as seções do menu lateral e lhes repassa os dados da página: em `/conta`, o menu da conta com os grupos da equipe ajustados ao cargo, em `/admin`, o menu da área editorial, e em `/caderno`, o menu do caderno.
- [section.ts](../../services/frontend/src/application/routing/section.ts) — Converte o primeiro segmento da URL no nome da seção e define a ordem das folhas de estilo, a pasta de cada uma (a folha `account` sai de `styles/identity/account/`) e quais delas cada seção carrega, com a base, a busca e as folhas de identidade e de fatores (`factors`) em todas as páginas, para que a janela de acesso abra estilizada em qualquer rota. Também identifica as listagens e os cadernos de prova que entregam os resultados inteiramente em HTML.

**[application/server/](../../services/frontend/src/application/server/)**

- [index.ts](../../services/frontend/src/application/server/index.ts) — Expõe o Worker do frontend.
- [load.ts](../../services/frontend/src/application/server/load.ts) — Resolve a rota no servidor, lê a identidade do site pelo cache do Worker ao mesmo tempo que a sessão e, para quem tem cookie de sessão de estudante fora do Início, das telas de conta, do leitor sem rede e da área editorial, já pede os dados da rota em paralelo e os descarta se a sessão redirecionar ou negar o acesso; consulta os dados da rota, entrega ao Início o estado da sessão em qualquer instalação, com a exigência de conta efetiva da instalação, trata os endereços antigos de estratégias de prova e de `/sincronizar`, que leva ao caderno com o aviso da sincronização pela conta, e só fecha a leitura sem rede para quem não entrou numa instalação protegida. Nas páginas sem falha do servidor, pede o usuário da sessão editorial para a linha da conta.
- [state.ts](../../services/frontend/src/application/server/state.ts) — Monta as partes do estado da página que não dependem da rota: o redirecionamento de acesso, os endereços antigos com 308, o perfil da sessão e os dados locais do Início, com o desenho do painel lido do cookie `atlas_home` da mesma conta, das telas de conta e do leitor sem rede.
- [subrequest.ts](../../services/frontend/src/application/server/subrequest.ts) — Constrói chamadas de leitura da página para a API e restringe o encaminhamento de cookies administrativos.
- [worker.ts](../../services/frontend/src/application/server/worker.ts) — Decide entre encaminhar uma chamada à API, servir um ativo, inclusive as fontes, as licenças, as folhas de `/styles/` e os ícones de `/brand/`, servir o manifesto `/manifest.webmanifest` ou renderizar um documento. Depois de um `PATCH /api/admin/site` aceito, esquece a identidade guardada.

**[application/document/](../../services/frontend/src/application/document/)**

- [index.ts](../../services/frontend/src/application/document/index.ts) — Expõe o cabeçalho, a permissão de View Transitions com a espera pelo conteúdo e a resposta do documento HTML.
- [head.tsx](../../services/frontend/src/application/document/head.tsx) — Monta o cabeçalho do documento com os metadados, a identidade do site (nome da aplicação, favicon, ícone de toque e manifesto), as fontes pré-carregadas, a folha do KaTeX só quando os dados da página têm fórmulas, a permissão de View Transitions, a espera pelo conteúdo e os links dos módulos e das folhas da seção com os nomes versionados pelo build.
- [render.tsx](../../services/frontend/src/application/document/render.tsx) — Renderiza o documento com o cabeçalho, a página e o estado inicial que o cliente usará na hidratação, preenche o estado depois da renderização para trocar o texto dos trechos de leitura estáticos pelos índices dos blocos e define os cabeçalhos de cache da resposta, privados (`private, no-store`) quando a página traz a sessão de estudante ou a conta da equipe.

**[application/site/](../../services/frontend/src/application/site/)**

- [index.ts](../../services/frontend/src/application/site/index.ts) — Expõe o cache da identidade do site e o manifesto.
- [cache.ts](../../services/frontend/src/application/site/cache.ts) — Lê a identidade para o SSR sem uma consulta ao D1 por página: guarda a cópia na memória do isolado por 10 segundos e no cache da borda por 60 e, sem cópia, pede `GET /api/site` sem cookies, numa leitura própria de cada pedido. Conserva a última identidade, ou o padrão, quando a API falha. Depois de um `PATCH /api/admin/site` aceito, adota a identidade devolvida na memória e na borda, ou descarta as cópias se a resposta não a trouxer completa, e uma leitura iniciada antes da gravação não volta a guardar o nome antigo, nem durante a cópia da borda.
- [manifest.ts](../../services/frontend/src/application/site/manifest.ts) — Monta o manifesto web com o nome, o nome curto e os ícones da identidade, ou os ícones PNG e o símbolo vetorial do pacote, e o serve com cache público de cinco minutos, ou sem cache quando o endereço pede uma versão diferente da guardada.

**[application/worker/](../../services/frontend/src/application/worker/)**

- [index.ts](../../services/frontend/src/application/worker/index.ts) — Expõe o adaptador dos bindings, as respostas de indisponibilidade e os cabeçalhos do documento.
- [response.ts](../../services/frontend/src/application/worker/response.ts) — Monta cabeçalhos de documentos e respostas HTTP de indisponibilidade do Worker.
- [runtime.ts](../../services/frontend/src/application/worker/runtime.ts) — Encaminha chamadas aos bindings de API e ativos e registra falhas antes de produzir a resposta.

</details>

<a id="features-editor"></a>

### Editor administrativo

<details>
<summary>Arquivos de <code>features/editor/</code></summary>

**[features/admin/](../../services/frontend/src/features/admin/)**

- [index.ts](../../services/frontend/src/features/admin/index.ts) — Expõe as telas exclusivas da administração usadas pelo editor: identidade do site, exportação, auditoria, contas e políticas, importação e seções do site.

**[features/admin/brand/](../../services/frontend/src/features/admin/brand/)**

- [index.ts](../../services/frontend/src/features/admin/brand/index.ts) — Expõe a leitura administrativa da identidade e a página **Identidade do site**.
- [model.ts](../../services/frontend/src/features/admin/brand/model.ts) — Lê a identidade em `/api/admin/site`, no SSR e de novo depois de um conflito, monta o rascunho, recusa nomes vazios ou acima de 60 e de 20 caracteres, separa só os campos alterados, com o ícone novo em Base64 (`{"icon":{"upload":…}}`) ou `icon: null` para voltar ao símbolo padrão, e grava com `PATCH`.
- [panel.tsx](../../services/frontend/src/features/admin/brand/panel.tsx) — Apresenta **Nome e ícone do site** numa caixa de configurações e fecha a caixa com o rodapé: a nota da situação, **Restaurar padrão**, que põe o nome, o nome curto e o símbolo padrão no rascunho, **Desfazer alterações**, que devolve o foco a **Salvar identidade**, e **Salvar identidade**. O estado e a gravação ficam no hook `useIdentity`. Leva o foco ao primeiro campo recusado e, depois de salvar, atualiza a marca, o título e o favicon da própria página. Num conflito 409, recarrega a identidade atual e avisa que outra pessoa a mudou.
- [fields.tsx](../../services/frontend/src/features/admin/brand/fields.tsx) — Desenha as linhas **Nome completo** e **Nome curto** com o limite e a recusa ligados ao campo, e a linha **Ícone**, com o ícone atual, **Escolher imagem**, que abre o campo de arquivo, nomeado também pelo texto visível, e recorta e reduz a imagem no navegador, descartando o resultado de uma escolha anterior mais lenta, **Usar o ícone padrão**, que leva o foco a **Escolher imagem**, a situação anunciada do ícone (padrão, personalizado ou imagem nova ainda não salva) e o alerta de uma imagem recusada.
- [preview.tsx](../../services/frontend/src/features/admin/brand/preview.tsx) — Mostra a prévia do rascunho em três quadros da mesma altura, com as legendas na mesma linha: a marca numa faixa de barra superior, o favicon numa aba do navegador e o ícone da tela inicial do celular, com o ícone novo entrando num esmaecimento.

**[features/admin/exports/](../../services/frontend/src/features/admin/exports/)**

- [index.ts](../../services/frontend/src/features/admin/exports/index.ts) — Expõe a exportação do acervo usada pela página **Importar e exportar**.
- [panel.tsx](../../services/frontend/src/features/admin/exports/panel.tsx) — Oferece na caixa **Exportar acervo** a linha **Plano de exportação**, que pede o plano e abre com transição, dentro da mesma caixa, os volumes numerados na ordem de restauração, cada um com a contagem de registros e o download. O mesmo botão, da largura do maior rótulo, troca o texto por **Preparando…** durante a consulta e por **Ocultar volumes** com os volumes abertos, sem mudar de lugar.

**[features/admin/history/](../../services/frontend/src/features/admin/history/)**

- [index.ts](../../services/frontend/src/features/admin/history/index.ts) — Expõe a **Auditoria**, a contagem usada no título das caixas e a tabela de alterações.
- [list.tsx](../../services/frontend/src/features/admin/history/list.tsx) — Apresenta a **Auditoria** com a busca da barra de filtros, a contagem no título da caixa, a tabela de alterações, o estado vazio conforme a busca e a paginação, e oferece a contagem de registros ou de contas usada pelas outras caixas.
- [table.tsx](../../services/frontend/src/features/admin/history/table.tsx) — Desenha a tabela de alterações com a ação em texto neutro, o recurso, o identificador, que nomeia a seção do site nas mudanças de visibilidade, e a data e a hora no fuso de São Paulo.
- [terms.ts](../../services/frontend/src/features/admin/history/terms.ts) — Traduz ações e recursos, inclusive categorias, disciplinas, etapas, seções e identidade do site, com a **Restauração** do ícone padrão e a **Exclusão em massa**, para exibição e busca em português, nomeia a seção ou o campo da identidade alterado e formata a data das entradas.

**[features/admin/students/](../../services/frontend/src/features/admin/students/)**

- [index.ts](../../services/frontend/src/features/admin/students/index.ts) — Expõe as contas, as políticas de acesso e suas consultas.
- [model.ts](../../services/frontend/src/features/admin/students/model.ts) — Consulta a página de contas com a busca por e-mail e as políticas de acesso e descreve a situação de cada conta, sem a verificação pendente quando a política não exige verificação de e-mail.
- [panel.tsx](../../services/frontend/src/features/admin/students/panel.tsx) — Apresenta **Contas cadastradas** com a contagem, a busca por e-mail, a tabela de e-mail, cargo e situação ou o estado vazio conforme a busca e a paginação, seguidas do cadastro de conta.
- [settings.tsx](../../services/frontend/src/features/admin/students/settings.tsx) — Apresenta em **Políticas de acesso** a caixa **Acesso à plataforma**, com as chaves de acesso obrigatório, cadastro público e confirmação de e-mail, trava as que o ambiente define, com o aviso correspondente, e grava só as editáveis por **Salvar configurações**, no rodapé da caixa.
- [accounts.tsx](../../services/frontend/src/features/admin/students/accounts.tsx) — Apresenta a caixa **Criar conta**, para estudantes, editores e administradores, com **E-mail**, **Cargo** e **Senha** na grade de campos e o envio no rodapé da caixa, e desenha cada conta como linha da tabela, com a situação em marca neutra e **Editar acesso**, que abre uma janela para mudar o cargo ou desativar a conta numa chave.

**[features/admin/visibility/](../../services/frontend/src/features/admin/visibility/)**

- [index.ts](../../services/frontend/src/features/admin/visibility/index.ts) — Expõe as seções do site, sua leitura e a página **Seções do site**.
- [model.ts](../../services/frontend/src/features/admin/visibility/model.ts) — Declara as seis seções do site com o nome e o que cada uma reúne, lê e grava a visibilidade em `/api/admin/sections`, descarta chaves desconhecidas e valores inválidos e separa só as seções alteradas.
- [panel.tsx](../../services/frontend/src/features/admin/visibility/panel.tsx) — Apresenta uma chave por seção em **Seções do site** e fecha a caixa com o rodapé que reúne a nota com quantas seções estão visíveis, **Desfazer alterações**, enquanto houver mudanças pendentes, e **Salvar seções**, que envia só as alterações. Num conflito 409, recarrega o estado atual e avisa que outra pessoa mudou as seções.

</details>

<a id="features-exams"></a>

### Arquivo de provas

<details>
<summary>Arquivos de <code>features/exams/</code></summary>

**[features/admin/package/](../../services/frontend/src/features/admin/package/)**

- [index.ts](../../services/frontend/src/features/admin/package/index.ts) — Expõe a leitura e a conversão do pacote, o envio dos volumes da importação, o recibo somado e os seus avisos.
- [archive.ts](../../services/frontend/src/features/admin/package/archive.ts) — Lê arquivos ZIP com limite de tamanho e prepara volumes de importação em formato tar comprimido.
- [notices.ts](../../services/frontend/src/features/admin/package/notices.ts) — Monta os avisos do recibo com seus links: as categorias provisórias para receber um nome, as disciplinas provisórias, as etapas criadas e as aulas que entraram como rascunho.
- [receipt.ts](../../services/frontend/src/features/admin/package/receipt.ts) — Define o recibo da importação e soma os recibos dos volumes, sem repetir as categorias, as disciplinas e as etapas criadas.
- [upload.ts](../../services/frontend/src/features/admin/package/upload.ts) — Prepara os volumes do lote, com o limite de 24 MiB e a conversão dos ZIPs, envia cada volume, põe o nome do volume na frente da recusa e retoma o envio no primeiro volume ainda pendente.

**[features/admin/transfer/](../../services/frontend/src/features/admin/transfer/)**

- [imports.tsx](../../services/frontend/src/features/admin/transfer/imports.tsx) — Apresenta **Importar pacote** numa caixa com a área de soltar de `drop` e **Importar acervo** no rodapé, envia os volumes do lote em ordem, retoma o envio em **Continuar importação** e mostra o progresso e, ao concluir, o recibo, que se desenrolam pela dobra compartilhada e se recolhem quando outro arquivo é escolhido, com os dados do lote anterior mantidos até o envio seguinte.
- [index.ts](../../services/frontend/src/features/admin/transfer/index.ts) — Expõe a importação usada pela página **Importar e exportar**.
- [progress.tsx](../../services/frontend/src/features/admin/transfer/progress.tsx) — Anuncia o andamento de um lote com texto e barra de progresso compartilhada.
- [receipt.tsx](../../services/frontend/src/features/admin/transfer/receipt.tsx) — Reúne num bloco próprio, fora da grade do formulário, a área de soltar e, na dobra compartilhada, o progresso e o recibo, para que a dobra fechada não some espaço. Apresenta o recibo com as contagens das coleções em português e os avisos das categorias, disciplinas e etapas criadas e das aulas em rascunho, cada um com os seus links.
- [zone.tsx](../../services/frontend/src/features/admin/transfer/zone.tsx) — Desenha a área tracejada que recebe o pacote por arrastar e soltar ou por **Escolher arquivo**, com o ícone num ladrilho neutro e os formatos aceitos; enquanto um arquivo passa por cima, diz **Solte para enviar**, e, depois da escolha, mostra o ícone de documento, o nome, o tamanho e **Trocar arquivo**.

**[features/editor/](../../services/frontend/src/features/editor/)**

- [index.ts](../../services/frontend/src/features/editor/index.ts) — Expõe a tela `Editor` e seu carregador de sessão e conteúdo `loadEditor`.

**[features/editor/check/](../../services/frontend/src/features/editor/check/)**

- [choices.tsx](../../services/frontend/src/features/editor/check/choices.tsx) — Exibe as alternativas da pergunta rápida com a letra, o campo, o controle da resposta correta e as ações para acrescentar ou remover uma linha.
- [options.ts](../../services/frontend/src/features/editor/check/options.ts) — Mantém a identidade de cada alternativa na renumeração, anima a altura da lista e leva o foco ao campo adicionado ou ao vizinho da linha removida.
- [field.tsx](../../services/frontend/src/features/editor/check/field.tsx) — Apresenta a pergunta rápida em uma seção própria. Sob o título, explica como incluir a pergunta ou remover uma já salva. A caixa começa pelo enunciado e reúne alternativas, explicação e mensagens de validação.
- [index.ts](../../services/frontend/src/features/editor/check/index.ts) — Expõe a seção, a leitura e a validação da pergunta rápida do editor.
- [values.ts](../../services/frontend/src/features/editor/check/values.ts) — Converte o formulário na pergunta rápida com alternativas `{letter, content}`, remove a pergunta vazia, recusa letras puladas, correta vazia e textos acima dos limites e resume a versão atual nos conflitos.

**[features/editor/controls/](../../services/frontend/src/features/editor/controls/)**

- [index.ts](../../services/frontend/src/features/editor/controls/index.ts) — Reúne os controles de formulário e a marca de situação compartilhados pelas telas editoriais.
- [mark.tsx](../../services/frontend/src/features/editor/controls/mark.tsx) — Mostra a situação de um registro ou de uma conta em texto neutro: a concluída com a marca cinza de confirmação sobre o tom de seleção, a pendente com um círculo vazio e só a conta desativada em vermelho, com o ícone de alerta.
- [field.tsx](../../services/frontend/src/features/editor/controls/field.tsx) — Associa rótulo, controle, dica e erro em um campo `.field` com identificadores estáveis. O erro aparece logo abaixo do controle, que fica marcado como inválido e descrito pela dica e pela mensagem.
- [select.tsx](../../services/frontend/src/features/editor/controls/select.tsx) — Monta as listas de formato, publicação, categoria e disciplina e o seletor de cargo, preservando valores importados fora das opções.
- [choices.tsx](../../services/frontend/src/features/editor/controls/choices.tsx) — Edita as alternativas numa lista em que cada linha tem a tecla da letra, o campo marcado como **Opcional** e o rádio **Correta**, que marca o gabarito na própria linha e grava a escolha no campo `answer`. Abaixo da lista, oferece **Sem gabarito** e, quando o gabarito importado não corresponde a nenhuma letra, **Manter o gabarito importado**.

**[features/editor/detail/](../../services/frontend/src/features/editor/detail/)**

- [index.ts](../../services/frontend/src/features/editor/detail/index.ts) — Expõe o formulário de cadastro e alteração de registros, as seções de campos e a localização dos erros da API.
- [form.tsx](../../services/frontend/src/features/editor/detail/form.tsx) — Monta o formulário de cadastro ou alteração com as seções de campos, a família do registro e a coluna de situação e ações, preenche num registro novo o vínculo recebido no endereço, envia os campos ao recurso correto e abre o registro criado. Leva o foco ao campo recusado, mostra a exclusão recusada junto da ação e, ao adotar a versão remota, conserva a prévia de uma imagem de ícone recém-enviada.
- [fields.tsx](../../services/frontend/src/features/editor/detail/fields.tsx) — Distribui os campos visíveis do recurso em seções rotuladas, cada uma com a grade de campos numa caixa, nas linhas e larguras definidas em `grid`, como **Identificação**, **Texto da questão**, **Respostas**, **Pergunta rápida** e **Ícone**, com o seletor de ícone, a seção da pergunta rápida da aula, os campos obrigatórios, o erro de cada campo e as dicas do identificador, que fica somente para leitura na categoria já criada, e da categoria ou disciplina que ainda falta cadastrar.
- [family.tsx](../../services/frontend/src/features/editor/detail/family.tsx) — Consulta as disciplinas de uma categoria ou as etapas de uma disciplina e as lista no registro em **Disciplinas desta categoria** ou **Etapas desta disciplina**, com a contagem de etapas ou aulas de cada uma, o estado vazio e o atalho que abre o novo registro com o vínculo preenchido por `?categoria=` ou `?disciplina=`.
- [problems.ts](../../services/frontend/src/features/editor/detail/problems.ts) — Associa as mensagens de recusa da API ao identificador, à categoria, à disciplina, ao ícone ou à pergunta rápida, usa a ação de exclusão como destino das recusas de exclusão e guarda o erro da última tentativa, levando o foco ao campo recusado.

**[features/editor/fields/](../../services/frontend/src/features/editor/fields/)**

- [index.ts](../../services/frontend/src/features/editor/fields/index.ts) — Reúne o campo editorial, o esquema dos tipos de material e os conversores de valores do formulário.
- [input.tsx](../../services/frontend/src/features/editor/fields/input.tsx) — Escolhe o controle de cada campo, com a largura recebida da grade, preenche o valor inicial e a dica recebida, marca o erro, entrega os vínculos de prova, etapa e instituição ao campo de `relation`, os textos de apoio da proposta ao editor de textos e abre o teclado numérico nos campos de número.
- [schema.ts](../../services/frontend/src/features/editor/fields/schema.ts) — Declara rótulos, rótulos próprios de cada recurso, campos por recurso, inclusive a pergunta rápida das aulas, e os obrigatórios das categorias, disciplinas e etapas, e tipos de entrada, inclusive a descrição em texto simples.
- [blocks.ts](../../services/frontend/src/features/editor/fields/blocks.ts) — Converte blocos de parágrafo em texto e reúne as alternativas de A a E.
- [values.ts](../../services/frontend/src/features/editor/fields/values.ts) — Compara o formulário com a versão-base e envia apenas os campos, alternativas, publicações, ícones e a pergunta rápida alterados.

**[features/editor/grid/](../../services/frontend/src/features/editor/grid/)**

- [index.ts](../../services/frontend/src/features/editor/grid/index.ts) — Expõe a disposição dos campos de cada recurso e a largura de cada campo na grade. Fica num diretório próprio porque `detail`, `fields` e `records`, que usam a grade, já têm quatro arquivos, e a disposição dos campos é uma responsabilidade separada da composição da página em `layout`.
- [rows.ts](../../services/frontend/src/features/editor/grid/rows.ts) — Declara as seções e as linhas de campos de cada recurso, como **Etapa vinculada** ao lado de **Identificador na URL** nas aulas, e calcula a largura de cada campo pela composição da linha: um campo ocupa a linha toda, dois dividem as seis colunas ao meio ou em quatro e duas quando um deles é número, ano ou posição, e três ficam com duas colunas cada, para que todas as linhas terminem na mesma borda.

**[features/editor/hints/](../../services/frontend/src/features/editor/hints/)**

- [index.ts](../../services/frontend/src/features/editor/hints/index.ts) — Expõe a edição das pistas de uma questão.
- [page.tsx](../../services/frontend/src/features/editor/hints/page.tsx) — Compõe a seção **Pistas da questão**, com as pistas numa caixa, ao lado da coluna com as ações e o enunciado, grava a revisão e busca a versão atual em caso de conflito.
- [steps.tsx](../../services/frontend/src/features/editor/hints/steps.tsx) — Reúne os campos para orientar o estudante na primeira pista e sugerir o próximo passo na segunda e o bloco lateral com **Salvar pistas** e **Voltar às questões**.
- [statement.tsx](../../services/frontend/src/features/editor/hints/statement.tsx) — Mostra o enunciado da questão num bloco da coluna lateral.
- [current.tsx](../../services/frontend/src/features/editor/hints/current.tsx) — Apresenta as pistas da versão atual e permite adotá-la como base.

**[features/editor/icons/](../../services/frontend/src/features/editor/icons/)**

- [index.ts](../../services/frontend/src/features/editor/icons/index.ts) — Expõe o seletor de ícone, o estado inicial, a conversão em campos da API, o resumo em português e o envio da imagem própria.
- [choice.ts](../../services/frontend/src/features/editor/icons/choice.ts) — Lê a escolha gravada, converte o formulário em `iconPreset` e `iconAssetId`, enviando o novo campo e anulando o outro na troca, exige uma imagem enviada antes de salvar a imagem própria e conserva a prévia ao adotar a versão remota.
- [image.ts](../../services/frontend/src/features/editor/icons/image.ts) — Confere a descrição, o formato e o tamanho da imagem antes do envio, a envia por `POST /api/admin/assets` com o arquivo e o texto alternativo e acompanha o envio em andamento e o erro de cada campo.
- [picker.tsx](../../services/frontend/src/features/editor/icons/picker.tsx) — Agrupa num `fieldset` os botões de opção nativos dos 26 objetos 3D parados, da imagem própria e de sem ícone, guarda a escolha e a imagem enviada mesmo depois de uma gravação recusada e mostra o erro do ícone.
- [upload.tsx](../../services/frontend/src/features/editor/icons/upload.tsx) — Pede o texto alternativo e o arquivo da imagem própria, mostra a prévia e indica se ela já é o ícone gravado ou ainda precisa ser salva.

**[features/editor/layout/](../../services/frontend/src/features/editor/layout/)**

- [index.ts](../../services/frontend/src/features/editor/layout/index.ts) — Expõe o componente que decide entre o acesso da equipe e as páginas da área editorial.
- [editor.tsx](../../services/frontend/src/features/editor/layout/editor.tsx) — Escolhe, a partir da sessão, da seção e da operação, entre o acesso da equipe, a **Visão geral**, as ferramentas, a edição das pistas, o formulário de um registro e a listagem da coleção, sempre dentro da moldura editorial.
- [shell.tsx](../../services/frontend/src/features/editor/layout/shell.tsx) — Compõe cada página editorial na moldura de configurações, sempre na coluna larga, para que o título não mude de lugar entre os itens do menu, com o título também na aba do navegador, terminado pelo nome do site, o caminho dos registros, **Criar registro** no cabeçalho, precedido da exclusão em massa da coleção, e as abas **Registro** e **Pistas** da questão. As abas Registro e Pistas pintam a seleção com `paintTabs`, que desliza entre as páginas, e a moldura liga a saída da sessão editorial pelo menu da conta.
- [heading.tsx](../../services/frontend/src/features/editor/layout/heading.tsx) — Define o título, a descrição e a área de cada página editorial, a começar pela **Visão geral**, e o caminho dos registros, que termina na coleção, porque o título já nomeia o registro, ou em **Pistas**. Dá à página de registro novo o nome da coleção, como **Nova questão**. Também indica quando o cabeçalho oferece **Criar registro**, inclusive em Instituições e Arquivos, quando oferece a exclusão em massa, só na lista sem busca e com registros, e quando a questão mostra suas abas.

**[features/editor/navigation/](../../services/frontend/src/features/editor/navigation/)**

- [index.ts](../../services/frontend/src/features/editor/navigation/index.ts) — Expõe as seções editoriais, os grupos da equipe, o menu da área editorial e a busca e a paginação das listas.
- [sections.ts](../../services/frontend/src/features/editor/navigation/sections.ts) — Declara o título, o ícone e a descrição de cada coleção, ferramenta e página de acesso, a cor de área das coleções e a ordem das coleções que aceitam cadastro, com categorias, disciplinas e etapas antes das aulas, as coleções que criam na própria página (Instituições e Arquivos) e o endereço de criação de cada uma.
- [groups.ts](../../services/frontend/src/features/editor/navigation/groups.ts) — Monta os grupos da equipe, **Administração**, **Coleções** e **Ferramentas**, e reserva **Auditoria** e o grupo **Acesso**, que termina em **Seções do site** e **Identidade do site**, aos administradores ou ao cargo ainda desconhecido. Compõe o menu **Área editorial**, ausente sem sessão editorial, com a busca **Buscar na área editorial** e o grupo **Conta**, que leva às páginas de **Minha conta** na sessão de estudante da equipe ou à **Conta editorial** na sessão editorial própria. Na sessão editorial própria, o menu entrega também a conta do pé do menu lateral, montada por `staffAccount` de `~/ui/settings`: o usuário, o papel **Área editorial**, **Conta editorial** e **Sair da área editorial**.
- [toolbar.tsx](../../services/frontend/src/features/editor/navigation/toolbar.tsx) — Oferece a busca das listas editoriais pela barra de filtros compartilhada, sem facetas, e a paginação com **Anterior**, **Próxima** e a página atual.

**[features/editor/overview/](../../services/frontend/src/features/editor/overview/)**

- [index.ts](../../services/frontend/src/features/editor/overview/index.ts) — Expõe o menu **Criar registro**, o carregador e a página **Visão geral**.
- [create.tsx](../../services/frontend/src/features/editor/overview/create.tsx) — Abre **Escolha a coleção** pelo botão **Criar registro** da visão geral, com um link de cadastro para cada coleção.
- [model.ts](../../services/frontend/src/features/editor/overview/model.ts) — Consulta o total de cada coleção, que fica vazio quando a contagem falha, e, para administradores, as seis alterações mais recentes do histórico.
- [page.tsx](../../services/frontend/src/features/editor/overview/page.tsx) — Apresenta a **Visão geral** com a tabela de registros por coleção, com **Criar** nas coleções do acervo, os atalhos para importar e exportar e, para administradores, as alterações recentes com o link para o histórico completo ou o estado vazio.

**[features/editor/purge/](../../services/frontend/src/features/editor/purge/)**

- [index.ts](../../services/frontend/src/features/editor/purge/index.ts) — Expõe a exclusão em massa do cabeçalho da coleção, os textos de cada coleção e a conferência do nome digitado.
- [button.tsx](../../services/frontend/src/features/editor/purge/button.tsx) — Oferece **Excluir todas as aulas**, ou o nome da coleção, num botão de perigo que abre a janela modal com o total, o que sai junto e o campo **Digite aulas para confirmar**, com o foco no campo. A janela fecha com a animação de saída, inclusive por Escape, devolve o foco ao botão e mostra a recusa da API.
- [copy.ts](../../services/frontend/src/features/editor/purge/copy.ts) — Declara, para cada coleção, o nome no singular e no plural, o rótulo da ação e o que sai junto ou fica sem vínculo.
- [state.ts](../../services/frontend/src/features/editor/purge/state.ts) — Guarda o nome digitado, só libera a exclusão quando ele repete o nome da coleção, sem diferenciar acentos, maiúsculas nem espaços nas pontas, envia `DELETE` com `?confirm=` e o nome do recurso, volta à lista e monta o resumo com o total e separador de milhar.

**[features/editor/records/](../../services/frontend/src/features/editor/records/)**

- [index.ts](../../services/frontend/src/features/editor/records/index.ts) — Expõe a listagem, a tabela, as colunas e as ações de cada linha e a preparação dos dados de cada registro.
- [catalog.tsx](../../services/frontend/src/features/editor/records/catalog.tsx) — Junta numa só coluna, sem espaço entre elas, o cadastro rápido e a seção da coleção, que reúne a busca da barra de filtros, exceto nas instituições, a contagem no título da caixa, a tabela, o estado vazio conforme a busca e a paginação; assim o cadastro recolhido não soma espaço acima da lista.
- [table.tsx](../../services/frontend/src/features/editor/records/table.tsx) — Desenha a tabela densa da coleção: o registro na primeira coluna, com miniatura, link e detalhe; as colunas próprias da coleção, com a situação em marca neutra, atalhos em botões discretos com seta, que chegam a 44 px no toque, e travessão nos valores ausentes; e as ações da linha, que terminam no sinal **Editar**, um botão pequeno e discreto com o ícone de edição, oculto aos leitores de tela porque o link da linha já leva ao registro.
- [columns.ts](../../services/frontend/src/features/editor/records/columns.ts) — Declara o título da primeira coluna e as colunas de cada coleção, como ícone, contagens, categoria, disciplina, formato, com os nomes editoriais dos formatos de aula e de questão, como **Aula**, o tipo de arquivo por extenso, como **Imagem SVG**, situação, prova e instituição, com as contagens de disciplinas e etapas por extenso, como **1 disciplina**, que levam à família no registro, e as ações **Nova disciplina** e **Nova etapa**, que abrem o novo registro com o vínculo preenchido.
- [display.ts](../../services/frontend/src/features/editor/records/display.ts) — Prepara o título, o detalhe e a miniatura de cada registro, com o trecho do enunciado nas questões e o identificador nas coleções de estrutura, além do título do registro aberto, da sigla da instituição e da conversão de valores em texto.

**[features/editor/relation/](../../services/frontend/src/features/editor/relation/)**

- [index.ts](../../services/frontend/src/features/editor/relation/index.ts) — Expõe o campo de vínculo e as sugestões nomeadas.
- [field.tsx](../../services/frontend/src/features/editor/relation/field.tsx) — Mostra no campo de vínculo o nome do registro, guarda o registro escolhido num campo oculto e, sem vínculo, orienta a escolher na lista ou buscar pelo nome, sem expor o identificador.
- [list.tsx](../../services/frontend/src/features/editor/relation/list.tsx) — Desenha o campo de vínculo como caixa de combinação com seta, abre a lista própria de opções com o nome e o contexto em duas linhas, percorre as opções pelas setas, escolhe com Enter ou clique e fecha com Escape ou ao sair do campo.
- [options.ts](../../services/frontend/src/features/editor/relation/options.ts) — Nomeia cada sugestão, com a disciplina nas etapas e a instituição e o ano nas provas, separa o nome do contexto para a lista, filtra as opções pelo texto digitado sem diferenciar acentos, percorre a lista em ciclo e traduz o texto digitado no identificador, aceitando também um identificador colado.
- [search.ts](../../services/frontend/src/features/editor/relation/search.ts) — Busca no servidor, depois de uma pausa curta, as provas, unidades ou bancas que combinam com o texto digitado, guarda as opções já vistas e lê pelo identificador o registro vinculado que não veio na primeira página.

**[features/editor/revision/](../../services/frontend/src/features/editor/revision/)**

- [index.ts](../../services/frontend/src/features/editor/revision/index.ts) — Expõe o rascunho, a revisão de conflitos e a coluna de situação e ações do registro.
- [draft.ts](../../services/frontend/src/features/editor/revision/draft.ts) — Mantém a versão-base e os campos locais durante a gravação e a reconciliação de uma edição e exclui com `?revision=` da versão-base; um 409 por versão diferente, ao salvar ou excluir, traz a versão atual para o aviso de conflito.
- [review.tsx](../../services/frontend/src/features/editor/revision/review.tsx) — Avisa que o registro mudou durante a edição, mostra a versão remota com os rótulos do recurso, o ícone e a pergunta rápida em palavras, oferece adotá-la como base e apresenta o controle de conferência da transcrição.
- [side.tsx](../../services/frontend/src/features/editor/revision/side.tsx) — Mostra na coluna lateral a situação de publicação ou conferência das aulas, questões e redações em marcas neutras e as ações **Salvar registro** ou **Criar registro**, **Voltar à coleção**, um botão com borda na largura da coluna, e **Excluir registro**, com a recusa da exclusão logo abaixo da ação.
- [remove.tsx](../../services/frontend/src/features/editor/revision/remove.tsx) — Confirma a exclusão numa janela modal que começa em **Cancelar**, fecha com a animação de saída, inclusive por Escape, e devolve o foco ao botão. O botão fica descrito pela recusa da exclusão quando ela acontece.

**[features/editor/session/](../../services/frontend/src/features/editor/session/)**

- [index.ts](../../services/frontend/src/features/editor/session/index.ts) — Reúne o carregador editorial, o estado da tela e o cliente de ações autenticadas.
- [model.ts](../../services/frontend/src/features/editor/session/model.ts) — Carrega a sessão administrativa e, conforme a rota, as contagens da **Visão geral**, as contas, as políticas, as seções e a identidade do site, o histórico, a coleção ou o registro, com as opções de vínculo, o nome curto da instituição em cada questão da lista, a família da categoria ou da disciplina e, num registro novo, o vínculo recebido por `?categoria=` ou `?disciplina=`.
- [state.ts](../../services/frontend/src/features/editor/session/state.ts) — Declara o estado editorial, com contagens, alterações recentes, família, vínculo pré-preenchido e identidade do site, o acesso à gestão de contas e as situações de publicação e conferência, concluídas ou pendentes.
- [request.ts](../../services/frontend/src/features/editor/session/request.ts) — Lê os dados da API durante a renderização, executa as gravações do editor com o token CSRF pelo `json` compartilhado e fornece às telas o estado de envio e o aviso de resultado.
- [route.ts](../../services/frontend/src/features/editor/session/route.ts) — Reconhece as coleções, inclusive `categorias`, `disciplinas` e `etapas`, o identificador no caminho ou no parâmetro histórico `id`, as ferramentas, como `politicas`, `secoes` e `identidade`, os endereços antigos da transferência e da senha e a edição de pistas de questões.

**[features/editor/texts/](../../services/frontend/src/features/editor/texts/)**

- [index.ts](../../services/frontend/src/features/editor/texts/index.ts) — Expõe o editor dos textos de apoio da proposta e a conversão entre blocos e textos.
- [editor.tsx](../../services/frontend/src/features/editor/texts/editor.tsx) — Mostra **Textos de apoio** como lista de textos com **Adicionar texto**, grava os blocos num campo oculto só depois de uma mudança e mantém o valor original quando nada muda.
- [item.tsx](../../services/frontend/src/features/editor/texts/item.tsx) — Apresenta cada texto com o título, o conteúdo em parágrafos, os blocos de imagem e fonte preservados com **Remover**, **Adicionar parágrafos** e **Remover texto**.
- [labels.ts](../../services/frontend/src/features/editor/texts/labels.ts) — Descreve em português os blocos que não são parágrafos, como “Imagem: Escala”, “Fonte: Jornal”, “Gráfico”, “Modelo 3D”, “Mapa mental”, “Diagrama”, “Desenho técnico”, “Circuito”, “Estrutura química” e “Grafo”, usando `title` e `caption` quando presentes.
- [model.ts](../../services/frontend/src/features/editor/texts/model.ts) — Separa os blocos em textos a cada título, junta os parágrafos seguidos num campo e devolve os mesmos blocos, com os parágrafos originais quando o texto não mudou.

**[features/editor/utilities/](../../services/frontend/src/features/editor/utilities/)**

- [index.ts](../../services/frontend/src/features/editor/utilities/index.ts) — Expõe o cadastro rápido de instituições e o envio de arquivos.
- [panel.tsx](../../services/frontend/src/features/editor/utilities/panel.tsx) — Mostra, só quando **Criar registro** abre `#criar`, a caixa **Nova instituição** ou **Novo arquivo** acima da coleção, com cabeçalho, o formulário, **Cancelar** e, depois do envio, a edição do registro criado; a caixa fica num espaço que desdobra a altura ao abrir e a recolhe ao fechar, com esmaecimento e com o espaço até a lista dentro da dobra, para que a lista abaixo desça e suba sem salto no primeiro e no último quadro.
- [reveal.ts](../../services/frontend/src/features/editor/utilities/reveal.ts) — Acompanha `#criar` no endereço e os cliques em **Criar registro**, abre a caixa de criação com o foco no título e, ao cancelar, tira `#criar` do endereço e devolve o foco à ação do cabeçalho.
- [fields.tsx](../../services/frontend/src/features/editor/utilities/fields.tsx) — Declara os campos do envio de arquivos e do cadastro de instituições com suas dicas.

**[features/exams/](../../services/frontend/src/features/exams/)**

- [index.ts](../../services/frontend/src/features/exams/index.ts) — Expõe o arquivo de provas, a página do caderno e o contrato de uma edição.

**[features/exams/archive/](../../services/frontend/src/features/exams/archive/)**

- [index.ts](../../services/frontend/src/features/exams/archive/index.ts) — Expõe o arquivo de provas.
- [facets.ts](../../services/frontend/src/features/exams/archive/facets.ts) — Descreve os filtros do arquivo com as facetas da listagem de provas: **Instituição** e **Ano** múltiplos, os anos do mais recente ao mais antigo, **Fase** e, com mais de um tipo, **Tipo**, todos com as contagens do acervo inteiro e escondidos quando não têm opções, e termina em **Ordenar** quando o arquivo tem mais de um ano ou o endereço já traz `ordem`.
- [filters.tsx](../../services/frontend/src/features/exams/archive/filters.tsx) — Monta a barra de filtros compartilhada do arquivo com a busca, os filtros descritos a partir das facetas da listagem e **Ordenar** no fim.
- [list.tsx](../../services/frontend/src/features/exams/archive/list.tsx) — Exibe a abertura com **Montar simulado** como ação principal e o número de bancas com provas, contado pelas facetas da listagem, a barra de filtros e o painel paginado de provas, com a contagem no singular ou no plural no título, o estado vazio da busca ou do arquivo sem provas e a linha de cada caderno. Omite a contagem de bancas quando não há nenhuma.

**[features/exams/booklet/](../../services/frontend/src/features/exams/booklet/)**

- [index.ts](../../services/frontend/src/features/exams/booklet/index.ts) — Expõe a página do caderno e o contrato `Exam`.
- [exam.ts](../../services/frontend/src/features/exams/booklet/exam.ts) — Define `Exam`, o contrato de edição com instituição, fase, tipo, ano, links e metadados do caderno.
- [page.tsx](../../services/frontend/src/features/exams/booklet/page.tsx) — Apresenta a edição de prova com o título de banca e ano, o caminho pelo arquivo, as etiquetas rotuladas **Caderno**, **Fase** e **Questões**, único lugar da página com a contagem, e a ação principal **Resolver em sequência**, que abre a primeira questão no contexto do caderno.
- [questions.tsx](../../services/frontend/src/features/exams/booklet/questions.tsx) — Lista as questões do caderno em um painel paginado **Questões do caderno**, com cabeçalho `.sheet-head` e o intervalo exibido, com o número na margem, o trecho do enunciado como título, a âncora `q-<id>`, o contexto do caderno no link e o estado vazio do caderno ainda não separado em questões.
- [rail.tsx](../../services/frontend/src/features/exams/booklet/rail.tsx) — Compõe a coluna lateral do caderno com instituição, fase e caderno, sem repetir o ano do título nem a contagem, e os acessos à prova original, ao gabarito e a **Montar simulado**.

</details>

<a id="features-home"></a>

### Página inicial

<details>
<summary>Arquivos de <code>features/home/</code></summary>

**[features/home/](../../services/frontend/src/features/home/)**

- [index.ts](../../services/frontend/src/features/home/index.ts) — Compõe o Início numa só coluna de caixas: o painel de estudo para quem já entrou ou a apresentação do Atlas, os caminhos e as perguntas frequentes. A apresentação e os caminhos só pedem conta quando a instalação exige login, e a pergunta sobre a conta muda para quem entrou.

**[features/home/hint/](../../services/frontend/src/features/home/hint/)**

- [index.ts](../../services/frontend/src/features/home/hint/index.ts) — Expõe a leitura e a gravação do desenho do painel do Início.
- [cookie.ts](../../services/frontend/src/features/home/hint/cookie.ts) — Lê e grava o cookie `atlas_home`, com o início do identificador da conta, o número de linhas de **Continuar estudando** (até três) e as tarefas pendentes de **Para hoje**, e só devolve o desenho quando o cookie é da conta da sessão.

**[features/home/recent/](../../services/frontend/src/features/home/recent/)**

- [index.ts](../../services/frontend/src/features/home/recent/index.ts) — Expõe a leitura dos estudos recentes do Início e a do painel inteiro.
- [items.ts](../../services/frontend/src/features/home/recent/items.ts) — Lê os registros do caderno pela lista de `distinct`, deixa de fora as cópias de conflito e os registros sem destino, junta numa só linha os registros da mesma página, como a anotação e a resposta de uma questão, com o tipo da atividade mais recente e o título mais completo, e devolve os três primeiros.
- [study.ts](../../services/frontend/src/features/home/recent/study.ts) — Com `useStudy`, espera a primeira troca do caderno da conta com `followRecords` e entrega de uma só vez os estudos recentes e as contagens de `summary` para **Para hoje**, de novo a cada mudança do caderno, para que as duas caixas mudem no mesmo quadro.

**[features/home/about/](../../services/frontend/src/features/home/about/)**

- [entries.tsx](../../services/frontend/src/features/home/about/entries.tsx) — Reúne as respostas sobre questões, acesso, caderno e autoria, considerando o estado da conta. A autoria credita as ilustrações em traço técnico ao próprio Atlas, liga as licenças das fontes e dos ícones e oferece **Ver todas as licenças**.
- [index.ts](../../services/frontend/src/features/home/about/index.ts) — Expõe as seções de apresentação do caderno e de perguntas frequentes da página inicial.
- [questions.tsx](../../services/frontend/src/features/home/about/questions.tsx) — Apresenta o título **Sobre o Atlas** acima das perguntas em painéis expansíveis, cada uma com a resposta e um botão discreto, como **Ver todas as licenças** na resposta sobre a autoria. A caixa leva `data-glide` para que **Perguntas frequentes** deslize até ela.
- [resume.tsx](../../services/frontend/src/features/home/about/resume.tsx) — Mostra **Continuar estudando** numa caixa `.sheet` com os três estudos recentes, uma linha por página, em linhas com o ladrilho neutro de 36 px, o título sobre o tipo e a seta, como **Para hoje** e a lista de caminhos. Enquanto o caderno não chega, mostra as linhas de espera `WaitingRows`, da altura das linhas reais e no número guardado no cookie do painel; sem cookie, mostra o esqueleto do estado vazio, com o mesmo texto transparente sobre barras de espera, que tem a altura exata do estado vazio de uma conta nova. Para quem ainda não registrou nada, mostra o estado vazio `EmptyState`, com **Conhecer o caderno**.
- [today.tsx](../../services/frontend/src/features/home/about/today.tsx) — Mostra **Para hoje** com as revisões vencidas e os erros classificados, numa caixa com uma linha por tarefa. Enquanto o caderno não chega, mostra as linhas das tarefas guardadas no cookie do painel, com a contagem em espera, e assim ocupa desde a primeira pintura o espaço final; sem tarefas, a caixa não aparece. Expõe `due`, que lista as tarefas pendentes para o cookie.

**[features/home/art/](../../services/frontend/src/features/home/art/)**

- [index.ts](../../services/frontend/src/features/home/art/index.ts) — Expõe as ilustrações do Início.
- [books.tsx](../../services/frontend/src/features/home/art/books.tsx) — Desenha a pilha de livros em duas dimensões quando a cena do Início não pode usar WebGL.

**[features/home/landing/](../../services/frontend/src/features/home/landing/)**

- [index.ts](../../services/frontend/src/features/home/landing/index.ts) — Expõe o painel de estudo, os caminhos, o cartão de caminho e a apresentação do Atlas.

- [band.tsx](../../services/frontend/src/features/home/landing/band.tsx) — Monta uma linha de estudo com emblema de 36 px, título, descrição e seta.
- [dash.tsx](../../services/frontend/src/features/home/landing/dash.tsx) — Abre o Início de quem já entrou com o título **Início** e uma região com **Continuar estudando** e **Para hoje**, que recebem o desenho guardado do painel e os dados de `useStudy`. A região anima só a própria altura quando o desenho muda, e as seções abaixo deslizam nos mesmos quadros; guarda o desenho no cookie. Na primeira visita sem cookie, com movimento reduzido ou animações pausadas, as seções abaixo ficam invisíveis no lugar até o caderno chegar, por no máximo 1,5 s, para que nada visível se mova. A busca fica na barra superior.
- [paths.tsx](../../services/frontend/src/features/home/landing/paths.tsx) — Reúne Aulas, Questões, Simulados, Redações e Treinos em **Seções de estudo**, destino de **Como funciona** e **Conhecer o Atlas**. Quando a conta é obrigatória, cada linha abre a entrada com o caminho da área escolhida e o cabeçalho inclui um atalho para as perguntas frequentes.
- [welcome.tsx](../../services/frontend/src/features/home/landing/welcome.tsx) — Reúne o título, a descrição, as ações **Explorar aulas** e **Conhecer o Atlas** e os livros em uma caixa com duas partes. A descrição indica quando é preciso entrar.

</details>

<a id="features-identity"></a>

### Identidade de estudantes

<details>
<summary>Arquivos de <code>features/identity/</code></summary>

**[features/identity/](../../services/frontend/src/features/identity/)**

- [index.ts](../../services/frontend/src/features/identity/index.ts) — Expõe a tela de acesso de estudantes ao roteador de documentos.

**[features/identity/access/](../../services/frontend/src/features/identity/access/)**

- [index.ts](../../services/frontend/src/features/identity/access/index.ts) — Expõe navegação após autenticação, sincronização do estado de acesso entre abas e a recarga da aba quando a conta muda.
- [browser.ts](../../services/frontend/src/features/identity/access/browser.ts) — Inicializa a observação da sessão, confere em todos os modos o dono das leituras sem rede do aparelho, liga a janela de acesso para quem não entrou e, no modo privado, esconde a página ao sair.
- [fragment.ts](../../services/frontend/src/features/identity/access/fragment.ts) — Retira o token da URL e só guarda o fragmento em memória quando o fluxo pode usá-lo.
- [signout.ts](../../services/frontend/src/features/identity/access/signout.ts) — Encerra a sessão pelo item **Sair** do menu da conta e, com a saída confirmada, avisa as outras abas pelo mesmo caminho de `navigate` antes de levar à tela de entrada. Sem JavaScript, ou sem resposta do servidor, o item leva à página **Minha conta**, que também oferece a saída.
- [tabs.ts](../../services/frontend/src/features/identity/access/tabs.ts) — Comunica a troca de sessão entre abas, esconde e recarrega uma única vez a aba que ficou com a sessão anterior, inclusive páginas restauradas, e abre canais de atualização quando o navegador os permite.

**[features/identity/layout/](../../services/frontend/src/features/identity/layout/)**

- [index.ts](../../services/frontend/src/features/identity/layout/index.ts) — Expõe o componente de identidade para o navegador e o Worker.
- [route.ts](../../services/frontend/src/features/identity/layout/route.ts) — Declara os títulos das telas de conta e das quatro páginas de **Minha conta**, monta com o nome curto do site o título **Entrar no …** (`screenTitle`) e a frase de abertura da entrada (`entryLead`), que a página e a janela de acesso compartilham, e resolve a tela pelo caminho ou pelo parâmetro `conta`, levando à entrada quem abre uma página de configurações sem sessão.
- [navigation.ts](../../services/frontend/src/features/identity/layout/navigation.ts) — Mantém o endereço de confirmação em memória e acompanha a mudança de etapa na aba.
- [status.tsx](../../services/frontend/src/features/identity/layout/status.tsx) — Compõe o cartão das telas públicas de conta com um marcador que identifica a etapa, com o retorno ao início ou ao login, o título focável, a descrição e a etapa animada. O contexto `IdentityFrame` troca a moldura: na página, o cartão usa `h1`, atualiza o título da aba e leva o foco ao título quando ele muda; na janela de acesso, usa `h2` como nome da janela e dispensa o retorno ao início.
- [page.tsx](../../services/frontend/src/features/identity/layout/page.tsx) — Escolhe a tela pela rota: as páginas de **Minha conta** com a sessão e, no cartão de conta, o cadastro, a confirmação do e-mail, que recebe a política de confirmação, a entrada e a recuperação, que montam o próprio cartão, com o endereço de entrada conforme a política de acesso.

**[features/identity/dialog/](../../services/frontend/src/features/identity/dialog/)**

- [index.ts](../../services/frontend/src/features/identity/dialog/index.ts) — Expõe `watchDialog`, que liga a janela de acesso, e `openAccess`, que abre um passo da janela por código.
- [watch.ts](../../services/frontend/src/features/identity/dialog/watch.ts) — Liga a janela para quem não entrou: troca os endereços antigos de entrada, cadastro, confirmação e recuperação pelo início com `?acesso=`, intercepta por delegação os cliques que `clickedStep` reconhece e acompanha **Voltar** e **Avançar** pelo `popstate`. `openAccess` grava o passo e o `next` seguro numa nova entrada do histórico, ou substitui a atual ao trocar de passo, e carrega `host.tsx` só no primeiro uso. Se o módulo da janela não carrega, esquece a falha para o próximo clique e segue o endereço do próprio link.
- [host.tsx](../../services/frontend/src/features/identity/dialog/host.tsx) — Monta numa raiz React própria o `<dialog>` de acesso, que abre como modal, consulta a sessão, mostra o passo pedido ou o aviso **Acesso indisponível** e leva o foco ao primeiro campo, inclusive no passo carregado sob demanda, como o acesso da equipe. Fecha com Escape, **Fechar** ou um clique no fundo, exceto durante um envio ou com o foco num aviso, volta no histórico quando a abertura criou uma entrada, anima a saída e devolve o foco a quem abriu ou ao botão do menu, já fechado, que continha esse controle. A altura da janela acompanha a troca de etapa com `useAnimatedSize`.
- [steps.tsx](../../services/frontend/src/features/identity/dialog/steps.tsx) — Escolhe o conteúdo da janela pelo passo: a entrada com a frase de abertura, que leva ao destino calculado por `arrival`; o cadastro e a confirmação do e-mail, com o endereço trocado para `confirmacao` depois do cadastro; a recuperação; e o acesso da equipe, carregado sob demanda, que leva a `next` ou a `/admin` e vai direto à área editorial quando já existe sessão editorial. Com login obrigatório, o passo `equipe` usa a entrada de estudante, e `Waiting` mostra o esqueleto enquanto a sessão carrega.

**[features/identity/links/](../../services/frontend/src/features/identity/links/)**

- [address.ts](../../services/frontend/src/features/identity/links/address.ts) — Aceita em `next` só o que `returnPath` aceita, com `/admin` apenas no acesso da equipe. `withStep` grava ou retira do endereço o passo e o destino, `arrival` escolhe a chegada depois da entrada (o `next`, o painel com login obrigatório ou a mesma página sem o passo) e `legacyAddress` monta o endereço antigo de cada passo, que funciona sem JavaScript.
- [clicks.ts](../../services/frontend/src/features/identity/links/clicks.ts) — Reconhece em `clickedStep` os cliques sem tecla modificadora nos links de entrada da mesma origem e no **Acesso da equipe** do menu **Mais** e devolve o link, o endereço e o passo.
- [index.ts](../../services/frontend/src/features/identity/links/index.ts) — Expõe os passos, os endereços e o reconhecimento dos cliques da janela de acesso.
- [steps.ts](../../services/frontend/src/features/identity/links/steps.ts) — Declara os passos da janela (`entrar`, `cadastro`, `confirmacao`, `recuperar` e `equipe`) e lê o passo de `?acesso=` ou dos endereços antigos (`/entrar`, `/cadastro` e `/?conta=`).

**[features/identity/account/](../../services/frontend/src/features/identity/account/)**

- [index.ts](../../services/frontend/src/features/identity/account/index.ts) — Expõe as páginas de **Minha conta**.
- [account.tsx](../../services/frontend/src/features/identity/account/account.tsx) — Monta as páginas de **Minha conta** na moldura de configurações, com o título e a descrição de cada uma, e escolhe entre **Perfil**, **Segurança**, **Aparência** e **Caderno**, relendo a sessão quando os métodos de verificação mudam.
- [profile.tsx](../../services/frontend/src/features/identity/account/profile.tsx) — Apresenta o **Perfil** com o e-mail, que quebra antes da arroba, o nome de usuário, o cargo com o que ele permite e a seção **Sessão**, em que a linha **Sessão neste aparelho** oferece **Sair da conta**, que encerra a sessão e leva à entrada.
- [username.tsx](../../services/frontend/src/features/identity/account/username.tsx) — Expande a linha do nome de usuário, que mostra o nome atual, para definir, editar ou remover o identificador opcional da conta, com a regra de formato junto ao campo.

**[features/identity/preferences/](../../services/frontend/src/features/identity/preferences/)**

- [index.ts](../../services/frontend/src/features/identity/preferences/index.ts) — Expõe as páginas **Aparência** e **Caderno** de Minha conta.
- [appearance.tsx](../../services/frontend/src/features/identity/preferences/appearance.tsx) — Apresenta a página **Aparência** com as amostras do grupo de rádios **Tema da interface**, em controle segmentado com **Claro**, **Escuro** e **Sistema**, e o botão **Pausar animações**, que torna imediato todo movimento, como o movimento reduzido, para as animações em laço e troca o rótulo para **Retomar animações**. Os dois controles usam os mesmos ganchos do painel de aparência do cabeçalho.
- [notebook.tsx](../../services/frontend/src/features/identity/preferences/notebook.tsx) — Apresenta a página **Caderno** com **Abrir meu caderno** e a linha perigosa **Apagar todos os dados do caderno**, com o botão **Apagar meu caderno**, e anuncia a exclusão concluída.
- [erase.tsx](../../services/frontend/src/features/identity/preferences/erase.tsx) — Confirma **Apagar meu caderno** numa janela que começa em **Cancelar**, envia `DELETE /api/notebook` pelo cliente do caderno, com a conta da página em `X-Atlas-Student`, recarrega a aba quando a API responde `OWNER_MISMATCH`, ignora Escape enquanto a exclusão aguarda, mostra a recusa na própria janela e fecha com a animação de saída.

**[features/identity/settings/](../../services/frontend/src/features/identity/settings/)**

- [index.ts](../../services/frontend/src/features/identity/settings/index.ts) — Expõe a moldura e o cabeçalho das páginas de configurações, a seção, a linha expansível, a marca de disponibilidade, o grupo **Conta** e o menu da conta.
- [frame.tsx](../../services/frontend/src/features/identity/settings/frame.tsx) — Define a moldura das páginas de configurações, centralizada ou larga, e o cabeçalho com o caminho opcional, o título focável, a descrição, as ações e um conteúdo extra, como abas.
- [rows.tsx](../../services/frontend/src/features/identity/settings/rows.tsx) — Oferece a seção de configurações com título, descrição e conteúdo lateral, em linhas ou em blocos, com o `footer` opcional que fecha a caixa, como o rodapé de ações, e a linha expansível que abre um formulário curto pelo botão com a seta. `Availability` desenha a marca neutra de um valor ligado, a confirmação cinza sobre o tom de seleção, ou desligado, um círculo vazio.
- [links.ts](../../services/frontend/src/features/identity/settings/links.ts) — Declara o grupo **Conta** do menu de configurações com **Perfil**, **Segurança**, **Aparência** e **Caderno**, cada um com ícone e palavras-chave para a busca.
- [menu.ts](../../services/frontend/src/features/identity/settings/menu.ts) — Monta o menu **Configurações da conta** com o grupo **Conta**, seguido dos grupos da equipe só para editores e administradores; o nome de quem entrou fica só na linha da conta do pé.

**[features/identity/staff/](../../services/frontend/src/features/identity/staff/)**

- [index.ts](../../services/frontend/src/features/identity/staff/index.ts) — Expõe o acesso da equipe, a página **Conta editorial** e a saída da sessão editorial pelo menu da conta.
- [login.tsx](../../services/frontend/src/features/identity/staff/login.tsx) — Apresenta o acesso da equipe no cartão das telas de conta, com usuário, senha, **Entrar na área editorial** e o link **Entrar como estudante**. `StaffPanel` recebe a ação de chegada, que a janela de acesso usa para seguir à área editorial, e `Login`, usado na página `/admin`, recarrega a página depois da entrada.
- [password.tsx](../../services/frontend/src/features/identity/staff/password.tsx) — Monta a **Conta editorial**: com a conta de estudante da equipe, leva à página **Segurança**; com a sessão editorial própria, troca a senha numa caixa com **Alterar senha** no rodapé, avisando que as outras sessões serão encerradas, e oferece **Sair da área editorial** na linha **Sessão neste aparelho**.
- [signout.ts](../../services/frontend/src/features/identity/staff/signout.ts) — Encerra a sessão editorial própria quando a pessoa escolhe **Sair da área editorial** no menu da conta (`data-team-signout`), marca o link como ocupado e volta a `/admin`; se a saída falhar, ou sem JavaScript, o link leva à **Conta editorial**, que oferece a mesma saída.

**[features/identity/password/](../../services/frontend/src/features/identity/password/)**

- [index.ts](../../services/frontend/src/features/identity/password/index.ts) — Expõe o campo de senha compartilhado pelas telas de conta.
- [field.tsx](../../services/frontend/src/features/identity/password/field.tsx) — Rotula o campo de senha e permite revelar e ocultar o valor com um botão associado ao campo. Numa senha nova, liga a digitação e o envio inválido à regra, e descreve o campo pela regra desde o início.
- [requirement.tsx](../../services/frontend/src/features/identity/password/requirement.tsx) — Mede o comprimento da senha nova, inclusive o tamanho máximo aceito, e desenha a regra numa abertura que só se desenrola quando há o que mostrar, com uma região discreta que anuncia o novo estado do comprimento.
- [rule.ts](../../services/frontend/src/features/identity/password/rule.ts) — Guarda o estado da regra de uma senha nova: mostra a regra depois do primeiro caractere ou de um envio inválido, a recolhe quando o campo fica vazio e só anuncia o comprimento quando ele muda de faixa (curto, adequado ou longo demais).

**[features/identity/screen/](../../services/frontend/src/features/identity/screen/)**

- [index.ts](../../services/frontend/src/features/identity/screen/index.ts) — Expõe os formulários de login, cadastro e verificação ao componente de página.
- [inbox.tsx](../../services/frontend/src/features/identity/screen/inbox.tsx) — Apresenta no cartão de conta as instruções para confirmar o e-mail, com o prazo do link, mostra o endereço informado e permite o reenvio depois do cadastro na mesma aba. `Instructions` orienta quem abre **Verificar e-mail** sem o link: explica sem tom de alerta como concluir o cadastro, lista os passos em **Como confirmar**, ou avisa que a instalação não pede confirmação, e oferece **Voltar para a entrada** como ação principal.
- [login.tsx](../../services/frontend/src/features/identity/screen/login.tsx) — Autentica com e-mail e senha, oferece **Lembrar de mim**, **Esqueci minha senha** quando a recuperação está disponível e **Criar conta** quando o cadastro está aberto, anuncia a troca de senha concluída e abre o desafio de segundo fator quando a API exige. Ao concluir, segue para o destino recebido em `target`, como o que a janela de acesso calcula, ou para o destino seguro do endereço.
- [register.tsx](../../services/frontend/src/features/identity/screen/register.tsx) — Apresenta no cartão de conta o cadastro de estudante conforme a política da instalação, leva à confirmação do e-mail quando ela é exigida e explica o cadastro fechado ou recebido num texto neutro com **Entrar** como ação principal, sem repetir o retorno à entrada no topo.
- [verify.tsx](../../services/frontend/src/features/identity/screen/verify.tsx) — Retira o token do fragmento da URL e anima o conteúdo ao passar das instruções à verificação e à confirmação do e-mail, que fica num texto neutro com **Entrar**. Só a verificação com o token mostra o retorno à entrada no topo; as instruções já terminam em **Voltar para a entrada**.

**[features/identity/session/](../../services/frontend/src/features/identity/session/)**

- [index.ts](../../services/frontend/src/features/identity/session/index.ts) — Reúne o cliente HTTP, os tipos de sessão e a identificação dos dados locais de cada aluno.
- [model.ts](../../services/frontend/src/features/identity/session/model.ts) — Valida o estado de autenticação retornado pela API e traduz cargos para a interface.
- [request.ts](../../services/frontend/src/features/identity/session/request.ts) — Consulta e altera os recursos de conta no mesmo domínio com cache desativado.
- [scope.ts](../../services/frontend/src/features/identity/session/scope.ts) — Deriva nomes distintos de armazenamento local a partir do identificador opaco do estudante.
- [navigation.ts](../../services/frontend/src/features/identity/session/navigation.ts) — Reconhece os endereços das telas de conta, inclusive as páginas de **Minha conta**, e monta em `homeEntry` o redirecionamento de quem não tem sessão quando o login é obrigatório: a entrada, o cadastro e os caminhos protegidos vão para a janela no início (`/?acesso=entrar` ou `/?acesso=cadastro`), com `next` nos caminhos de estudo, e a verificação do e-mail continua em `/?conta=verificar`. Define em `returnPath` a regra única de `next`, usada também pela janela no navegador: páginas de estudo, do caderno e da conta, `/admin` só para a equipe, nunca `/api/`, com os filtros conhecidos e sem dados privados; o destino pós-login leva ao **Perfil** por padrão.

**[features/identity/recovery/](../../services/frontend/src/features/identity/recovery/)**

- [index.ts](../../services/frontend/src/features/identity/recovery/index.ts) — Expõe o pedido de link e a redefinição da senha.
- [request.tsx](../../services/frontend/src/features/identity/recovery/request.tsx) — Monta o cartão **Recuperar senha**, envia o e-mail informado e apresenta a mesma confirmação para todos os endereços. Sem recuperação disponível, mostra a explicação da recuperação indisponível com **Voltar para a entrada** apontando para o endereço recebido em `login`, sem o retorno repetido no topo.
- [challenge.ts](../../services/frontend/src/features/identity/recovery/challenge.ts) — Consulta o método exigido pelo link, obtém a prova correspondente e renova o desafio de passkey quando o estudante tenta novamente.
- [reset.tsx](../../services/frontend/src/features/identity/recovery/reset.tsx) — Monta o cartão **Redefinir senha**, encaminha um token presente ao formulário de redefinição, mostra a espera enquanto lê o fragmento e a falha quando falta o token e, sem recuperação disponível, a explicação com **Voltar para a entrada** apontando para o endereço recebido em `login`, sem o retorno repetido no topo.
- [form.tsx](../../services/frontend/src/features/identity/recovery/form.tsx) — Mostra a senha nova e a prova exigida, confirma a troca e encaminha ao login.

**[features/identity/controls/](../../services/frontend/src/features/identity/controls/)**

- [index.ts](../../services/frontend/src/features/identity/controls/index.ts) — Expõe o formulário de ação, os campos rotulados de e-mail, senha e credenciais, o aviso, a janela modal e o fechamento animado das janelas, usados pelas telas de conta e pela área editorial.
- [action.tsx](../../services/frontend/src/features/identity/controls/action.tsx) — Monta o formulário com a classe do contexto, reúne **Cancelar** e o envio na linha de ações ou no rodapé entregue por `footer`, como o das caixas de configurações, troca o rótulo do botão por **Aguarde…** sem mudar a largura, mostra a recusa ligada aos campos, abaixo do botão ou acima do rodapé, e anuncia o resultado.
- [submission.ts](../../services/frontend/src/features/identity/controls/submission.ts) — Controla o envio do formulário, evita submissões simultâneas e converte falhas em avisos de confirmação.
- [dialog.tsx](../../services/frontend/src/features/identity/controls/dialog.tsx) — Mantém a janela modal de conta aberta até concluir a transição de saída e devolve o foco ao controle de origem. `closeModal` fecha outras janelas nativas depois da animação de saída, como a janela de acesso, a exclusão de registro e **Apagar meu caderno**.
- [field.tsx](../../services/frontend/src/features/identity/controls/field.tsx) — Associa rótulo, campo e dica pelo identificador nos formulários de conta e oferece os campos de e-mail e de credenciais.

### Fatores de autenticação

A verificação em duas etapas, as passkeys, o aplicativo autenticador, a recuperação por e-mail e a página **Segurança**.

**[features/factors/](../../services/frontend/src/features/factors/)**

- [index.ts](../../services/frontend/src/features/factors/index.ts) — Reúne os fatores da conta, a página **Segurança**, a configuração e a verificação.

**[features/factors/account/](../../services/frontend/src/features/factors/account/)**

- [index.ts](../../services/frontend/src/features/factors/account/index.ts) — Expõe a gestão dos métodos de verificação da conta.
- [account.tsx](../../services/frontend/src/features/factors/account/account.tsx) — Reúne na seção **Verificação em duas etapas** a situação **Ativada** ou **Desativada** com a marca neutra de disponibilidade, os métodos cadastrados, o carregamento e a falha com **Tentar novamente**, e abre a janela para configurar ou remover um método, levando o foco ao título ao concluir.
- [passkeys.tsx](../../services/frontend/src/features/factors/account/passkeys.tsx) — Apresenta a linha **Chaves de acesso** com **Cadastrar chave de acesso** e a lista das chaves cadastradas, cada uma com o nome, a data e a remoção.
- [registry.tsx](../../services/frontend/src/features/factors/account/registry.tsx) — Carrega o inventário autenticado de métodos, descartando respostas antigas, e apresenta a linha do aplicativo autenticador, com a configuração ou a remoção, as passkeys e o estado de carregamento.

**[features/factors/methods/](../../services/frontend/src/features/factors/methods/)**

- [credential.ts](../../services/frontend/src/features/factors/methods/credential.ts) — Executa as cerimônias WebAuthn com o autenticador do aparelho e entrega as respostas à API da mesma origem.
- [index.ts](../../services/frontend/src/features/factors/methods/index.ts) — Expõe a preparação do autenticador, o campo de código e as cerimônias de passkey.
- [provision.tsx](../../services/frontend/src/features/factors/methods/provision.tsx) — Valida o endereço otpauth, gera o QR no navegador e oferece a chave de configuração manual.

**[features/factors/security/](../../services/frontend/src/features/factors/security/)**

- [index.ts](../../services/frontend/src/features/factors/security/index.ts) — Expõe a página **Segurança** de Minha conta.
- [page.tsx](../../services/frontend/src/features/factors/security/page.tsx) — Monta a página **Segurança** com a troca de senha na seção **Acesso**, a verificação em duas etapas e a recuperação de senha.
- [password.tsx](../../services/frontend/src/features/factors/security/password.tsx) — Expande a linha **Senha** para trocar a senha atual pela nova e leva à entrada com o aviso de senha alterada, porque a troca encerra as sessões.
- [recovery.tsx](../../services/frontend/src/features/factors/security/recovery.tsx) — Informa em **Recuperação de senha**, com a marca neutra de disponibilidade, se o link por e-mail está disponível e explica como usá-lo, com o prazo de 15 minutos e o código do autenticador pedido às contas com TOTP.

**[features/factors/setup/](../../services/frontend/src/features/factors/setup/)**

- [index.ts](../../services/frontend/src/features/factors/setup/index.ts) — Expõe a janela de configuração e remoção de um método de verificação e o tipo da escolha feita em Minha conta.
- [dialog.tsx](../../services/frontend/src/features/factors/setup/dialog.tsx) — Coordena na janela modal a confirmação de posse ou a remoção do método escolhido e fecha a janela após a transição de saída.
- [flow.ts](../../services/frontend/src/features/factors/setup/flow.ts) — Inicia o cadastro da passkey ou do autenticador com a senha atual e conclui a ativação ou a remoção na API da conta.
- [steps.tsx](../../services/frontend/src/features/factors/setup/steps.tsx) — Apresenta a senha, a confirmação de passkey, o vínculo do autenticador ou o alerta de remoção conforme a etapa.

**[features/factors/verification/](../../services/frontend/src/features/factors/verification/)**

- [index.ts](../../services/frontend/src/features/factors/verification/index.ts) — Expõe a segunda etapa de login, as opções de método e a prova e os estados da recuperação de senha.
- [challenge.tsx](../../services/frontend/src/features/factors/verification/challenge.tsx) — Oferece as passkeys e o aplicativo autenticador disponíveis para confirmar o acesso atual.
- [methods.tsx](../../services/frontend/src/features/factors/verification/methods.tsx) — Exibe o método disponível ou um grupo acessível de opções de segundo fator.
- [recovery.tsx](../../services/frontend/src/features/factors/verification/recovery.tsx) — Apresenta a nova senha e a prova exigida na redefinição, a verificação do link em andamento e a falha que pede outra tentativa ou outro link.
- [status.tsx](../../services/frontend/src/features/factors/verification/status.tsx) — Apresenta a confirmação da recuperação em tom neutro, com o ícone num ladrilho, e os avisos de alerta e falha com título e tom. `RecoveryUnavailable` explica, sem tom de alerta, que a instalação não envia e-mails de recuperação, lista os próximos passos em **Como voltar a entrar** e oferece **Voltar para a entrada** como ação principal.

### Caderno da conta

<details>
<summary>Arquivos de <code>features/notebook/</code></summary>

**[features/notebook/](../../services/frontend/src/features/notebook/)**

- [index.ts](../../services/frontend/src/features/notebook/index.ts) — Carrega o estilo do caderno e expõe suas rotas, carregador e tela.

**[features/notebook/calendar/](../../services/frontend/src/features/notebook/calendar/)**

- [index.ts](../../services/frontend/src/features/notebook/calendar/index.ts) — Expõe a tela de revisão espaçada pelo componente `Calendar`.
- [page.tsx](../../services/frontend/src/features/notebook/calendar/page.tsx) — Lê os planos de revisão da conta depois da primeira troca do caderno, com `useRecords`, separa as etapas vencidas e põe Começar revisão de hoje no cabeçalho, seguida de Para hoje e do calendário.
- [plans.tsx](../../services/frontend/src/features/notebook/calendar/plans.tsx) — Monta o calendário com um grupo numerado por habilidade e as etapas em linha do tempo, com a fila manual e o caderno de erros no rodapé da caixa; sem revisões, mostra o estado vazio padrão com o ícone do calendário.
- [session.tsx](../../services/frontend/src/features/notebook/calendar/session.tsx) — Lista em Para hoje as questões que já venceram, cada linha levando à questão, ou mostra o estado vazio padrão **Nenhuma revisão vence hoje** com a marca cinza e a próxima retomada; enquanto as revisões abrem, mostra uma linha de espera e anima a altura quando o conteúdo chega.
- [stage.tsx](../../services/frontend/src/features/notebook/calendar/stage.tsx) — Apresenta uma etapa com marcador de situação, que vira uma marca cinza quando concluída, e a linha de metadados com data e etiqueta neutra, e torna a linha inteira o acesso à questão disponível.

**[features/notebook/collection/](../../services/frontend/src/features/notebook/collection/)**

- [browser.tsx](../../services/frontend/src/features/notebook/collection/browser.tsx) — Ordena os registros, aplica a coleção e a busca do endereço, mostra a barra de filtros, marca a lista pronta para a entrada animada dos novos registros e conduz a remoção confirmada. A área dos registros anima a altura ao filtrar, os registros que saem esperam a saída com `useLeaving`, e o aviso de lista vazia esmaece.
- [index.ts](../../services/frontend/src/features/notebook/collection/index.ts) — Expõe a tela `Collection` para navegar pelos registros e a lista `distinct` com o tipo `RecordItem`.
- [model.ts](../../services/frontend/src/features/notebook/collection/model.ts) — Monta cada linha com o tipo, o ícone e as marcas de `labels`, o título sem ponto médio, o resumo e o texto pesquisável, e usa “Registro” para coleções sem nome. Reconhece as cópias de conflito pelo identificador, marca `copy`, tira “(outro aparelho)” do título e leva a cópia de rascunho ao endereço do rascunho com `?copia=`. `distinct` deixa de fora os registros apagados e os ajustes, junta à aula concluída a atividade de treino concluída com o mesmo título, guardada em `twins`, e ordena do mais recente ao mais antigo; o caderno e **Continuar estudando** usam essa mesma lista.
- [removal.ts](../../services/frontend/src/features/notebook/collection/removal.ts) — Guarda o pedido de remoção e a linha que sai e grava no caderno da conta a remoção do registro e das atividades de treino juntadas a ele, estas primeiro.
- [row.tsx](../../services/frontend/src/features/notebook/collection/row.tsx) — Apresenta um registro em linha com o ícone num quadro neutro, tipo, data (com a hora nas cópias de conflito) e estados com ícone cinza na linha de metadados e o texto marcado pela busca. A linha inteira abre o conteúdo, Remover fica separado por um fio, centralizado na linha, e a linha alterada em outro aparelho pisca ao chegar.

**[features/notebook/filters/](../../services/frontend/src/features/notebook/filters/)**

- [bar.tsx](../../services/frontend/src/features/notebook/filters/bar.tsx) — Monta o `FilterBar` compartilhado com a coleção em menu, com as contagens de cada coleção, anuncia o total filtrado e anima a altura da barra com `Settle` quando **Limpar filtros** aparece ou some, para que a lista não salte no celular.
- [index.ts](../../services/frontend/src/features/notebook/filters/index.ts) — Expõe a barra e o estado dos filtros do caderno.
- [state.ts](../../services/frontend/src/features/notebook/filters/state.ts) — Lê e grava `colecao` e `busca` no endereço sem recarregar, trata os links e o envio da barra no navegador, filtra enquanto se digita e devolve o foco ao controle de origem.

**[features/notebook/highlight/](../../services/frontend/src/features/notebook/highlight/)**

- [fresh.ts](../../services/frontend/src/features/notebook/highlight/fresh.ts) — Marca por um instante a linha cujo registro mudou depois de aberta.
- [index.ts](../../services/frontend/src/features/notebook/highlight/index.ts) — Expõe a normalização da busca, a marcação de trechos e o destaque de mudança.
- [marked.tsx](../../services/frontend/src/features/notebook/highlight/marked.tsx) — Normaliza acentos e caixa e envolve em marca-texto os trechos que correspondem à busca.

**[features/notebook/labels/](../../services/frontend/src/features/notebook/labels/)**

- [index.ts](../../services/frontend/src/features/notebook/labels/index.ts) — Expõe os nomes das coleções, o tipo de cada registro, a classificação das conclusões e as marcas da resposta.
- [kinds.ts](../../services/frontend/src/features/notebook/labels/kinds.ts) — Dá nome às coleções do filtro, com **Aulas e atividades** para as conclusões, e o tipo e o ícone de cada registro: a aula concluída no leitor diz **Aula concluída**, e a atividade do treino diz o que foi feito pelo campo `activity` (**Aula concluída**, **Exercício concluído**, **Questão respondida** ou **Redação concluída**), ou **Atividade concluída** quando o registro não traz o tipo; as cópias de conflito dizem **Cópia de rascunho** ou **Cópia de anotação**. `completion` separa a aula concluída das atividades do treino que podem se juntar a ela; questões e redações do treino nunca se juntam.
- [marks.ts](../../services/frontend/src/features/notebook/labels/marks.ts) — Escreve o resultado da resposta e a fila de revisão como marcas neutras com ícone e troca por vírgula o ponto médio digitado nos títulos e põe a prova antes de “Questão N” no título da resposta.

**[features/notebook/layout/](../../services/frontend/src/features/notebook/layout/)**

- [box.tsx](../../services/frontend/src/features/notebook/layout/box.tsx) — Monta a caixa `.sheet` do caderno com o título focável e a área de metadados.
- [frame.tsx](../../services/frontend/src/features/notebook/layout/frame.tsx) — Monta cada página do caderno com conta em `SettingsPage`, com o título, a descrição, a ação principal e o aviso da sincronização que pede atenção, exceto na página **Sincronização**, que já mostra o estado na linha **Este navegador**, e a de quem visita com o cabeçalho de página.
- [index.ts](../../services/frontend/src/features/notebook/layout/index.ts) — Expõe a caixa, a moldura, o menu e as aberturas das rotas.
- [menu.ts](../../services/frontend/src/features/notebook/layout/menu.ts) — Define o menu de configurações do caderno, com a busca **Buscar no caderno** e os grupos de **Meu caderno**, **Revisão espaçada**, **Caderno de erros**, **Estudar sem rede** e **Sincronização**, que a busca também encontra por apagar ou excluir, só para quem entrou.
- [pages.ts](../../services/frontend/src/features/notebook/layout/pages.ts) — Define o título e a descrição de cada rota do caderno.

**[features/notebook/overview/](../../services/frontend/src/features/notebook/overview/)**

- [compose.tsx](../../services/frontend/src/features/notebook/overview/compose.tsx) — Escreve uma anotação com título no campo simples que se abre no topo dos registros.
- [empty.tsx](../../services/frontend/src/features/notebook/overview/empty.tsx) — Mostra Nenhum registro no caderno no estado vazio padrão `EmptyState`, com **Explorar aulas**, **Responder questões** e **Escrever uma redação**; antes da leitura, guarda o mesmo estado invisível sob duas linhas de espera `WaitingRows`, para ocupar a mesma altura.
- [index.ts](../../services/frontend/src/features/notebook/overview/index.ts) — Expõe a visão geral `Book` do caderno.
- [page.tsx](../../services/frontend/src/features/notebook/overview/page.tsx) — Monta Meu caderno com Nova anotação no cabeçalho, a contagem dos registros, a escrita e a coleção, lida com `useRecords` depois da primeira troca; até lá, mostra o estado pendente na altura do estado vazio.

**[features/notebook/review/](../../services/frontend/src/features/notebook/review/)**

- [errors.tsx](../../services/frontend/src/features/notebook/review/errors.tsx) — Monta as questões classificadas, lidas com `useRecords` depois da primeira troca, com o filtro por causa e devolve o foco ao título quando a última classificação sai. As questões que saem ao trocar a causa esperam a saída com `useLeaving`. Sem classificações, mostra o estado vazio padrão com **Praticar questões**.
- [index.ts](../../services/frontend/src/features/notebook/review/index.ts) — Expõe a tela do caderno de erros.
- [mistake.tsx](../../services/frontend/src/features/notebook/review/mistake.tsx) — Apresenta uma questão classificada com a matéria e a data, **Sua resposta** com o × neutro e **Motivo** como pares de rótulo e valor em tons neutros numa linha de metadados, Praticar de novo e a edição da classificação.
- [practice.tsx](../../services/frontend/src/features/notebook/review/practice.tsx) — Procura outra questão do assunto, leva o foco à questão encontrada e agenda a revisão espaçada.
- [reasons.tsx](../../services/frontend/src/features/notebook/review/reasons.tsx) — Filtra as questões por causa com etiquetas de seleção e contagem e oferece a edição ou a remoção da classificação.

**[features/notebook/screens/](../../services/frontend/src/features/notebook/screens/)**

- [access.ts](../../services/frontend/src/features/notebook/screens/access.ts) — Lê a sessão do estudante no carregamento do servidor e entrega à página se há conta e se o cadastro está aberto.
- [guest.tsx](../../services/frontend/src/features/notebook/screens/guest.tsx) — Mostra ao visitante o título da página e uma caixa compacta com o estado vazio padrão **Entre para usar seu caderno**, a explicação e **Entrar** e **Criar conta** voltando à mesma página.
- [index.ts](../../services/frontend/src/features/notebook/screens/index.ts) — Expõe a correspondência de rotas, o carregador e o componente de página do caderno.
- [notices.tsx](../../services/frontend/src/features/notebook/screens/notices.tsx) — Mostra no caderno o aviso de que a sincronização acontece pela conta quando a pessoa chega do endereço antigo /sincronizar.
- [page.tsx](../../services/frontend/src/features/notebook/screens/page.tsx) — Resolve a tela de cada rota entre visitante, conta, leitura sem rede e sincronização, com a coluna de configurações para quem entrou.

**[features/notebook/settings/](../../services/frontend/src/features/notebook/settings/)**

- [index.ts](../../services/frontend/src/features/notebook/settings/index.ts) — Expõe a página Sincronização e a exclusão do caderno.
- [page.tsx](../../services/frontend/src/features/notebook/settings/page.tsx) — Mostra em **Estado** a linha **Este navegador** com **Sincronizar agora** e, em **Dados do caderno**, a linha **Apagar todos os dados do caderno** com **Apagar meu caderno** e confirmação.
- [sync.tsx](../../services/frontend/src/features/notebook/settings/sync.tsx) — Desenha **Sincronizar agora**, desativado sem conexão e marcado como ocupado da troca pedida até ela terminar.

**[features/notebook/shared/](../../services/frontend/src/features/notebook/shared/)**

- [actions.tsx](../../services/frontend/src/features/notebook/shared/actions.tsx) — Fornece o carregamento e a execução de tarefas, os avisos e os destinos de registros.
- [confirm.tsx](../../services/frontend/src/features/notebook/shared/confirm.tsx) — Exibe a confirmação de uma ação destrutiva e informa se ela foi confirmada ou cancelada.
- [index.ts](../../services/frontend/src/features/notebook/shared/index.ts) — Expõe os auxiliares assíncronos, avisos, confirmações, transições e causas das telas do caderno.
- [motion.tsx](../../services/frontend/src/features/notebook/shared/motion.tsx) — Abre e recolhe painéis com transição e fecha o diálogo modal depois da saída compartilhada da própria janela.
- [reasons.ts](../../services/frontend/src/features/notebook/shared/reasons.ts) — Define as quatro causas exibidas na correção e normaliza classificações antigas.

### Sincronização do caderno

O motor do caderno da conta: o IndexedDB por conta, a troca com a API, o socket em tempo real, o dono do aparelho e o Service Worker do leitor sem rede.

**[features/sync/](../../services/frontend/src/features/sync/)**

- [index.ts](../../services/frontend/src/features/sync/index.ts) — Expõe a exclusão do caderno, os registros e o estado da sincronização para as páginas.

**[features/sync/answers/](../../services/frontend/src/features/sync/answers/)**

- [answers.ts](../../services/frontend/src/features/sync/answers/answers.ts) — Grava tentativas, motivos de erro e decisões de revisão, monta as tentativas a partir dos registros e lê com `readAttempt` a tentativa de uma questão pela chave.
- [index.ts](../../services/frontend/src/features/sync/answers/index.ts) — Expõe as respostas, os planos de revisão e o resumo do caderno.
- [plans.ts](../../services/frontend/src/features/sync/answers/plans.ts) — Consulta habilidades de uma questão, agenda as etapas na fila de revisão e procura outra questão do mesmo assunto.
- [summary.ts](../../services/frontend/src/features/sync/answers/summary.ts) — Conta registros, revisões vencidas e erros classificados para as abas.

**[features/sync/client/](../../services/frontend/src/features/sync/client/)**

- [api.ts](../../services/frontend/src/features/sync/client/api.ts) — Chama `/api/notebook/changes` e `/api/notebook` com o id do cliente e a conta esperada em `X-Atlas-Student` e converte as recusas em `RemoteError`.
- [errors.ts](../../services/frontend/src/features/sync/client/errors.ts) — Define `RemoteError`, `RecordTooLarge` e o reconhecimento de `OWNER_MISMATCH` e de outros códigos da API.
- [index.ts](../../services/frontend/src/features/sync/client/index.ts) — Expõe o cliente da API do caderno, seus erros e a conversão dos registros.
- [rows.ts](../../services/frontend/src/features/sync/client/rows.ts) — Converte os registros para ids `coleção:registro` nos dois sentidos e mede o conteúdo enviado contra o limite de 64 KiB.

**[features/sync/control/](../../services/frontend/src/features/sync/control/)**

- [erase.ts](../../services/frontend/src/features/sync/control/erase.ts) — Apaga o caderno sob a trava da sincronização: pede a exclusão à API e só então limpa a cópia do aparelho e grava um ponto de sincronização com época nova.
- [index.ts](../../services/frontend/src/features/sync/control/index.ts) — Expõe a exclusão do caderno, o agendamento das trocas, a trava entre abas e a troca de conta.
- [schedule.ts](../../services/frontend/src/features/sync/control/schedule.ts) — Executa uma troca por vez numa instância de `Scheduler`, presa à conta que a aba conhecia no início, avisa as telas quando algo chegou, refaz a troca interrompida por uma exclusão e, diante de `OWNER_MISMATCH`, recarrega a aba.
- [session.ts](../../services/frontend/src/features/sync/control/session.ts) — Traduz as falhas em estados, guarda a trava `atlas-notebook-sync-<conta>` entre abas, recupera a hora da última troca e trata a troca de conta.

**[features/sync/database/](../../services/frontend/src/features/sync/database/)**

- [compare.ts](../../services/frontend/src/features/sync/database/compare.ts) — Compara valores de registros sem depender da ordem dos campos.
- [index.ts](../../services/frontend/src/features/sync/database/index.ts) — Expõe abertura, leitura, transações e comparação de IndexedDB junto aos tipos persistidos.
- [io.ts](../../services/frontend/src/features/sync/database/io.ts) — Encapsula a abertura de bancos, os pedidos de leitura e a conclusão de transações.
- [schema.ts](../../services/frontend/src/features/sync/database/schema.ts) — Define a estrutura de armazenamento do caderno e abre o banco IndexedDB da conta.
- [types.ts](../../services/frontend/src/features/sync/database/types.ts) — Descreve registros, perfis, aparelhos e o estado de sincronização guardados no navegador.

**[features/sync/exchange/](../../services/frontend/src/features/sync/exchange/)**

- [exchange.ts](../../services/frontend/src/features/sync/exchange/exchange.ts) — Troca as mudanças em nome da conta dona da cópia local, recebe as páginas pelo cursor, recarrega a conta inteira diante de `CURSOR_EXPIRED` e envia os registros pendentes.
- [index.ts](../../services/frontend/src/features/sync/exchange/index.ts) — Expõe a troca e a interrupção por exclusão do caderno.
- [ledger.ts](../../services/frontend/src/features/sync/exchange/ledger.ts) — Guarda o ponto de sincronização da troca, adota as cópias antigas na primeira troca da conta e interrompe a troca quando a época muda durante uma exclusão.
- [send.ts](../../services/frontend/src/features/sync/exchange/send.ts) — Envia os registros pendentes em lotes de até 100 e 1 MiB, divide o lote grande demais e deixa pendente, fora da troca, o registro que sozinho passa do limite.

**[features/sync/live/](../../services/frontend/src/features/sync/live/)**

- [address.ts](../../services/frontend/src/features/sync/live/address.ts) — Monta o endereço do WebSocket com o id do cliente e a conta esperada e lê as mensagens recebidas.
- [index.ts](../../services/frontend/src/features/sync/live/index.ts) — Expõe o início da sincronização, o agendamento depois das gravações e o socket.
- [lifecycle.ts](../../services/frontend/src/features/sync/live/lifecycle.ts) — Liga a sincronização ao abrir o caderno da conta numa instância de `SyncLifecycle`: alterna socket, consulta a cada 10 s, rede e visibilidade e, antes de reconectar, confere a sessão; outra conta recarrega a aba e a falta de sessão vira **Entre de novo para sincronizar**.
- [socket.ts](../../services/frontend/src/features/sync/live/socket.ts) — Mantém o WebSocket de `/api/notebook/live` com o batimento e a espera de `timing.ts`, conferência da sessão antes de cada reconexão e parada única ao fim da sessão.
- [timing.ts](../../services/frontend/src/features/sync/live/timing.ts) — Envia o batimento a cada 30 s e fecha o socket depois de 75 s sem resposta (`Beat`) e agenda a reconexão com espera exponencial e variação até 30 s (`Backoff`).

**[features/sync/local/](../../services/frontend/src/features/sync/local/)**

- [conflict.ts](../../services/frontend/src/features/sync/local/conflict.ts) — Lê o texto das anotações e dos rascunhos, decide quando guardar como cópia, com “(outro aparelho)” no título, a versão que mudou nos dois lados, e reconhece pelo sufixo `-copia-<uuid>` as cópias desse caminho e as da troca com a conta.
- [drafts.ts](../../services/frontend/src/features/sync/local/drafts.ts) — Consulta e grava os rascunhos de redação só em `text`, com a cópia de conflito quando o texto aberto pela página mudou em outro aparelho, e lista as cópias do rascunho, da mais recente à mais antiga, com o texto e a data.
- [index.ts](../../services/frontend/src/features/sync/local/index.ts) — Expõe registros, respostas, planos, notas, rascunhos, resumo e o dono ativo para os fluxos de estudo.
- [notes.ts](../../services/frontend/src/features/sync/local/notes.ts) — Consulta e grava anotações e a conclusão de aulas. `setComplete` aceita campos extras para a conclusão, como o tipo da atividade do treino em `activity`.

**[features/sync/merge/](../../services/frontend/src/features/sync/merge/)**

- [acknowledge.ts](../../services/frontend/src/features/sync/merge/acknowledge.ts) — Marca os envios confirmados, reabre o que mudou depois do envio e recebe a versão do servidor nos conflitos.
- [index.ts](../../services/frontend/src/features/sync/merge/index.ts) — Expõe a conciliação dos registros recebidos e confirmados.
- [receive.ts](../../services/frontend/src/features/sync/merge/receive.ts) — Concilia um registro recebido e guarda como cópia a versão local divergente.

**[features/sync/owner/](../../services/frontend/src/features/sync/owner/)**

- [guard.ts](../../services/frontend/src/features/sync/owner/guard.ts) — Compara a sessão de cada página servida com o dono das leituras do aparelho, apaga as leituras das outras contas e, quando a conta sai ou muda, o leitor e seus caches, refaz essa retirada enquanto a marca de limpeza pendente existir e recarrega as abas que ficaram com a conta anterior.
- [index.ts](../../services/frontend/src/features/sync/owner/index.ts) — Expõe a guarda, a limpeza, o registro do dono, a sessão do leitor e a consulta da conta da sessão.
- [purge.ts](../../services/frontend/src/features/sync/owner/purge.ts) — Retira o Service Worker do leitor, seus caches e o cache de ícones parados `atlas-glyphs:*` e apaga as bibliotecas e as marcas de download das outras contas.
- [record.ts](../../services/frontend/src/features/sync/owner/record.ts) — Guarda no aparelho a última sessão confirmada pelo servidor e a marca da retirada do leitor ainda pendente, com cópia em memória quando o armazenamento falha.
- [resolve.ts](../../services/frontend/src/features/sync/owner/resolve.ts) — Resolve a sessão do leitor pela API quando há rede e, sem rede, pelo dono registrado, e a aplica à página, e informa a conta atual da sessão, vazia sem sessão e ausente sem resposta.

**[features/sync/profile/](../../services/frontend/src/features/sync/profile/)**

- [errors.ts](../../services/frontend/src/features/sync/profile/errors.ts) — Define os erros de caderno sem sessão e de conta trocada no aparelho.
- [events.ts](../../services/frontend/src/features/sync/profile/events.ts) — Informa o dono ativo do caderno e avisa quando a sessão muda.
- [index.ts](../../services/frontend/src/features/sync/profile/index.ts) — Expõe a conta ativa, o banco e o dono do caderno.
- [state.ts](../../services/frontend/src/features/sync/profile/state.ts) — Abre o banco da conta que entrou, recusa sem sessão ou quando a página ficou com outra conta, fecha a conexão anterior e registra o aparelho.

**[features/sync/records/](../../services/frontend/src/features/sync/records/)**

- [follow.ts](../../services/frontend/src/features/sync/records/follow.ts) — Oferece às páginas do caderno o gancho `useRecords`, que guarda a leitura e o erro, espera a primeira troca com `followRecords` e lê de novo a cada mudança do caderno.
- [index.ts](../../services/frontend/src/features/sync/records/index.ts) — Expõe as operações de consulta e gravação dos registros, a espera pela primeira troca e o gancho `useRecords`.
- [pull.ts](../../services/frontend/src/features/sync/records/pull.ts) — Liga a sincronização e espera a primeira troca da aba com a API, ou a última troca guardada no aparelho, até oito segundos; `followRecords` lê os registros depois dessa espera e lê de novo a cada mudança do caderno.
- [read.ts](../../services/frontend/src/features/sync/records/read.ts) — Consulta o perfil e os registros na mesma transação, devolve vazio sem sessão e liga a sincronização.
- [write.ts](../../services/frontend/src/features/sync/records/write.ts) — Atualiza um registro da conta, calcula sua versão, avisa as telas e agenda o envio.

**[features/sync/status/](../../services/frontend/src/features/sync/status/)**

- [index.ts](../../services/frontend/src/features/sync/status/index.ts) — Expõe o estado da sincronização, seus textos e os avisos da página.
- [label.ts](../../services/frontend/src/features/sync/status/label.ts) — Traduz a fase da sincronização em ícone e texto, com frases terminadas em ponto, inclusive o aviso do servidor e o registro grande demais, e marca os estados que pedem atenção.
- [status.ts](../../services/frontend/src/features/sync/status/status.ts) — Mantém o estado da sincronização para os componentes e para o socket, marca a troca demorada depois de 800 ms e leva o mesmo texto à nota do menu da conta.
- [view.tsx](../../services/frontend/src/features/sync/status/view.tsx) — Mostra o aviso da sincronização só quando ela pede atenção e o estado completo na página Sincronização.

**[features/sync/worker/](../../services/frontend/src/features/sync/worker/)**

- [index.ts](../../services/frontend/src/features/sync/worker/index.ts) — Implementa o ciclo do service worker, guarda só o leitor sem dados de conta, junto com o ícone personalizado que ele usa, e atende recursos de leitura sem rede conforme a política de cache.
- [policy.ts](../../services/frontend/src/features/sync/worker/policy.ts) — Define a rota e o escopo do leitor, os nomes dos caches e da biblioteca, os recursos do cache e reconhece as folhas, os módulos e a entrada com hash de qualquer versão publicada e os ícones do site em `/api/site/icon/`, que encontra nos links do cabeçalho do leitor.
- [prepare.ts](../../services/frontend/src/features/sync/worker/prepare.ts) — Guarda o leitor pedido com os recursos e os ícones; numa falha passageira tira do cache só essa aula e, diante de um leitor com dados de conta ou da recusa 403, apaga o cache inteiro do leitor.
- [refresh.ts](../../services/frontend/src/features/sync/worker/refresh.ts) — Serve os recursos com hash e os ícones do site a partir do cache e, ao ativar uma nova versão, atualiza os leitores guardados com os ícones que eles citam e remove os arquivos e os ícones antigos quando todos foram renovados.
- [shell.ts](../../services/frontend/src/features/sync/worker/shell.ts) — Busca o leitor sem cookies e só o aceita público, com a sessão vazia e sem o identificador de uma conta, informa se a recusa expôs dados de conta e lista os ícones do site citados no leitor.

</details>

<a id="features-offline"></a>

### Estudo sem rede

<details>
<summary>Arquivos de <code>features/offline/</code></summary>

**[features/offline/](../../services/frontend/src/features/offline/)**

- [index.ts](../../services/frontend/src/features/offline/index.ts) — Expõe o preparo da leitura sem rede e as operações sobre os pacotes salvos.

**[features/offline/download/](../../services/frontend/src/features/offline/download/)**

- [cache.ts](../../services/frontend/src/features/offline/download/cache.ts) — Consulta a disponibilidade dos recursos do leitor depois da limpeza pendente e atualiza o estado exibido na biblioteca.
- [catalog.ts](../../services/frontend/src/features/offline/download/catalog.ts) — Consulta os materiais disponíveis para download e valida as opções resultantes.
- [index.ts](../../services/frontend/src/features/offline/download/index.ts) — Expõe o catálogo de conjuntos, a preparação do leitor offline e o endereço a abrir após o download.
- [prepare.ts](../../services/frontend/src/features/offline/download/prepare.ts) — Espera a limpeza pendente e prepara o service worker e os recursos necessários antes de abrir o leitor sem rede, desistindo depois de 30 s sem resposta ou quando uma versão nova substitui o worker.
- [restriction.ts](../../services/frontend/src/features/offline/download/restriction.ts) — Consulta o desafio surpresa e o período de pausa da disciplina antes de autorizar o estudo sem rede.

**[features/offline/library/](../../services/frontend/src/features/offline/library/)**

- [index.ts](../../services/frontend/src/features/offline/library/index.ts) — Expõe a página da biblioteca sem rede e reexporta a consulta ao catálogo.
- [page.tsx](../../services/frontend/src/features/offline/library/page.tsx) — Compõe Estudar sem rede com o aviso de suporte do navegador, Baixar um conjunto primeiro, o catálogo vazio no estado vazio padrão com Explorar aulas e a biblioteca do aparelho, com as abas do caderno para quem entrou.
- [picker.tsx](../../services/frontend/src/features/offline/library/picker.tsx) — Conduz a escolha da aula, já com a preseleção de ?aula=, o tamanho calculado ao escolher e Baixar no aparelho, em três etapas animadas.
- [saved.tsx](../../services/frontend/src/features/offline/library/saved.tsx) — Mostra os conjuntos salvos com Abrir sem rede como ação de cada linha e Remover separado, ou o estado vazio padrão **Nenhum conjunto neste aparelho**. Um download removido sai com esmaecimento e encolhe antes de deixar a lista, por `useLeaving`.
- [state.ts](../../services/frontend/src/features/offline/library/state.ts) — Mantém a aula escolhida, consulta o conjunto ao escolher, calcula o tamanho e guarda o pacote no aparelho.

**[features/offline/questions/](../../services/frontend/src/features/offline/questions/)**

- [choices.tsx](../../services/frontend/src/features/offline/questions/choices.tsx) — Corrige a resposta de uma questão salva, marca a alternativa escolhida e o gabarito e só grava no caderno com a conta; o visitante vê como guardar o progresso.
- [index.ts](../../services/frontend/src/features/offline/questions/index.ts) — Expõe o exercício interativo disponível dentro de um pacote offline.
- [page.tsx](../../services/frontend/src/features/offline/questions/page.tsx) — Apresenta a questão salva num painel com barra de título, material de apoio, enunciado, resposta e resolução.
- [pieces.ts](../../services/frontend/src/features/offline/questions/pieces.ts) — Extrai passagens e destaques do material da questão para a leitura offline.
- [support.tsx](../../services/frontend/src/features/offline/questions/support.tsx) — Apresenta os materiais de apoio da questão armazenada, com Ler texto e Recolher texto trocando sem mudar de largura.

**[features/offline/reader/](../../services/frontend/src/features/offline/reader/)**

- [chapters.tsx](../../services/frontend/src/features/offline/reader/chapters.tsx) — Renderiza teoria, exemplos, exercícios e fontes do pacote local em painéis expansíveis cujo cabeçalho funciona como barra de título.
- [figures.tsx](../../services/frontend/src/features/offline/reader/figures.tsx) — Exibe figuras e galerias de materiais salvos, recuperando os arquivos disponíveis no aparelho.
- [index.ts](../../services/frontend/src/features/offline/reader/index.ts) — Expõe o componente `Reader` que pode abrir independentemente da navegação principal.
- [packet.ts](../../services/frontend/src/features/offline/reader/packet.ts) — Resolve a sessão do leitor, carrega o pacote pelo identificador e prepara endereços locais para as imagens.
- [page.tsx](../../services/frontend/src/features/offline/reader/page.tsx) — Seleciona o pacote da URL e apresenta a barra do leitor, com a marca configurada sem link e **Aulas baixadas** só quando uma aula está aberta, o cabeçalho da aula com a disciplina, o subtítulo com as fórmulas renderizadas e o tempo de leitura, os capítulos, as questões ou o estado de indisponibilidade. Sem aula no endereço, abre com o cabeçalho de página **Aulas baixadas**, alinhado à marca da barra, e a caixa **Neste aparelho** com as aulas baixadas e **Gerenciar downloads quando estiver online** no rodapé, ou com o estado vazio padrão **Nenhuma aula baixada neste aparelho** e o caminho para baixar.

**[features/offline/storage/](../../services/frontend/src/features/offline/storage/)**

- [database.ts](../../services/frontend/src/features/offline/storage/database.ts) — Abre a biblioteca da conta aberta, fecha a da conta anterior e grava registros e mídia de um pacote numa transação.
- [index.ts](../../services/frontend/src/features/offline/storage/index.ts) — Expõe as operações da biblioteca local e os contratos de pacotes, itens e mídia.
- [legacy.ts](../../services/frontend/src/features/offline/storage/legacy.ts) — Importa pacotes completos do esquema anterior e remove as cópias legadas quando cabível.
- [library.ts](../../services/frontend/src/features/offline/storage/library.ts) — Coordena salvar, abrir, listar e excluir pacotes da biblioteca do aparelho.
- [types.ts](../../services/frontend/src/features/offline/storage/types.ts) — Descreve os dados de um pacote e os recursos de mídia necessários para a leitura local.

</details>

<a id="features-practice"></a>

### Rotas e transporte de prática

<details>
<summary>Arquivos de <code>features/practice/</code></summary>

**[features/practice/](../../services/frontend/src/features/practice/)**

- [index.ts](../../services/frontend/src/features/practice/index.ts) — Expõe a detecção de rotas, o carregamento e a tela de prática e inclui seus estilos.

**[features/practice/layout/](../../services/frontend/src/features/practice/layout/)**

- [box.tsx](../../services/frontend/src/features/practice/layout/box.tsx) — Desenha o cabeçalho de caixa `.sheet-head`, com o título e a linha `.meta` opcional; os estados vazios da prática usam o `EmptyState` de `~/ui/page` com a frase de status.
- [index.ts](../../services/frontend/src/features/practice/layout/index.ts) — Expõe o cabeçalho e o estado vazio das caixas, a coluna lateral, a linha de coleção e o bloco **Próximo passo** das telas de questões, provas, simulados e redação.
- [rail.tsx](../../services/frontend/src/features/practice/layout/rail.tsx) — Oferece a coluna lateral das páginas de detalhe, os blocos com cabeçalho `.sheet-head`, que podem formar uma região nomeada, os dados rotulados em `.facts`, o dado único em `.fact` e as linhas de atalho, internas ou externas.
- [row.tsx](../../services/frontend/src/features/practice/layout/row.tsx) — Desenha a linha clicável das coleções com `data-invert`, marcador opcional, âncora `q-<id>` para a volta à lista, título, linha de dados em `.meta` e ação, exporta a linha `.meta` e calcula o intervalo exibido de uma página.
- [step.tsx](../../services/frontend/src/features/practice/layout/step.tsx) — Compõe a caixa **Próximo passo** que encerra as páginas de detalhe, com o cabeçalho padrão, o resumo e as ações. Na questão única, no modelo e no repertório, exibe uma versão compacta com ícone e resumo sob o título.

**[features/practice/routing/](../../services/frontend/src/features/practice/routing/)**

- [index.ts](../../services/frontend/src/features/practice/routing/index.ts) — Expõe a identificação das rotas de prática, os parâmetros públicos, o carregador de dados e o contexto de sequência da questão.
- [context.ts](../../services/frontend/src/features/practice/routing/context.ts) — Calcula no servidor a sequência de uma questão aberta pela lista do banco (`lista`) ou por um caderno (`caderno`): posição, total e as questões anterior e seguinte, numa única chamada a `GET /api/questions/{id}/sequence` com os filtros da lista ou com `examId` do caderno; um 404 deixa só o link de volta. Sem `lista` nem caderno, procura a questão no banco inteiro e, se não a encontra, deixa a página sem sequência.
- [load.ts](../../services/frontend/src/features/practice/routing/load.ts) — Consulta os recursos do backend para provas, questões, redações e simulados conforme a URL, lê cada listagem uma vez, com as facetas que descrevem os filtros, junta às listagens da oficina as contagens das coleções, anexa à questão o contexto de sequência da lista ou do caderno e entrega o modelo, o repertório e a atividade em `{ model }`, `{ reference }` e `{ activity }`, para que o título da aba repita o título da página.
- [query.ts](../../services/frontend/src/features/practice/routing/query.ts) — Traduz os parâmetros públicos da URL para o contrato da API, inclusive `bancas` dos modelos, e identifica caminhos de prática.

**[features/practice/screen/](../../services/frontend/src/features/practice/screen/)**

- [index.ts](../../services/frontend/src/features/practice/screen/index.ts) — Expõe o componente que apresenta a rota de prática já carregada.
- [page.tsx](../../services/frontend/src/features/practice/screen/page.tsx) — Identifica a área da seção pelo caminho e a oferece às molduras de prática antes de apresentar a tela.
- [view.tsx](../../services/frontend/src/features/practice/screen/view.tsx) — Escolhe banco, questão, caderno, simulado ou tela de redação usando o caminho e os dados recebidos, abrindo o modelo e o repertório pelas chaves `model` e `reference`.

**[features/practice/transport/](../../services/frontend/src/features/practice/transport/)**

- [catalog.ts](../../services/frontend/src/features/practice/transport/catalog.ts) — Define os contratos compartilhados das facetas, com a contagem de cada opção, da paginação e do catálogo de instituições e disciplinas.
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

- [choices.tsx](../../services/frontend/src/features/questions/answer/choices.tsx) — Renderiza as alternativas como bolhas de cartão-resposta, com o círculo de caneta vermelha na escolha errada e o visto no gabarito, e as proposições das questões de somatória.
- [form.tsx](../../services/frontend/src/features/questions/answer/form.tsx) — Reúne as alternativas, o retorno da correção, o motivo do erro e a barra de registro na folha da questão. O motivo se recolhe quando a correção muda.
- [grading.ts](../../services/frontend/src/features/questions/answer/grading.ts) — Calcula somatórias, interpreta o gabarito e classifica respostas objetivas, discursivas ou anuladas.
- [index.ts](../../services/frontend/src/features/questions/answer/index.ts) — Expõe seletores de respostas, formulário, regras de correção e registro do motivo do erro.
- [reason.tsx](../../services/frontend/src/features/questions/answer/reason.tsx) — Oferece os motivos de erro, marca o motivo já gravado depois da primeira troca do caderno com `followRecords`, sem desfazer uma escolha nova, mantém **Salvar motivo** indisponível até a escolha mudar e grava a classificação da tentativa no caderno local.

**[features/questions/bank/](../../services/frontend/src/features/questions/bank/)**

- [facets.ts](../../services/frontend/src/features/questions/bank/facets.ts) — Descreve os filtros do banco para a barra compartilhada: banca e ano múltiplos e área na barra, assunto, tipo, fase, dificuldade e resolução em **Mais filtros** e **Ordenar** no fim da barra, a ordem comum com **Mais fáceis primeiro**, com as contagens da API e sem os filtros vazios que o endereço não usa.
- [filters.tsx](../../services/frontend/src/features/questions/bank/filters.tsx) — Monta a barra de filtros compartilhada do banco, com a busca, os filtros descritos e o rótulo **Mais filtros** com a contagem dos filtros aplicados lá.
- [index.ts](../../services/frontend/src/features/questions/bank/index.ts) — Expõe o componente `Bank`, entrada da lista de questões.
- [list.tsx](../../services/frontend/src/features/questions/bank/list.tsx) — Exibe a abertura com **Montar simulado**, a barra de filtros e o painel paginado de questões, com a contagem no título, cujas linhas levam a questão com o contexto `lista` da página, o estado vazio da busca ou do banco sem questões e o encaminhamento à oficina. Omite bancas e anos ausentes no cabeçalho.
- [selection.ts](../../services/frontend/src/features/questions/bank/selection.ts) — Ignora a ordenação padrão explícita, separa os tipos de questão da redação e conserva os filtros compatíveis no link para a oficina.

**[features/questions/document/](../../services/frontend/src/features/questions/document/)**

- [body.tsx](../../services/frontend/src/features/questions/document/body.tsx) — Agrupa passagens, citações e fontes do material de apoio preservando a sequência de leitura.
- [context.tsx](../../services/frontend/src/features/questions/document/context.tsx) — Separa o apoio em documentos pelos cabeçalhos e permite expandir e recolher cada texto com o painel compartilhado.
- [index.ts](../../services/frontend/src/features/questions/document/index.ts) — Expõe a apresentação expansível dos documentos de apoio de uma questão.
- [sources.tsx](../../services/frontend/src/features/questions/document/sources.tsx) — Exibe as atribuições de cada passagem, com a fonte e o provedor, pela citação comum `Citation`: o texto seguido do link curto **Ver fonte** quando há endereço web.

**[features/questions/footer/](../../services/frontend/src/features/questions/footer/)**

- [actions.tsx](../../services/frontend/src/features/questions/footer/actions.tsx) — Orienta a escolha, vincula a dica ao botão de registro e ajusta a altura da barra. Aguarda a consulta ao caderno e distingue a resposta registrada da que está sendo editada. Para visitantes, mantém um único convite de entrada.
- [index.ts](../../services/frontend/src/features/questions/footer/index.ts) — Expõe a barra de registro para a folha da questão.
- [review.tsx](../../services/frontend/src/features/questions/footer/review.tsx) — Controla a marca **Revisar depois** e anima o visto quando a pessoa a ativa.

**[features/questions/notes/](../../services/frontend/src/features/questions/notes/)**

- [index.ts](../../services/frontend/src/features/questions/notes/index.ts) — Expõe o painel **Minhas anotações** da questão.
- [note.ts](../../services/frontend/src/features/questions/notes/note.ts) — Lê a anotação da questão depois da primeira troca do caderno da conta com `followRecords`, acompanha as mudanças seguintes sem apagar o texto em edição e grava a anotação com o título da prova e da questão em `storeNote`, que passa o texto aberto como base para guardar uma cópia quando outro aparelho mudou a anotação.
- [panel.tsx](../../services/frontend/src/features/questions/notes/panel.tsx) — Mostra o campo e **Salvar anotação** na coluna lateral ou dobrados no lugar no celular, com o cabeçalho `.sheet-head`; enquanto o caderno não chega, o campo fica só para leitura com “Consultando o seu caderno…” e o botão indisponível, e o visitante vê **Entrar para anotar**.

**[features/questions/reader/](../../services/frontend/src/features/questions/reader/)**

- [index.ts](../../services/frontend/src/features/questions/reader/index.ts) — Expõe a tela de resolução e os contratos de questão e alternativa.
- [page.tsx](../../services/frontend/src/features/questions/reader/page.tsx) — Monta a página da questão com o caminho da lista ou do caderno, a abertura com as etiquetas rotuladas **Disciplina**, **Tipo** e **Dificuldade**, a folha da questão, pistas, resolução, anotações no lugar no celular e **Próximo passo**.
- [question.ts](../../services/frontend/src/features/questions/reader/question.ts) — Define o formato consumido pelo leitor para enunciado, alternativas, comentários, dados da prova e a sequência da lista ou do caderno.
- [resources.tsx](../../services/frontend/src/features/questions/reader/resources.tsx) — Compõe a coluna lateral fixa com a região **Caderno da prova**, os acessos ao caderno e ao PDF e, no computador, as anotações.

**[features/questions/record/](../../services/frontend/src/features/questions/record/)**

- [attempt.ts](../../services/frontend/src/features/questions/record/attempt.ts) — Mantém o estado da tentativa, restaura o registro salvo sem desfazer uma resposta que a pessoa já começou a mudar, executa a correção e grava no caderno o resultado, com o trecho do enunciado, a prova e o número da questão, e a marcação de revisão, só com sessão de estudante.
- [feedback.tsx](../../services/frontend/src/features/questions/record/feedback.tsx) — Apresenta dentro da folha o resultado da correção com a marca de caneta e a escolha; o gabarito só aparece nas questões de soma e nas discursivas, porque as alternativas já o marcam.
- [history.ts](../../services/frontend/src/features/questions/record/history.ts) — Espera a primeira troca do caderno da conta com `followRecords`, lê a tentativa já registrada e a relê a cada mudança, informa a espera e a indisponibilidade e converte a resposta salva em proposições e autoavaliação.
- [index.ts](../../services/frontend/src/features/questions/record/index.ts) — Expõe o estado da tentativa, o retorno da correção e o formulário de autoavaliação.
- [written.tsx](../../services/frontend/src/features/questions/record/written.tsx) — Coleta a resposta discursiva e a avaliação do próprio estudante.

**[features/questions/sheet/](../../services/frontend/src/features/questions/sheet/)**

- [index.ts](../../services/frontend/src/features/questions/sheet/index.ts) — Expõe a folha da questão, o roteiro de navegação e o bloco **Próximo passo** da questão.
- [paper.tsx](../../services/frontend/src/features/questions/sheet/paper.tsx) — Monta a questão numa única caixa de caderno de prova: cabeçalho com número, banca e ano, fase e caderno, material de apoio, enunciado, alternativas e rodapé de ações.
- [route.ts](../../services/frontend/src/features/questions/sheet/route.ts) — Deriva da lista do banco, do caderno ou da falta de contexto o caminho da página, **Voltar à lista**, **Voltar ao banco** ou **Voltar ao caderno** com a âncora da linha, a questão anterior, a próxima e a posição, que só aparece em **Próximo passo**.
- [steps.tsx](../../services/frontend/src/features/questions/sheet/steps.tsx) — Apresenta no bloco **Próximo passo** a volta à lista, ao banco ou ao caderno como ação discreta e o par **Questão anterior** | **Próxima questão** com setas, que mostra **Anterior** e **Próxima** quando falta largura e deixa indisponível a direção que não existe. Se não houver questão vizinha, exibe a volta como único botão junto do resumo.

**[features/questions/solution/](../../services/frontend/src/features/questions/solution/)**

- [explanation.tsx](../../services/frontend/src/features/questions/solution/explanation.tsx) — Apresenta a resolução comentada e sua atribuição, com a página separada da fonte por vírgula, dentro da área de correção.
- [guidance.tsx](../../services/frontend/src/features/questions/solution/guidance.tsx) — Organiza pistas e resolução depois da folha da questão; o cabeçalho `.sheet-head` da resolução abre o painel, que abre sozinho quando o endereço termina em `#resolucao`, e o rótulo do botão troca com `.swap`.
- [hints.tsx](../../services/frontend/src/features/questions/solution/hints.tsx) — Revela e anuncia uma pista por vez, mostra o progresso e a contagem e recolhe o rodapé ao levar o foco à última pista.
- [index.ts](../../services/frontend/src/features/questions/solution/index.ts) — Expõe a seção de orientação que reúne pistas e resolução.

</details>

<a id="features-reading"></a>

### Leitor de aulas

<details>
<summary>Arquivos de <code>features/reader/</code>, <code>lesson/</code>, <code>labs/</code> e <code>exercises/</code></summary>

**[features/reader/](../../services/frontend/src/features/reader/)**

- [index.ts](../../services/frontend/src/features/reader/index.ts) — Expõe `Reader`, a entrada do leitor de aula para o domínio de estudo.

**[features/reader/completion/](../../services/frontend/src/features/reader/completion/)**

- [button.tsx](../../services/frontend/src/features/reader/completion/button.tsx) — Alterna a conclusão da aula ou estratégia entre o rótulo do momento (**Concluir aula**, **Concluir estratégia** ou **Concluir sem verificar**) e **Concluída**, que fica verde com o texto e o visto em branco, anima a largura e a troca dos rótulos e avisa quando a gravação falha.
- [ending.tsx](../../services/frontend/src/features/reader/completion/ending.tsx) — Monta o bloco **Ao terminar a leitura** no fim da teoria, com uma frase que resume a leitura e a verificação, a conclusão ou o convite para entrar e o atalho secundário para a verificação. Enquanto o progresso da conta não chegou, a frase diz que o caderno está sendo consultado; depois da conclusão, diz que a leitura foi registrada e, se a verificação espera, que ela libera a Aula rápida.
- [index.ts](../../services/frontend/src/features/reader/completion/index.ts) — Expõe o botão de conclusão, o bloco **Ao terminar a leitura**, e os destinos do rodapé.
- [next.ts](../../services/frontend/src/features/reader/completion/next.ts) — Escolhe o destino do rodapé da etapa (a próxima etapa liberada, a próxima aula ou estratégia, o treino da etapa ou o curso), o atalho da verificação e o rótulo da conclusão.

**[features/reader/layout/](../../services/frontend/src/features/reader/layout/)**

- [header.tsx](../../services/frontend/src/features/reader/layout/header.tsx) — Monta o cabeçalho da página da aula com o `PageHeader` comum, com a linha que fecha o cabeçalho, o título, o subtítulo com as fórmulas renderizadas e as etiquetas rotuladas **Etapa**, **Unidade** quando acrescenta informação, **Leitura**, **Questões: 3** quando há verificação, informada pelo HTML servido, e a posição no curso, como **Aula: 1 de 3**.
- [index.ts](../../services/frontend/src/features/reader/layout/index.ts) — Expõe o cabeçalho do leitor, as ferramentas de leitura e a preferência de tamanho do texto.
- [sizes.tsx](../../services/frontend/src/features/reader/layout/sizes.tsx) — Oferece o botão **Tamanho do texto** com dica e o menu com as opções compacto, padrão e amplo, com a marca da escolhida no início da linha e a amostra do tamanho no fim, troca o tamanho dentro de uma transição cruzada da coluna de leitura e guarda a escolha no aparelho.
- [tip.tsx](../../services/frontend/src/features/reader/layout/tip.tsx) — Desenha a dica dos botões de ícone, que aparece ao passar o ponteiro ou ao receber o foco.
- [tools.tsx](../../services/frontend/src/features/reader/layout/tools.tsx) — Inclui na barra de leitura o ajuste de tamanho quando disponível e o link **Baixar**, com a dica **Baixar para ler sem rede**.

**[features/reader/modes/](../../services/frontend/src/features/reader/modes/)**

- [follow.ts](../../services/frontend/src/features/reader/modes/follow.ts) — Intercepta o clique simples num link para trocar de etapa sem recarregar a página.
- [index.ts](../../services/frontend/src/features/reader/modes/index.ts) — Expõe os modos da aula, os endereços de cada um e o clique que troca de etapa sem recarregar.
- [options.ts](../../services/frontend/src/features/reader/modes/options.ts) — Define os modos da aula, seus nomes e os endereços de cada um.

**[features/reader/notes/](../../services/frontend/src/features/reader/notes/)**

- [draft.ts](../../services/frontend/src/features/reader/notes/draft.ts) — Carrega e grava o rascunho da anotação ou da resposta no caderno da conta quando há sessão, guarda o texto salvo e informa o resultado.
- [field.tsx](../../services/frontend/src/features/reader/notes/field.tsx) — Apresenta o campo da anotação ou da resposta com o aviso de falha e o botão de salvar, que troca o rótulo por **Salvando…** no mesmo lugar, sem mudar de largura.
- [focus.ts](../../services/frontend/src/features/reader/notes/focus.ts) — Leva o foco ao campo quando o painel abre, devolve o foco ao botão quando ele fecha e mantém Tab e Shift+Tab dentro do painel aberto.
- [index.ts](../../services/frontend/src/features/reader/notes/index.ts) — Expõe o painel **Minhas anotações**, o campo, o botão de salvar e o rascunho usados pelos exercícios.
- [panel.tsx](../../services/frontend/src/features/reader/notes/panel.tsx) — Abre **Minhas anotações** pelo botão **Anotações** do painel da etapa, junto ao botão ou como folha no celular, com o campo, a dica e **Salvar anotação**; marca 1 quando há anotação salva e mostra **Entrar para anotar** ao visitante. Em leitores estreitos, o botão mostra só o ícone, com o nome acessível e a dica.

**[features/reader/progress/](../../services/frontend/src/features/reader/progress/)**

- [assessment.ts](../../services/frontend/src/features/reader/progress/assessment.ts) — Consulta a verificação da aula uma vez, distingue a aula sem verificação de uma falha da consulta, lê a aprovação guardada no caderno depois da primeira troca com a conta, lê de novo a cada mudança do caderno e grava a nova aprovação.
- [index.ts](../../services/frontend/src/features/reader/progress/index.ts) — Expõe o estado de progresso do leitor.
- [reading.ts](../../services/frontend/src/features/reader/progress/reading.ts) — Carrega a conclusão da leitura no caderno da conta quando há sessão, depois da primeira troca com a API, lê de novo a cada mudança do caderno, grava as mudanças e, para o visitante, marca a leitura só durante a visita.
- [state.ts](../../services/frontend/src/features/reader/progress/state.ts) — Combina a leitura e a verificação no progresso do leitor e registra a leitura pendente ao passar na verificação, sem gravar nada para o visitante; `waiting` indica que o progresso da conta ainda não chegou.

**[features/reader/quick/](../../services/frontend/src/features/reader/quick/)**

- [gate.tsx](../../services/frontend/src/features/reader/quick/gate.tsx) — Apresenta **Liberar a Aula rápida** com os marcos da leitura e da verificação, a situação de cada um separada por ponto médio e os links **Ler a aula** e **Fazer a verificação**, que trocam de etapa sem recarregar; o marco concluído troca o número por uma marca cinza e perde o link.
- [index.ts](../../services/frontend/src/features/reader/quick/index.ts) — Expõe a Aula rápida do leitor.
- [lesson.tsx](../../services/frontend/src/features/reader/quick/lesson.tsx) — Mostra o resumo, os conceitos e as fórmulas da Aula rápida liberada ou, sem resumo publicado, o aviso com **Rever a teoria**.

**[features/reader/screen/](../../services/frontend/src/features/reader/screen/)**

- [index.ts](../../services/frontend/src/features/reader/screen/index.ts) — Expõe o componente da página de leitura de uma aula.
- [lesson.tsx](../../services/frontend/src/features/reader/screen/lesson.tsx) — Escolhe o conteúdo da etapa aberta: a teoria com pilotos, a pergunta rápida, as fontes e **Ao terminar a leitura**, os exemplos, os exercícios ou a Aula rápida.
- [mode.ts](../../services/frontend/src/features/reader/screen/mode.ts) — Mantém a etapa sincronizada com o endereço, ajusta a altura do painel, desliza o conteúdo sem recarregar e leva o foco ao início da etapa ao avançar pelo rodapé. Respeita a pausa e o movimento reduzido.
- [page.tsx](../../services/frontend/src/features/reader/screen/page.tsx) — Compõe o caminho, o cabeçalho, a trilha de etapas, o painel com as ferramentas, as anotações e o rodapé, e **Na sequência** depois do painel.
- [view.ts](../../services/frontend/src/features/reader/screen/view.ts) — Reúne os dados da página: os modos, a etapa aberta, o progresso, a verificação em andamento, as partes de cada etapa, a leitura das seções e a situação de cada etapa.

**[features/reader/sequence/](../../services/frontend/src/features/reader/sequence/)**

- [index.ts](../../services/frontend/src/features/reader/sequence/index.ts) — Expõe o painel da sequência de estudo usado na coluna lateral do leitor.
- [panel.tsx](../../services/frontend/src/features/reader/sequence/panel.tsx) — Monta a caixa **Na sequência** com o curso ou a posição no cabeçalho, a abertura ou a introdução da unidade, a aula anterior, a próxima aula com descrição opcional e a linha neutra **Todas as aulas do curso**.
- [steps.tsx](../../services/frontend/src/features/reader/sequence/steps.tsx) — Renderiza a linha da sequência com a mesma coluna de ícone, o rótulo, o título, a descrição de uma linha, com as fórmulas renderizadas, e a mesma seta em todas as linhas.
- [unit.tsx](../../services/frontend/src/features/reader/sequence/unit.tsx) — Mostra a introdução expansível da unidade na mesma grade de ícone das linhas, com o texto de abertura e os links das aulas, e resolve os endereços das aulas da unidade.

**[features/reader/sources/](../../services/frontend/src/features/reader/sources/)**

- [cite.ts](../../services/frontend/src/features/reader/sources/cite.ts) — Separa autor, título e nota de uma fonte da aula e só aceita endereços externos com HTTP ou HTTPS.
- [index.ts](../../services/frontend/src/features/reader/sources/index.ts) — Expõe a seção **Fontes da aula**, a bibliografia, a âncora das fontes e o leitor de fontes.
- [list.tsx](../../services/frontend/src/features/reader/sources/list.tsx) — Apresenta a seção **Fontes da aula** abaixo do painel da teoria, numa caixa retrátil que abre fechada, com a contagem de obras e a seta no cabeçalho, e uma linha por obra: o título como link que abre em nova aba, a autoria, a descrição e, numa linha discreta, as seções em que a obra é citada.
- [works.ts](../../services/frontend/src/features/reader/sources/works.ts) — Reúne as fontes do texto e do estudo guiado numa obra por endereço, com as descrições e as seções em que aparece, e calcula a âncora `aula-fontes-<n>` ou `fontes-da-aula` da seção.

**[features/reader/stage/](../../services/frontend/src/features/reader/stage/)**

- [index.ts](../../services/frontend/src/features/reader/stage/index.ts) — Expõe o painel da etapa, o rodapé de navegação e os indicadores de progresso.
- [nav.tsx](../../services/frontend/src/features/reader/stage/nav.tsx) — Monta o rodapé da etapa com **Anterior** e o único próximo passo, **Próxima etapa: <nome>** ou o destino seguinte da aula, que quebra a linha em vez de cortar o nome.
- [panel.tsx](../../services/frontend/src/features/reader/stage/panel.tsx) — Monta o painel da etapa sobre `.sheet.reading`, com o nome e a posição em linhas distintas, o grupo **Ferramentas de leitura**, o conteúdo que troca de etapa e o rodapé.
- [progress.tsx](../../services/frontend/src/features/reader/stage/progress.tsx) — Mostra a contagem e a porcentagem de etapas concluídas sobre uma barra dividida por etapa. Fornece também a barra contínua de cada atividade da trilha.

**[features/reader/trail/](../../services/frontend/src/features/reader/trail/)**

- [index.ts](../../services/frontend/src/features/reader/trail/index.ts) — Expõe a trilha de etapas, a situação de cada etapa e o resumo do avanço.
- [ink.ts](../../services/frontend/src/features/reader/trail/ink.ts) — Mede a etapa aberta e posiciona a seleção em cinza suave da trilha, que desliza depois da primeira medida.
- [parts.tsx](../../services/frontend/src/features/reader/trail/parts.tsx) — Lista as partes da etapa aberta com a marca de lida ou em leitura e o tempo, recolhidas e inertes nas etapas fechadas.
- [stages.ts](../../services/frontend/src/features/reader/trail/stages.ts) — Calcula o estado, a linha de situação, o progresso e o motivo do bloqueio de cada etapa e o resumo “N de M etapas”, cuja porcentagem também conta só as etapas concluídas.
- [trail.tsx](../../services/frontend/src/features/reader/trail/trail.tsx) — Renderiza **Etapas da aula** ou **Etapas da estratégia** com o resumo e as etapas com número ou estado, situação, barra e partes. No celular vira um seletor com três ou quatro segmentos. Enquanto o progresso da conta não chegou, o avanço diz “Carregando o progresso…”, e os textos que mudam entram com esmaecimento.

**[features/lesson/](../../services/frontend/src/features/lesson/)**

- [index.ts](../../services/frontend/src/features/lesson/index.ts) — Expõe a publicação da aula e seus materiais complementares.

**[features/lesson/boxes/](../../services/frontend/src/features/lesson/boxes/)**

- [box.tsx](../../services/frontend/src/features/lesson/boxes/box.tsx) — Monta a caixa de conteúdo do leitor sobre `.sheet`, com ícone, título, complemento e rodapé, e a apresenta como parte sem moldura, com o mesmo título, quando está dentro do painel da etapa.
- [flat.ts](../../services/frontend/src/features/lesson/boxes/flat.ts) — Informa às caixas que estão dentro do painel da etapa, onde viram partes sem moldura.
- [index.ts](../../services/frontend/src/features/lesson/boxes/index.ts) — Expõe a caixa do leitor e o contexto de partes do painel.

**[features/lesson/content/](../../services/frontend/src/features/lesson/content/)**

- [chapters.ts](../../services/frontend/src/features/lesson/content/chapters.ts) — Define o capítulo da aula e particiona os blocos em teoria, exemplos e exercícios, descartando fontes, citações e legendas repetidas.
- [examples.tsx](../../services/frontend/src/features/lesson/content/examples.tsx) — Organiza os exemplos da etapa, destaca a palavra **Exemplo** no título do vestibular e preserva o ícone do leitor sem rede. Mantém a caixa do sorteio montada para animar a altura entre exemplos.
- [index.ts](../../services/frontend/src/features/lesson/content/index.ts) — Expõe a divisão em capítulos e a seção de exemplos resolvidos.
- [lanes.ts](../../services/frontend/src/features/lesson/content/lanes.ts) — Classifica cada título em teoria, exemplos ou exercícios e reconhece a pergunta que abre uma prática e o enunciado da resolução comentada.
- [sorter.ts](../../services/frontend/src/features/lesson/content/sorter.ts) — Mantém as faixas de capítulos enquanto percorre a aula, agrupa as atividades editoriais e os exemplos destacados e abre capítulos e práticas.

**[features/lesson/contents/](../../services/frontend/src/features/lesson/contents/)**

- [entries.ts](../../services/frontend/src/features/lesson/contents/entries.ts) — Lista as partes de cada etapa (seções da teoria, exemplos e exercícios) com a profundidade de cada título.
- [index.ts](../../services/frontend/src/features/lesson/contents/index.ts) — Expõe as partes de cada etapa, o tempo por seção e o acompanhamento da leitura.
- [spy.ts](../../services/frontend/src/features/lesson/contents/spy.ts) — Acompanha a rolagem e o redimensionamento para indicar a seção em leitura e as seções já passadas, conserva o avanço quando a etapa troca e marca tudo como lido quando a aula está concluída. A seção escolhida pelo endereço, como um link da trilha, continua em leitura até a pessoa rolar pela roda, pelo toque ou pelas teclas, mesmo quando a página curta já chegou ao fim.
- [theory.ts](../../services/frontend/src/features/lesson/contents/theory.ts) — Separa os títulos de cada página da teoria em caixas e subseções, acrescenta as representações e os complementos da aula e distribui o tempo de leitura informado entre as seções pelo número de palavras, que o bloco estático traz pronto em `words`.

**[features/lesson/examples/](../../services/frontend/src/features/lesson/examples/)**

- [card.tsx](../../services/frontend/src/features/lesson/examples/card.tsx) — Apresenta o corpo do exemplo adaptado (apoio, **Enunciado**, **Ponto de partida** como nota de leitura e resolução), sem moldura extra dentro do painel da etapa, e a linha de origem **Baseado em <banca e ano> · Questão <número>**, com **Ver questão original** ou **Ver prova original** só quando existe destino.
- [choices.ts](../../services/frontend/src/features/lesson/examples/choices.ts) — Seleciona exemplos com enunciado e solução e organiza o estudo guiado e a aplicação da fórmula na posição editorial da aula.
- [index.ts](../../services/frontend/src/features/lesson/examples/index.ts) — Expõe o cartão de exemplo, a linha de origem, a abertura do exemplo guiado, os exemplos autorais e a seleção dos exemplos válidos da aula.
- [opening.tsx](../../services/frontend/src/features/lesson/examples/opening.tsx) — Apresenta a abertura do exemplo guiado, com a cena e a definição, e a aplicação da fórmula com as âncoras da atividade original.
- [worked.tsx](../../services/frontend/src/features/lesson/examples/worked.tsx) — Exibe cada exemplo autoral numa caixa, associa o título às tabelas que repetem a mesma legenda e apresenta passos, respostas e perguntas.

**[features/lesson/materials/](../../services/frontend/src/features/lesson/materials/)**

- [asides.tsx](../../services/frontend/src/features/lesson/materials/asides.tsx) — Apresenta os lembretes, as retomadas e as tabelas comparativas que ocupam a coluna de leitura.
- [blocks.tsx](../../services/frontend/src/features/lesson/materials/blocks.tsx) — Escolhe a apresentação de cada bloco de leitura, une parágrafo e tabela com legenda, identifica a repetição do guia de fórmulas e entrega a cópia do HTML do servidor quando o grupo de blocos é estático.
- [formulas.tsx](../../services/frontend/src/features/lesson/materials/formulas.tsx) — Apresenta **Leia a relação** e **Fórmulas da aula** em caixas, com os termos e os símbolos usando os componentes matemáticos do conteúdo rico.
- [index.ts](../../services/frontend/src/features/lesson/materials/index.ts) — Expõe os blocos de leitura, o título compartilhado com as tabelas e as fórmulas.

**[features/lesson/prose/](../../services/frontend/src/features/lesson/prose/)**

- [index.ts](../../services/frontend/src/features/lesson/prose/index.ts) — Expõe o registro do servidor, o escopo da teoria, o hook dos grupos estáticos, a captura do HTML e a contagem de palavras dos blocos.
- [capture.ts](../../services/frontend/src/features/lesson/prose/capture.ts) — Guarda, antes da hidratação, o HTML de cada elemento `[data-prose]` renderizado pelo servidor, para que o leitor o reponha ao voltar à teoria sem receber o texto.
- [eligible.ts](../../services/frontend/src/features/lesson/prose/eligible.ts) — Decide quais blocos da teoria podem chegar ao navegador sem texto: ficam de fora atividades, títulos, fontes, perguntas, aberturas, notas, blocos visuais interativos (`isVisual`), os trechos repetidos no assunto em detalhes, a ideia do guia de fórmulas e o trecho que posiciona o laboratório de polinômios.
- [record.ts](../../services/frontend/src/features/lesson/prose/record.ts) — Registra no servidor os blocos renderizados como HTML estático e, ao serializar o estado, troca cada um por uma cópia sem `text`, `items`, `rows` e `tex`, com o índice `prose` e a contagem `words`.
- [scope.tsx](../../services/frontend/src/features/lesson/prose/scope.tsx) — Delimita a teoria da aula, decide no servidor se o grupo de blocos de `ReadingText` é estático e, no navegador, devolve o HTML guardado para os grupos marcados e o desenha em `ProseCopy`.

**[features/lesson/publication/](../../services/frontend/src/features/lesson/publication/)**

- [index.ts](../../services/frontend/src/features/lesson/publication/index.ts) — Expõe os contratos de publicação da aula e do conteúdo de estudo complementar.
- [activities.ts](../../services/frontend/src/features/lesson/publication/activities.ts) — Relaciona os títulos editoriais e as âncoras das atividades ao capítulo de origem, às remissões e à ordem de prática.
- [lesson.ts](../../services/frontend/src/features/lesson/publication/lesson.ts) — Descreve a aula e os blocos estruturados que chegam ao leitor.
- [supplement.ts](../../services/frontend/src/features/lesson/publication/supplement.ts) — Define exemplos, pares, material de estudo e o conjunto de dados de leitura, com `assessment`, que diz se a aula tem verificação publicada.
- [titles.ts](../../services/frontend/src/features/lesson/publication/titles.ts) — Reúne os rótulos editoriais da prática de frações e os títulos próprios das atividades de outras aulas.

**[features/lesson/sections/](../../services/frontend/src/features/lesson/sections/)**

- [index.ts](../../services/frontend/src/features/lesson/sections/index.ts) — Expõe a teoria da aula, a divisão das páginas e o tipo de cada página e a apresentação das páginas.
- [method.tsx](../../services/frontend/src/features/lesson/sections/method.tsx) — Renderiza o método com a introdução e os passos numerados dentro do painel da etapa.
- [pages.ts](../../services/frontend/src/features/lesson/sections/pages.ts) — Agrupa os capítulos em teoria, método e leitura complementar, na ordem usada pelo sumário.
- [prose.tsx](../../services/frontend/src/features/lesson/sections/prose.tsx) — Apresenta cada página da teoria como parte do painel, com o título de leitura e as subseções.
- [theory.tsx](../../services/frontend/src/features/lesson/sections/theory.tsx) — Apresenta as páginas da teoria, as fórmulas, **O assunto em detalhes** e **Conceitos da unidade** em caixas; sem leitura publicada, mostra o resumo e o estado vazio padrão.

**[features/lesson/solution/](../../services/frontend/src/features/lesson/solution/)**

- [answer.tsx](../../services/frontend/src/features/lesson/solution/answer.tsx) — Apresenta respostas comentadas e relaciona cada classificação enumerada à respectiva explicação.
- [index.ts](../../services/frontend/src/features/lesson/solution/index.ts) — Expõe a faixa que revela a resolução, os passos dos exemplos e a resposta comentada.
- [reveal.tsx](../../services/frontend/src/features/lesson/solution/reveal.tsx) — Revela a resolução em um painel expansível com ícone opcional e troca os rótulos de abrir e recolher sem mudar a largura.
- [steps.tsx](../../services/frontend/src/features/lesson/solution/steps.tsx) — Numera os passos da resolução de um exemplo, transforma igualdades em fórmulas e põe a resposta final numa caixa própria.

**[features/labs/](../../services/frontend/src/features/labs/)**

- [index.ts](../../services/frontend/src/features/labs/index.ts) — Expõe os pilotos interativos, os laboratórios de circuito e os diagnósticos.

**[features/labs/circuit/](../../services/frontend/src/features/labs/circuit/)**

- [diagram.tsx](../../services/frontend/src/features/labs/circuit/diagram.tsx) — Desenha o circuito correspondente às escolhas feitas no laboratório da aula.
- [index.ts](../../services/frontend/src/features/labs/circuit/index.ts) — Expõe o laboratório de circuitos que o leitor pode incorporar à aula.
- [lab.tsx](../../services/frontend/src/features/labs/circuit/lab.tsx) — Apresenta o laboratório de circuitos numa caixa com a situação inicial, o diagrama, a previsão e o teste e troca o circuito na rodada seguinte com uma transição cruzada do painel da etapa.
- [meter.tsx](../../services/frontend/src/features/labs/circuit/meter.tsx) — Oferece os controles de tensão e resistência e a tabela com as medidas inicial e proposta, que rola dentro da janela quando falta largura.
- [review.tsx](../../services/frontend/src/features/labs/circuit/review.tsx) — Conduz a comparação depois do teste com os controles, o raciocínio do estudante, a conclusão e o aviso de falha ao gravar.

**[features/labs/diagnostic/](../../services/frontend/src/features/labs/diagnostic/)**

- [index.ts](../../services/frontend/src/features/labs/diagnostic/index.ts) — Expõe o diagnóstico que antecede o estudo de juros compostos.
- [interest.tsx](../../services/frontend/src/features/labs/diagnostic/interest.tsx) — Apresenta o diagnóstico de juros compostos numa caixa com a abertura, a questão da vez e a data de retorno.
- [items.ts](../../services/frontend/src/features/labs/diagnostic/items.ts) — Mantém o conjunto de perguntas e pistas usadas nesse diagnóstico.
- [probe.ts](../../services/frontend/src/features/labs/diagnostic/probe.ts) — Conduz as etapas do diagnóstico, confere a resposta, mostra a pista com uma transição cruzada a cada troca de estado e, quando há sessão, guarda no caderno o momento de revisão.
- [question.tsx](../../services/frontend/src/features/labs/diagnostic/question.tsx) — Mostra a questão do diagnóstico com as alternativas, a pista e as ações de conferir e de tentar outra questão.

**[features/labs/experiment/](../../services/frontend/src/features/labs/experiment/)**

- [circuits.ts](../../services/frontend/src/features/labs/experiment/circuits.ts) — Define os circuitos do laboratório, calcula a corrente e, quando há sessão, grava cada experiência no caderno.
- [index.ts](../../services/frontend/src/features/labs/experiment/index.ts) — Expõe os circuitos, o cálculo da corrente e o estado do laboratório de circuitos.
- [trial.ts](../../services/frontend/src/features/labs/experiment/trial.ts) — Mantém a previsão, o teste, as medidas, o raciocínio e a comparação de cada rodada do laboratório, troca a previsão pelo teste numa transição cruzada e devolve o foco ao corpo da janela.

**[features/labs/pilots/](../../services/frontend/src/features/labs/pilots/)**

- [fractions.tsx](../../services/frontend/src/features/labs/pilots/fractions.tsx) — Desenha as barras do modelo de frações e explica a equivalência entre elas.
- [guided.tsx](../../services/frontend/src/features/labs/pilots/guided.tsx) — Conduz o estudo guiado por etapas selecionáveis numa caixa, ou numa parte do painel da etapa, com a leitura anunciada a cada troca.
- [index.ts](../../services/frontend/src/features/labs/pilots/index.ts) — Reúne os laboratórios de circuitos, juros, frações, estudo guiado e polinômios incorporáveis ao leitor.
- [polynomial.tsx](../../services/frontend/src/features/labs/pilots/polynomial.tsx) — Calcula a divisão sintética e apresenta a manipulação dos coeficientes de um polinômio.

**[features/exercises/](../../services/frontend/src/features/exercises/)**

- [index.ts](../../services/frontend/src/features/exercises/index.ts) — Expõe a verificação da aula.

**[features/exercises/actions/](../../services/frontend/src/features/exercises/actions/)**

- [answer.tsx](../../services/frontend/src/features/exercises/actions/answer.tsx) — Apresenta o campo da resposta de cada exercício ou o convite de acesso para o visitante. O painel expansível mantém o título editorial ou identifica a resolução quando ela começa pela explicação.
- [application.tsx](../../services/frontend/src/features/exercises/actions/application.tsx) — Apresenta a questão de prova vinculada ao fim dos exercícios numa caixa com o enunciado resumido, banca, ano, fase e número como dados rotulados e **Resolver questão** no rodapé.
- [exercises.tsx](../../services/frontend/src/features/exercises/actions/exercises.tsx) — Apresenta a verificação e as práticas com número, título acessível completo, enunciado, pergunta e área de resposta.
- [index.ts](../../services/frontend/src/features/exercises/actions/index.ts) — Expõe os exercícios do leitor.
- [prompts.ts](../../services/frontend/src/features/exercises/actions/prompts.ts) — Separa o número do título da prática e mantém os vínculos com os exemplos. Distingue o enunciado da resolução pelos papéis dos blocos ou, quando eles faltam, pelo início do complemento anexado ou pela caixa de resposta.

**[features/exercises/check/](../../services/frontend/src/features/exercises/check/)**

- [card.tsx](../../services/frontend/src/features/exercises/check/card.tsx) — Apresenta **Confira o que você leu** com a folha da questão, o título **Pergunta rápida** e a nota “Não conta na verificação”, corrige no aparelho, leva o foco ao retorno e oferece **Responder de novo**.
- [index.ts](../../services/frontend/src/features/exercises/check/index.ts) — Expõe o cartão, a leitura e a correção da pergunta rápida.
- [model.ts](../../services/frontend/src/features/exercises/check/model.ts) — Lê a pergunta rápida do documento de estudo, aceita alternativas com letra ou em texto, descarta perguntas incompletas e corrige a escolha com a resposta e a explicação.

**[features/exercises/verification/](../../services/frontend/src/features/exercises/verification/)**

- [assessment.tsx](../../services/frontend/src/features/exercises/verification/assessment.tsx) — Explica como responder, resume o total, o mínimo de acertos e o acesso à Aula rápida e oferece iniciar ou refazer a verificação. Avisa quando a verificação está ausente. Anima a passagem das regras para as questões com contador de respostas no cabeçalho.
- [controller.ts](../../services/frontend/src/features/exercises/verification/controller.ts) — Carrega a verificação, guarda as respostas enquanto o leitor está aberto, envia a correção e registra a aprovação.
- [form.tsx](../../services/frontend/src/features/exercises/verification/form.tsx) — Renderiza uma folha por questão, leva o foco à primeira ao abrir e mantém a barra de ações com o que falta responder, **Corrigir respostas** e **Refazer verificação**.
- [index.ts](../../services/frontend/src/features/exercises/verification/index.ts) — Expõe a verificação e o estado que o leitor conserva entre as etapas.
- [result.tsx](../../services/frontend/src/features/exercises/verification/result.tsx) — Mostra o resumo da correção com a nota, o veredito e o próximo passo (**Abrir a Aula rápida**, **Rever a teoria**, a conclusão pendente ou **Entrar**) e recebe o foco ao aparecer.

</details>

<a id="features-search"></a>

### Busca no acervo

<details>
<summary>Arquivos de <code>features/search/</code></summary>

**[features/search/](../../services/frontend/src/features/search/)**

- [index.ts](../../services/frontend/src/features/search/index.ts) — Expõe a busca rápida do cabeçalho, o carregador de resultados e a página de pesquisa completa.

**[features/search/data/](../../services/frontend/src/features/search/data/)**

- [index.ts](../../services/frontend/src/features/search/data/index.ts) — Reúne a consulta ao acervo, os atalhos iniciais, os tipos e filtros dos resultados e a nomeação das áreas.
- [model.ts](../../services/frontend/src/features/search/data/model.ts) — Define o tamanho da página e os atalhos, sem rótulo de tipo, para a biblioteca de aulas, o banco de questões e a oficina de redação e consulta o acervo a partir de dois caracteres, convertendo cada grupo da resposta em resultados.
- [result.ts](../../services/frontend/src/features/search/data/result.ts) — Converte um item encontrado no título, no tipo, no contexto em partes separadas, no ícone, no destino e na área de cada aula, estratégia, questão ou proposta de redação. A área vem de `item.area`, devolvida pela própria busca.
- [kinds.ts](../../services/frontend/src/features/search/data/kinds.ts) — Declara os quatro tipos de resultado e lê `tipo` e `area` do endereço para filtrar os resultados e montar as facetas **Tipo** e **Área** com as contagens, omitindo a faceta de uma só opção quando ela não está aplicada.

**[features/search/finder/](../../services/frontend/src/features/search/finder/)**

- [control.ts](../../services/frontend/src/features/search/finder/control.ts) — Vincula as sugestões ao termo consultado e descarta respostas antigas. Enquanto a próxima consulta chega, mantém as sugestões anteriores marcadas como ocupadas, com a contagem delas, e mostra “Buscando…” quando não há sugestões anteriores ou quando as anteriores são as sugestões para começar.
- [finder.tsx](../../services/frontend/src/features/search/finder/finder.tsx) — Abre a busca rápida do cabeçalho e conecta teclado, campo e lista de sugestões. Escape fecha primeiro a lista; na folha do celular, a segunda vez, ou a primeira com o campo vazio, fecha a folha sem apagar o termo, e limpar o campo com Escape no computador não reabre a lista. Enquanto as sugestões estão ocupadas, as setas não escolhem nenhuma opção e Enter envia o termo a `/busca`.
- [index.ts](../../services/frontend/src/features/search/finder/index.ts) — Expõe o componente de busca rápida `Finder`.
- [keys.ts](../../services/frontend/src/features/search/finder/keys.ts) — Focaliza o campo pelos atalhos de teclado e pelos botões marcados com `data-search-focus`, abrindo antes a folha da busca no celular, calcula o próximo item da lista ao usar as setas e encontra a folha da busca aberta.
- [options.tsx](../../services/frontend/src/features/search/finder/options.tsx) — Apresenta as sugestões navegáveis, com o ícone num ladrilho neutro, a opção ativa invertida por inteiro e o tipo, quando existe, e o contexto separados por pontos na linha `.meta`, e o link para todos os resultados. O painel anima a altura quando as sugestões, o rótulo ou a presença do link para todos os resultados mudam, e cada sugestão entra com esmaecimento. Durante a busca, o painel fica com `aria-busy`, a lista esmaece e as opções antigas ficam com `aria-disabled`: não se destacam sob o ponteiro e o clique nelas não abre nada.

**[features/search/query/](../../services/frontend/src/features/search/query/)**

- [empty.tsx](../../services/frontend/src/features/search/query/empty.tsx) — Oferece remover os filtros que ocultam resultados e preserva o termo. Apresenta, com o estado vazio `EmptyState`, a página sem termo, com **Buscar no Atlas**, que leva à busca do topo, e sem resultados, com as dicas para ajustar o termo numa frase, ambas seguidas da caixa **Comece por uma seção** com o cabeçalho `.sheet-head`.
- [filters.tsx](../../services/frontend/src/features/search/query/filters.tsx) — Monta os filtros dos resultados com a `FilterBar` compartilhada, sem campo de busca (`search={false}`), com os menus de **Tipo** e **Área**, conserva o termo da página por `keep` e informa o total filtrado.
- [groups.tsx](../../services/frontend/src/features/search/query/groups.tsx) — Agrupa os resultados por tipo em caixas `.sheet`, com a contagem no cabeçalho, usa o tom da seção no ícone de cada resultado, desenha cada resultado com as partes do contexto na linha `.meta`, separados por pontos, e só fora das caixas por tipo acrescenta o tipo, e leva ao banco de questões quando a página de questões fica cheia.
- [index.ts](../../services/frontend/src/features/search/query/index.ts) — Expõe o carregador e a página de resultados.
- [results.tsx](../../services/frontend/src/features/search/query/results.tsx) — Carrega a consulta da URL com os nomes das áreas e apresenta a página **Busca no acervo**, sem campo próprio, com a situação da consulta em texto no cabeçalho, sem marcador de cor, os filtros, os grupos de resultados e os estados sem termo e sem resultados.

</details>

<a id="features-simulations"></a>

### Simulados

<details>
<summary>Arquivos de <code>features/simulations/</code></summary>

**[features/simulations/](../../services/frontend/src/features/simulations/)**

- [index.ts](../../services/frontend/src/features/simulations/index.ts) — Expõe `Simulation`, a entrada da configuração e execução de simulados.

**[features/simulations/delivery/](../../services/frontend/src/features/simulations/delivery/)**

- [bar.tsx](../../services/frontend/src/features/simulations/delivery/bar.tsx) — Desenha a barra fixa do modo de prova com o título, a posição, o progresso, o relógio (que fica âmbar nos últimos cinco minutos), o cartão-resposta no celular e **Entregar simulado**, que vira **Entregar** nos celulares menores e mantém o nome completo.
- [confirm.tsx](../../services/frontend/src/features/simulations/delivery/confirm.tsx) — Pede confirmação antes de entregar numa janela modal com o total respondido e as questões em branco, com o foco inicial em **Continuar respondendo** e saída animada.
- [index.ts](../../services/frontend/src/features/simulations/delivery/index.ts) — Expõe a barra do modo de prova e a confirmação de entrega.

**[features/simulations/fields/](../../services/frontend/src/features/simulations/fields/)**

- [index.ts](../../services/frontend/src/features/simulations/fields/index.ts) — Expõe os campos de preparação do simulado.
- [controls.tsx](../../services/frontend/src/features/simulations/fields/controls.tsx) — Desenha o campo numérico entre os botões de reduzir e aumentar, que se desligam nos limites, e os atalhos alcançáveis num controle segmentado, com `aria-pressed` no valor escolhido.
- [filters.tsx](../../services/frontend/src/features/simulations/fields/filters.tsx) — Preenche banca e disciplina lado a lado.
- [quantity.tsx](../../services/frontend/src/features/simulations/fields/quantity.tsx) — Mantém o campo numérico controlado, monta os botões de redução e aumento e os atalhos de `controls.tsx` e a dica descrita pelo campo, que dá lugar à mensagem do limite quando um número digitado passa dele e vira o limite, ou ao erro vermelho do campo, com `aria-invalid`, quando o plano é recusado; a área da mensagem anima a altura quando muda de linhas. No toque, os botões de reduzir e aumentar têm 44 px de largura.
- [settings.tsx](../../services/frontend/src/features/simulations/fields/settings.tsx) — Monta o número de questões, limitado ao que o acervo oferece e com “N questões disponíveis”, a duração com seus atalhos e o interruptor de tempo livre.

**[features/simulations/outcome/](../../services/frontend/src/features/simulations/outcome/)**

- [index.ts](../../services/frontend/src/features/simulations/outcome/index.ts) — Expõe a apresentação do resultado do simulado.
- [correction.tsx](../../services/frontend/src/features/simulations/outcome/correction.tsx) — Lista a correção por questão com cabeçalho `.sheet-head`, bolhas da resposta e do gabarito, o círculo de caneta nas erradas e o visto nas certas, o filtro **Só as erradas**, o estado vazio quando não há erradas, o link para a resolução de cada questão e o motivo do erro para o estudante conectado.
- [labels.ts](../../services/frontend/src/features/simulations/outcome/labels.ts) — Define os nomes no singular e no plural e o ícone de cada desfecho e traduz o estado de uma questão corrigida.
- [result.tsx](../../services/frontend/src/features/simulations/outcome/result.tsx) — Apresenta o resultado com a taxa de acerto, o tempo total rotulado e os quatro desfechos, a correção por questão e **Próximo passo** com **Abrir caderno de erros** e **Iniciar outro simulado**; aos visitantes, convida a entrar para guardar o progresso.

**[features/simulations/plan/](../../services/frontend/src/features/simulations/plan/)**

- [index.ts](../../services/frontend/src/features/simulations/plan/index.ts) — Expõe o estado do plano do simulado, seus limites e a consulta do sorteio.
- [limits.ts](../../services/frontend/src/features/simulations/plan/limits.ts) — Calcula quantas questões o acervo oferece para a banca e a disciplina escolhidas, ajusta um número a esse limite e escreve a dica, a mensagem de cada limite e a linha de tamanho de **Como funciona**.
- [state.ts](../../services/frontend/src/features/simulations/plan/state.ts) — Mantém o plano do simulado e as falhas de cada campo, que somem quando o campo muda, limita o número padrão ao que o acervo oferece e monta a consulta do sorteio com os filtros.

**[features/simulations/reading/](../../services/frontend/src/features/simulations/reading/)**

- [index.ts](../../services/frontend/src/features/simulations/reading/index.ts) — Expõe o leitor dos itens do simulado, a folha da questão atual, o cartão-resposta e o rótulo com versão curta.
- [item.tsx](../../services/frontend/src/features/simulations/reading/item.tsx) — Renderiza dentro da folha o material de apoio, o enunciado e as alternativas da questão sorteada, com esqueleto enquanto carrega.
- [label.tsx](../../services/frontend/src/features/simulations/reading/label.tsx) — Mostra um rótulo completo e uma versão curta que o CSS troca nos celulares menores; o botão que o usa leva o nome completo em `aria-label`.
- [navigation.tsx](../../services/frontend/src/features/simulations/reading/navigation.tsx) — Apresenta o cartão-resposta com cabeçalho `.sheet-head`, uma bolha por questão, marcada com a alternativa escolhida, a questão atual no tom suave de seleção e traço nas em branco; no celular, abre como folha sobre a prova, com **Fechar cartão-resposta** de 44 px.
- [paper.tsx](../../services/frontend/src/features/simulations/reading/paper.tsx) — Mantém o cabeçalho da questão com número, banca, ano e disciplina, ajusta o corpo ao carregamento da questão e conserva a navegação e **Limpar resposta** no rodapé.

**[features/simulations/runner/](../../services/frontend/src/features/simulations/runner/)**

- [active.tsx](../../services/frontend/src/features/simulations/runner/active.tsx) — Constrói o modo de prova sem a abertura da seção: barra fixa de entrega, folha da questão, cartão-resposta na coluna lateral e confirmação da entrega.
- [attempt.ts](../../services/frontend/src/features/simulations/runner/attempt.ts) — Guarda a sessão na aba, avança o relógio do modo cronometrado, corrige a prova uma única vez, a encerra ao vencer o prazo e registra o resultado no caderno somente com sessão de estudante.
- [index.ts](../../services/frontend/src/features/simulations/runner/index.ts) — Expõe a página que alterna entre configuração, prova e resultado.
- [page.tsx](../../services/frontend/src/features/simulations/runner/page.tsx) — Abre o simulado para o caderno do estudante conectado ou, para visitantes, numa sessão local da aba, e mostra a espera e os avisos do caderno.
- [session.tsx](../../services/frontend/src/features/simulations/runner/session.tsx) — Alterna entre preparo, prova e resultado na moldura de prática, marca o modo de prova, leva o foco ao título de cada etapa e mostra os avisos da sessão.

**[features/simulations/session/](../../services/frontend/src/features/simulations/session/)**

- [index.ts](../../services/frontend/src/features/simulations/session/index.ts) — Expõe as operações de consulta e correção, os limites e a validação do plano, o modelo da sessão e sua persistência.
- [plan.ts](../../services/frontend/src/features/simulations/session/plan.ts) — Define os limites do simulado e valida o plano campo a campo com `planProblems`, com a mensagem do intervalo real de questões disponíveis, como “Escolha de 1 a 3 questões.”, e a da duração; `invalidPlan` resume a primeira falha para a sessão.
- [service.ts](../../services/frontend/src/features/simulations/session/service.ts) — Sorteia itens pela API, consulta e guarda na aba os detalhes de cada questão e registra os resultados corrigidos no caderno com o trecho do enunciado, a prova e o número.
- [state.ts](../../services/frontend/src/features/simulations/session/state.ts) — Define o estado da prova e calcula a navegação entre itens e o relógio da sessão.
- [storage.ts](../../services/frontend/src/features/simulations/session/storage.ts) — Persiste a sessão do simulado e a recupera após recarregar a página.

**[features/simulations/setup/](../../services/frontend/src/features/simulations/setup/)**

- [index.ts](../../services/frontend/src/features/simulations/setup/index.ts) — Expõe o formulário de preparação do simulado.
- [form.tsx](../../services/frontend/src/features/simulations/setup/form.tsx) — Apresenta os ajustes como linhas de um painel, sem os balões de validação do navegador, valida o plano, mostra a falha no próprio campo e leva o foco a ele, sem aviso flutuante, rolando antes até o grupo do campo para que o rótulo fique na tela também no celular, sorteia as questões com os filtros e inicia a sessão ou explica por que não foi possível.
- [pace.tsx](../../services/frontend/src/features/simulations/setup/pace.tsx) — Calcula o tempo médio por questão e acompanha as mudanças de quantidade, duração e modo livre.
- [guide.tsx](../../services/frontend/src/features/simulations/setup/guide.tsx) — Coloca as regras do simulado na coluna lateral, com o limite real de questões em **Como funciona**.

</details>

<a id="features-study"></a>

### Biblioteca e cursos

<details>
<summary>Arquivos de <code>features/study/</code></summary>

**[features/study/](../../services/frontend/src/features/study/)**

- [index.ts](../../services/frontend/src/features/study/index.ts) — Expõe a navegação, o carregamento e as telas de estudo e inclui seus estilos.

**[features/study/catalog/](../../services/frontend/src/features/study/catalog/)**

- [card.tsx](../../services/frontend/src/features/study/catalog/card.tsx) — Renderiza o cartão de curso da prateleira: ícone grande, título como link que cobre o cartão, descrição em duas linhas, etapas, aulas e o tempo de leitura do curso (`readingMinutes`) com relógio na linha de metadados, sem o tempo zero, e, no rodapé, o progresso montado como ilha `course-progress` com a indicação **Começar**, **Continuar** ou **Rever**.
- [courses.tsx](../../services/frontend/src/features/study/catalog/courses.tsx) — Ordena as áreas pela posição da equipe e mostra cada uma como prateleira, com o ícone, o nome e a etiqueta da quantidade de cursos no título, até três cartões, o tamanho da prateleira em `data-size` para as prateleiras pequenas ficarem lado a lado e **Ver todos** a partir de três cursos, que o CSS mostra quando a linha esconde cursos; na área escolhida, mostra todos os cartões, e sem cursos, o estado vazio.
- [filter.tsx](../../services/frontend/src/features/study/catalog/filter.tsx) — Monta a barra compartilhada de filtros com a busca e os filtros **Área**, **Disciplina** (limitada à área escolhida) e **Formato** com nomes claros e contagens, depois de converter `tipos` em `formato` e descartar valores desconhecidos.
- [index.ts](../../services/frontend/src/features/study/catalog/index.ts) — Expõe a biblioteca de aulas.
- [library.tsx](../../services/frontend/src/features/study/catalog/library.tsx) — Compõe a biblioteca com a abertura (ícone da seção e totais de cursos e aulas), a barra de filtros e as prateleiras de cursos ou a caixa de aulas encontradas, que é a única região de resultados atualizada no lugar.

**[features/study/course/](../../services/frontend/src/features/study/course/)**

- [classification.ts](../../services/frontend/src/features/study/course/classification.ts) — Define a resposta da coleção de aulas com as categorias das facetas, os nomes claros dos formatos para o estudante e o rótulo da contagem de aulas; a área editorial tem os próprios nomes dos tipos.
- [detail.ts](../../services/frontend/src/features/study/course/detail.ts) — Define a resposta compacta da grade do curso e devolve a cada aula o resumo do curso da página, quando ela não traz outro, e a unidade indicada por `moduleId`.
- [index.ts](../../services/frontend/src/features/study/course/index.ts) — Expõe os rótulos de classificação, a grade do curso, os contratos de cursos e tópicos e os auxiliares de agrupamento, contagem e duração.
- [outline.ts](../../services/frontend/src/features/study/course/outline.ts) — Descreve cursos, com o ícone, o resumo da categoria e o tempo de leitura somado pela API, e tópicos, agrupa os itens da estrutura curricular, formata quantidades no singular ou no plural e escreve os tempos como “45 min” ou “1h20”, com espaço inseparável antes de “min”.

**[features/study/curriculum/](../../services/frontend/src/features/study/curriculum/)**

- [index.ts](../../services/frontend/src/features/study/curriculum/index.ts) — Expõe a página do curso, seu contrato de dados e o diretório expansível de aulas.
- [page.tsx](../../services/frontend/src/features/study/curriculum/page.tsx) — Expande a grade compacta do curso e compõe a página com o caminho, o cabeçalho de página `PageHeader` (título, etiquetas de área quando difere do título, etapas, aulas e leitura, esta vinda de `readingMinutes` e omitida quando vale zero, e as ações **Começar: <aula>**, **Continuar: <aula>** ou **Rever o curso** e **Treino guiado**), as etapas e a coluna lateral. Enquanto as aulas concluídas não chegam, a ação principal é o marcador neutro `PendingAction`.
- [sections.tsx](../../services/frontend/src/features/study/curriculum/sections.tsx) — Apresenta as etapas do curso, com a etapa pedida aberta, as aulas complementares agrupadas por unidade e o estado vazio do curso sem aulas publicadas, repassando as aulas concluídas.
- [summary.tsx](../../services/frontend/src/features/study/curriculum/summary.tsx) — Monta a coluna lateral do curso com **Sobre o curso** (descrição e a linha **Outros cursos** da área) e **Seu progresso** (porcentagem, barra, aulas e a primeira ou a próxima aula numa linha de link com seta, “Carregando o progresso…” enquanto o caderno da conta não chega ou o convite **Entrar** para o visitante).

**[features/study/directory/](../../services/frontend/src/features/study/directory/)**

- [index.ts](../../services/frontend/src/features/study/directory/index.ts) — Expõe o diretório de aulas para cursos e estratégias.
- [stage.tsx](../../services/frontend/src/features/study/directory/stage.tsx) — Organiza o resumo expansível, o tempo total e a contagem de concluídas com a barra de progresso. Ao fechar o resumo fixo, mantém o início da unidade em vista.
- [entries.tsx](../../services/frontend/src/features/study/directory/entries.tsx) — Lista as aulas e estratégias com numeração, título, descrição com fórmulas, tempo de leitura e indicação de conclusão. Exibe **Praticar esta etapa** quando há treino.

**[features/study/layout/](../../services/frontend/src/features/study/layout/)**

- [card.tsx](../../services/frontend/src/features/study/layout/card.tsx) — Monta a linha da disciplina com um link no título que cobre a linha toda, descrição, contagens de etapas e atividades e estado da trilha.
- [index.ts](../../services/frontend/src/features/study/layout/index.ts) — Expõe a ficha de catálogo, as marcas, o painel e as linhas comuns ao catálogo e às telas de estudo.
- [marks.tsx](../../services/frontend/src/features/study/layout/marks.tsx) — Mostra o ícone decorativo de um curso ou trilha, a marca discreta de concluída, um círculo cinza com o visto que entra com escala, o tempo de leitura com relógio num `<time>` com a duração ISO e o medidor de progresso.
- [panel.tsx](../../services/frontend/src/features/study/layout/panel.tsx) — Renderiza a caixa com título, contagens e região de resultados. A caixa lateral `About` aceita um ícone opcional para o treino e só aparece quando há descrição ou links.
- [rows.tsx](../../services/frontend/src/features/study/layout/rows.tsx) — Renderiza a linha de lista em que o item inteiro é o link, com marcador, que vira a marca de concluída com **Concluída** só para leitores de tela, título, detalhe e, logo abaixo, a linha de metadados com o estado e a seta, os contadores com número em negrito, que aceitam itens extras como o tempo de leitura, e a lista de termos, valores e ícones.

**[features/study/progress/](../../services/frontend/src/features/study/progress/)**

- [access.tsx](../../services/frontend/src/features/study/progress/access.tsx) — Lê o sinal de sessão depois da montagem e oferece a ação de entrar com retorno à página, a nota que convida o visitante a guardar o progresso e `PendingAction`, o botão neutro com esqueleto que ocupa o lugar da ação principal enquanto o progresso carrega.
- [course.tsx](../../services/frontend/src/features/study/progress/course.tsx) — Conta as aulas ou atividades feitas com `followRecords` e atualiza a barra, o placar por extenso e a indicação **Começar**, **Continuar** ou **Rever** nos cursos e treinos.
- [index.ts](../../services/frontend/src/features/study/progress/index.ts) — Expõe o acesso do estudante, o progresso por curso, as aulas concluídas e a próxima aula do curso.
- [records.ts](../../services/frontend/src/features/study/progress/records.ts) — Reúne as aulas concluídas registradas no caderno da conta; para quem entrou, espera a primeira troca do caderno com `followRecords`, deixando o conjunto indefinido enquanto isso, e acompanha as mudanças do caderno e da sessão. A ilha `LessonProgress` aplica o conjunto às linhas da biblioteca, inclusive depois da troca de resultados.
- [resume.ts](../../services/frontend/src/features/study/progress/resume.ts) — Escolhe a ação principal do curso: **Começar: <primeira aula>**, **Continuar: <próxima aula>** ou **Rever o curso**.

**[features/study/routing/](../../services/frontend/src/features/study/routing/)**

- [index.ts](../../services/frontend/src/features/study/routing/index.ts) — Expõe links canônicos das aulas e dos cursos, os passos do caminho e o carregador de rotas de estudo.
- [links.ts](../../services/frontend/src/features/study/routing/links.ts) — Constrói o endereço de uma aula e de um curso e formata sua informação de atualização.
- [request.ts](../../services/frontend/src/features/study/routing/request.ts) — Identifica rotas de estudo, traduz seus parâmetros e carrega o recurso correspondente; nas aulas e estratégias, consulta também `/api/assessments/{id}` para servir no HTML se há verificação publicada.
- [trail.ts](../../services/frontend/src/features/study/routing/trail.ts) — Define o nome e o endereço da biblioteca de aulas, dos treinos guiados e das estratégias de prova, iguais aos títulos dessas páginas, e os passos que antecedem uma aula ou estratégia no caminho.

**[features/study/results/](../../services/frontend/src/features/study/results/)**

- [heading.ts](../../services/frontend/src/features/study/results/heading.ts) — Escolhe o título da caixa de resultados: **Resultados para “termo”**, o formato com o curso ou a área escolhidos ou **Aulas**.
- [index.ts](../../services/frontend/src/features/study/results/index.ts) — Expõe a lista de resultados da biblioteca e a linha de aula.
- [listing.tsx](../../services/frontend/src/features/study/results/listing.tsx) — Usa a linha das unidades para a aula encontrada, com identificador para a conclusão, número, título, subtítulo com fórmulas, tempo e seta. Uma etiqueta com ícone identifica o curso quando há mais de um na lista.
- [pages.tsx](../../services/frontend/src/features/study/results/pages.tsx) — Monta a faixa de paginação com todas as páginas até sete ou com a primeira, a última e as vizinhas, preservando os filtros.
- [results.tsx](../../services/frontend/src/features/study/results/results.tsx) — Apresenta numa caixa atualizada no lugar o título da seleção, a quantidade e a posição da página, as aulas encontradas com a paginação na última linha ou o estado vazio **Nenhuma aula encontrada**, sem repetir **Limpar filtros**, que fica na barra.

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

- [draw.ts](../../services/frontend/src/features/training/attempt/draw.ts) — Decide quando entrar em um desafio com as aulas concluídas da conta e sorteia a atividade entre os candidatos disponíveis.
- [grading.ts](../../services/frontend/src/features/training/attempt/grading.ts) — Corrige a tentativa do desafio, calcula o estado resultante do treino e devolve o resultado de cada questão quando é preciso tentar de novo.
- [index.ts](../../services/frontend/src/features/training/attempt/index.ts) — Expõe o estado acumulado do curso e o controlador das sessões de treino.
- [model.ts](../../services/frontend/src/features/training/attempt/model.ts) — Normaliza o progresso salvo e acumula os resultados do curso.
- [session.ts](../../services/frontend/src/features/training/attempt/session.ts) — Controla a entrada, a resposta e a atualização persistida do desafio de treino e não toca no caderno sem sessão.

**[features/training/challenge/](../../services/frontend/src/features/training/challenge/)**

- [attempt.ts](../../services/frontend/src/features/training/challenge/attempt.ts) — Grava cada escolha sem desativar as questões, corrige a tentativa sem tirar o foco do botão e guarda o retorno de cada questão até a resposta mudar, com a escolha, a correção e as mensagens em funções separadas.
- [guard.tsx](../../services/frontend/src/features/training/challenge/guard.tsx) — Decide entre a leitura, o desafio surpresa e a pausa a partir do estado do curso e repassa os passos que antecedem a página no caminho.
- [index.ts](../../services/frontend/src/features/training/challenge/index.ts) — Expõe o controle que intercala o desafio no percurso de estudo.
- [panel.tsx](../../services/frontend/src/features/training/challenge/panel.tsx) — Exibe o desafio em andamento no padrão da verificação, com **Treino surpresa** no fim do caminho, a disciplina revisada como dado, uma folha por questão, a contagem de respondidas no cabeçalho, a barra de ações fixa com o que falta e **Corrigir respostas** e o resumo depois de uma correção sem sucesso.
- [pause.tsx](../../services/frontend/src/features/training/challenge/pause.tsx) — Mostra o horário de retomada da disciplina após o desafio, com o título da pausa no fim do caminho, e o bloco **Enquanto isso** com a biblioteca e os treinos guiados.

**[features/training/completion/](../../services/frontend/src/features/training/completion/)**

- [button.tsx](../../services/frontend/src/features/training/completion/button.tsx) — Oferece a caixa de seleção circular com alvo de 44 px que conclui ou reabre a atividade, chamada “Concluir: <atividade>”, ignora novos toques enquanto grava e anima a entrada da marca depois de um clique.
- [index.ts](../../services/frontend/src/features/training/completion/index.ts) — Expõe o botão de conclusão de atividade.

**[features/training/directory/](../../services/frontend/src/features/training/directory/)**

- [catalog.tsx](../../services/frontend/src/features/training/directory/catalog.tsx) — Exibe as abas e as trilhas da caixa **Disciplinas**. Preserva o ícone da disciplina ou categoria. Na ausência de ambos, usa a calculadora para Matemática e o livro para as demais disciplinas.
- [copy.ts](../../services/frontend/src/features/training/directory/copy.ts) — Fornece as descrições das disciplinas apresentadas no catálogo de treinos.
- [index.ts](../../services/frontend/src/features/training/directory/index.ts) — Expõe as páginas de entrada de treinos e de estratégias de prova.
- [strategies.tsx](../../services/frontend/src/features/training/directory/strategies.tsx) — Agrupa as estratégias de prova em caixas por módulo, abertas, na largura da página e sem caminho, como a aba irmã, com a marca de concluída para quem entrou, ou mostra o estado vazio.
- [tabs.tsx](../../services/frontend/src/features/training/directory/tabs.tsx) — Mostra a faixa de abas **Treinos por disciplina** e **Estratégias de prova**, com rótulos curtos no celular e o nome completo acessível, e a marca compartilhada que desliza antes da troca de página.

**[features/training/stages/](../../services/frontend/src/features/training/stages/)**

- [activity.ts](../../services/frontend/src/features/training/stages/activity.ts) — Numera as atividades na ordem da etapa, reúne seus destinos por grupo e expõe o destino de cada atividade, com título, origem, duração da aula, ação de estudo e o tipo gravado na conclusão (`lesson`, `exercise`, `question` ou `essay`).
- [index.ts](../../services/frontend/src/features/training/stages/index.ts) — Expõe os contratos da trilha, o agrupamento das atividades e o progresso registrado.
- [next.ts](../../services/frontend/src/features/training/stages/next.ts) — Escolhe a ação principal da trilha: **Começar: <primeira atividade>**, **Continuar treino: <próxima atividade>**, ir à próxima etapa ou escolher outro treino.
- [outline.ts](../../services/frontend/src/features/training/stages/outline.ts) — Define os dados de cada etapa, os tipos de atividade e a resposta da trilha.
- [progress.ts](../../services/frontend/src/features/training/stages/progress.ts) — Espera a primeira troca do caderno com `followRecords`, informa a espera em `loading`, relê o avanço a cada mudança, alterna as atividades no caderno da conta, gravando o tipo da atividade em `activity` e o endereço da trilha em `href`, que o medidor de progresso conta, e não grava nada para o visitante.

**[features/training/surprise/](../../services/frontend/src/features/training/surprise/)**

- [index.ts](../../services/frontend/src/features/training/surprise/index.ts) — Expõe o estado do treino surpresa usado pelo controle das telas de estudo.
- [state.ts](../../services/frontend/src/features/training/surprise/state.ts) — Carrega e sincroniza o estado do desafio entre abas, pede o sorteio quando a aula chega direto de outra e encerra a pausa no horário previsto.
- [trail.ts](../../services/frontend/src/features/training/surprise/trail.ts) — Guarda a última aula da aba e a saída de cada página de estudo e reconhece a chegada direta de outra aula pelo registro de navegação, sem depender do Referer.

**[features/training/track/](../../services/frontend/src/features/training/track/)**

- [activities.tsx](../../services/frontend/src/features/training/track/activities.tsx) — Apresenta a etapa aberta numa caixa com o número, a posição, as atividades e as concluídas, as linhas da lista, agrupadas por tipo só quando a etapa mistura tipos, e o convite para entrar no rodapé. Enquanto o caderno da conta não chega, as linhas mostram o número e o placar das concluídas fica reservado e oculto, para a linha não mudar de altura.
- [index.ts](../../services/frontend/src/features/training/track/index.ts) — Expõe a página da trilha.
- [overview.tsx](../../services/frontend/src/features/training/track/overview.tsx) — Mostra **Etapas do treino** como links compactos com número, nome e as atividades feitas, a etapa aberta marcada como página atual e as concluídas com o número verde.
- [row.tsx](../../services/frontend/src/features/training/track/row.tsx) — Renderiza a linha da lista de verificação com o número, o título, o tipo, os minutos e a seta em um só link para o visitante. Para quem entra, uma caixa circular independente do link fica no lugar do número. A caixa marcada é a única marca da atividade concluída. A caixa conclui a atividade com o título e o tipo do destino.
- [track.tsx](../../services/frontend/src/features/training/track/track.tsx) — Compõe a página da trilha com caminho, o cabeçalho de página `PageHeader` (título, etiquetas de etapas e atividades, a ação principal e, para quem entrou, a barra **Seu progresso** sob ela), as etapas quando há mais de uma, avisos, a etapa aberta ou o estado vazio de etapas não publicadas e a coluna lateral **Sobre o treino** com o ícone e a introdução; enquanto a sessão e o caderno da conta não chegam, a ação principal é o marcador neutro `PendingAction` e a barra vira um esqueleto do mesmo tamanho.

**[features/training/tray/](../../services/frontend/src/features/training/tray/)**

- [index.ts](../../services/frontend/src/features/training/tray/index.ts) — Expõe a contagem de respondidas e o resumo da correção do treino surpresa.
- [tray.tsx](../../services/frontend/src/features/training/tray/tray.tsx) — Mostra no cabeçalho do treino surpresa "x de 3 respondidas" com a barra e, depois de uma correção sem sucesso, o resumo com os acertos e o que falta, que recebe o foco.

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
- [page.tsx](../../services/frontend/src/features/writing/activity/page.tsx) — Separa a situação, a tarefa e os itens da atividade guiada na mesa de escrita com o caminho pela oficina, as citações dos textos de apoio com **Ver fonte** e o rascunho ligado ao caderno.
- [search.ts](../../services/frontend/src/features/writing/activity/search.ts) — Reconhece quando a busca de propostas corresponde à atividade da oficina.

**[features/writing/copy/](../../services/frontend/src/features/writing/copy/)**

- [index.ts](../../services/frontend/src/features/writing/copy/index.ts) — Expõe a vaga da cópia e do aviso de conflito, a leitura das cópias do rascunho e o formato da data e do endereço da cópia.
- [notice.tsx](../../services/frontend/src/features/writing/copy/notice.tsx) — Escreve o aviso de conflito: antes de salvar, que o texto mudou em outro aparelho; quando uma cópia nova aparece, que o texto que não ficou na página foi guardado como cópia no caderno, com a data e o botão **Abrir a cópia**, que abre a cópia na própria página. O aviso da cópia rola a página até ele, some quando essa cópia é aberta e volta só para uma cópia mais nova.
- [track.ts](../../services/frontend/src/features/writing/copy/track.ts) — Acompanha as cópias do rascunho no caderno da conta, devolve a primeira cópia criada depois da abertura da página, inclusive a que chega na troca com a conta, lê a cópia pedida em `?copia=` e decide o que a vaga mostra: o aviso fica até a cópia pedida chegar, para nunca deixar a vaga vazia no meio da troca.
- [view.tsx](../../services/frontend/src/features/writing/copy/view.tsx) — Mostra numa só vaga acima do campo o aviso de conflito ou a cópia pedida, só para leitura, com **Cópia de rascunho**, a data, o texto, **Restaurar este texto** e **Fechar cópia**, que a fecha sem recarregar. A vaga desdobra com `Fold` ao aparecer e se recolhe ao esvaziar; na troca do aviso pela cópia, só a altura da vaga anima, num movimento único. Ao chegar, rola até a cópia e, quando ela veio do aviso, leva o foco ao título **Cópia de rascunho**; também avisa quando a cópia não existe mais.
- [words.ts](../../services/frontend/src/features/writing/copy/words.ts) — Escreve a data da cópia como “09/12/2026 às 00:27”, monta o endereço do rascunho com `?copia=` e troca o clique simples nesses links por uma ação na própria página, deixando os cliques com teclas modificadoras para o navegador.

**[features/writing/draft/](../../services/frontend/src/features/writing/draft/)**

- [desk.tsx](../../services/frontend/src/features/writing/draft/desk.tsx) — Divide a página entre a proposta e o rascunho fixo no computador e, no celular, alterna as duas vistas pelo seletor **Proposta | Rascunho** com uma troca animada. Guarda a cópia aberta, começa em **Rascunho** quando a página chega com `?copia=` e atualiza o endereço ao abrir ou fechar a cópia, devolvendo o foco a **Seu rascunho** ao fechar.
- [draft.tsx](../../services/frontend/src/features/writing/draft/draft.tsx) — Apresenta o rascunho num campo pautado, com cabeçalho `.sheet-head`, o estado e a contagem de palavras numa linha `.meta`, a cópia pedida em `?copia=` e o aviso de conflito de `writing/copy`, **Salvar rascunho** para o estudante conectado e **Entrar para salvar o rascunho** para o visitante.
- [index.ts](../../services/frontend/src/features/writing/draft/index.ts) — Expõe a mesa de escrita e o editor de rascunho da oficina.
- [saving.ts](../../services/frontend/src/features/writing/draft/saving.ts) — Carrega o rascunho do caderno do estudante conectado e o salva sozinho 1,5 s depois da última digitação e ao esconder a página, além do salvamento explícito; para visitantes, não lê nem grava.
- [status.ts](../../services/frontend/src/features/writing/draft/status.ts) — Deriva o estado do rascunho, inclusive o de visitante e a falha, que é o único com cor, o rótulo com a hora do último salvamento e a contagem de palavras.

**[features/writing/layout/](../../services/frontend/src/features/writing/layout/)**

- [index.ts](../../services/frontend/src/features/writing/layout/index.ts) — Expõe os links e as citações das fontes externas e as etiquetas de referência das telas da oficina.
- [links.tsx](../../services/frontend/src/features/writing/layout/links.tsx) — Identifica o domínio das fontes externas, monta as etiquetas rotuladas de banca, ano e tema e apresenta o link de fonte que abre em nova aba; as citações usam o `Citation` de `~/ui/practice`.

**[features/writing/library/](../../services/frontend/src/features/writing/library/)**

- [filters.tsx](../../services/frontend/src/features/writing/library/filters.tsx) — Monta a barra de filtros compartilhada de cada coleção da oficina: **Instituição** e **Ano** nas propostas e **Banca** e **Ano** nos modelos, com as opções e as contagens das facetas da coleção inteira, **Ordenar** no fim quando há mais de um ano ou `ordem` no endereço e só a busca nos repertórios.
- [index.ts](../../services/frontend/src/features/writing/library/index.ts) — Expõe a página da oficina de redação.
- [page.tsx](../../services/frontend/src/features/writing/library/page.tsx) — Monta a oficina com abertura sem linha de dados, abas, barra de filtros alimentada pelas facetas da coleção e o painel da coleção, com a contagem da coleção no título e no anúncio da barra e, à parte, a atividade guiada, que vem primeiro quando a busca combina com ela ou não há filtros, e o estado vazio da busca ou da coleção sem itens.
- [rows.tsx](../../services/frontend/src/features/writing/library/rows.tsx) — Transforma propostas, modelos e referências em linhas navegáveis da oficina, com o ícone na mesma coluna da atividade guiada nas propostas.
- [sections.tsx](../../services/frontend/src/features/writing/library/sections.tsx) — Declara as seções da oficina, com descrições de uma linha e os textos dos estados vazios, e renderiza as abas `.tabs` com `data-tab-strip`, ícone e contagem, que cabem em 320 px.

**[features/writing/model/](../../services/frontend/src/features/writing/model/)**

- [index.ts](../../services/frontend/src/features/writing/model/index.ts) — Expõe a página do modelo comentado de redação.
- [notes.tsx](../../services/frontend/src/features/writing/model/notes.tsx) — Compõe a coluna lateral do modelo com gênero, autor e nota, sem repetir a banca e o ano do cabeçalho, os comentários numerados num cabeçalho `.sheet-head` expansível e as fontes.
- [page.tsx](../../services/frontend/src/features/writing/model/page.tsx) — Apresenta a redação-modelo numa caixa de leitura com o cabeçalho **Texto do modelo**, o caminho pela oficina, as etiquetas rotuladas de banca, ano e tema e **Próximo passo** para outros modelos e propostas.

**[features/writing/reader/](../../services/frontend/src/features/writing/reader/)**

- [blocks.tsx](../../services/frontend/src/features/writing/reader/blocks.tsx) — Apresenta cada parte da proposta numa folha com cabeçalho `.sheet-head`, o texto de apoio com a citação e **Ver fonte** e o tema da redação.
- [essay.tsx](../../services/frontend/src/features/writing/reader/essay.tsx) — Apresenta a proposta com o caminho pela oficina, as etiquetas rotuladas de banca, ano e tema, as folhas de apoio, as orientações e, no rodapé, a fonte original como dado rotulado `.fact` com o link para ela.
- [index.ts](../../services/frontend/src/features/writing/reader/index.ts) — Expõe o leitor de proposta, suas folhas e os contratos dos materiais de escrita.
- [material.ts](../../services/frontend/src/features/writing/reader/material.ts) — Define os contratos de propostas, modelos comentados, repertórios e contagens da oficina.
- [parts.ts](../../services/frontend/src/features/writing/reader/parts.ts) — Separa a proposta em orientação, textos de apoio e tema a partir dos blocos do acervo e dá o título **Orientação de escrita** aos trechos sem cabeçalho, inclusive o enunciado que abre a proposta.

**[features/writing/reference/](../../services/frontend/src/features/writing/reference/)**

- [card.tsx](../../services/frontend/src/features/writing/reference/card.tsx) — Apresenta o repertório como linha que expande na coleção da oficina, com o autor em `.meta`.
- [content.tsx](../../services/frontend/src/features/writing/reference/content.tsx) — Na coleção, destaca a ideia central e oferece **Abrir repertório**. Mostra a fonte se houver. Os usos na dissertação e o alcance da referência recebem painéis próprios na página do repertório.
- [index.ts](../../services/frontend/src/features/writing/reference/index.ts) — Expõe o repertório de redação na coleção e em página própria.
- [page.tsx](../../services/frontend/src/features/writing/reference/page.tsx) — Apresenta o repertório com o caminho pela oficina, a ficha na coluna principal, **Próximo passo** e o autor e a fonte na coluna lateral.

</details>

<a id="ui"></a>

### Componentes da interface

<details>
<summary>Arquivos de <code>ui/</code></summary>

**[ui/](../../services/frontend/src/ui/)**

- [index.ts](../../services/frontend/src/ui/index.ts) — Reúne os elementos compartilhados de mensagens, cabeçalho e sessão.

**[ui/results/](../../services/frontend/src/ui/results/)**

- [index.ts](../../services/frontend/src/ui/results/index.ts) — Busca a próxima página do catálogo, cancela pedidos substituídos e aplica na mesma troca os resultados e a atualização pedida pela barra de filtros, que também entra na View Transition; quando a página recebida pede a folha do KaTeX, começa a carregá-la antes de mostrar os resultados.
- [rows.ts](../../services/frontend/src/ui/results/rows.ts) — Troca os resultados dentro de uma View Transition `atlas-swap` quando há suporte e movimento; sem isso, anima a saída dos itens removidos, posiciona a lista e anima os novos.
- [place.ts](../../services/frontend/src/ui/results/place.ts) — Posiciona a nova lista mantendo os itens comuns e o estado aberto dos detalhes, e substitui o cabeçalho, o estado vazio e a paginação ao redor, dentro do elemento que contém a lista, mesmo quando a região de resultados a envolve em outra caixa.
- [motion.ts](../../services/frontend/src/ui/results/motion.ts) — Anima os itens que entram e saem com as durações e curvas dos tokens de movimento e fica imediato com movimento reduzido ou com as animações pausadas.

**[ui/catalog/](../../services/frontend/src/ui/catalog/)**

- [index.ts](../../services/frontend/src/ui/catalog/index.ts) — Reúne a inicialização dos catálogos no navegador e as páginas próximas na navegação.
- [hydrate.ts](../../services/frontend/src/ui/catalog/hydrate.ts) — Hidrata a busca, as abas e uma ilha para cada ícone 3D das disciplinas, liga os controles da barra de filtros, monta as ilhas registradas na página e nos resultados atualizados e aplica os filtros dos catálogos de prática.
- [query.ts](../../services/frontend/src/ui/catalog/query.ts) — Constrói endereços do formulário, compara endereços de resultados sem os parâmetros da janela de acesso, calcula pelo endereço e pelos controles do formulário o estado da ação de limpar (vazio, ativo ou repetido, quando só um filtro da barra está escolhido, sem contar a ordenação do fim nem os parâmetros preservados), lê instituições repetidas ou separadas por vírgulas e reconhece o clique principal num link.
- [selection.ts](../../services/frontend/src/ui/catalog/selection.ts) — Encaminha os filtros, os links da barra de filtros, a paginação e o histórico às listas de cadernos, questões e redações, aplica as seleções ao mudar fora da folha de filtros, fecha os painéis abertos ao enviar, atualiza a barra com a página recebida e devolve o foco aos resultados. Ao voltar pelo histórico, só recarrega a lista quando o endereço dos resultados mudou, então abrir e fechar a janela de acesso não mexe na lista nem no foco, e entrega a barra de filtros aos resultados para que as duas mudem na mesma View Transition.
- [pagination.ts](../../services/frontend/src/ui/catalog/pagination.ts) — Seleciona os extremos e a vizinhança da página atual em tempo constante.

**[ui/filters/](../../services/frontend/src/ui/filters/)**

- [index.ts](../../services/frontend/src/ui/filters/index.ts) — Expõe a barra de filtros compartilhada, seus menus, a folha do celular, as partes reutilizáveis, o modelo dos filtros e os controles do navegador.

**[ui/filters/model/](../../services/frontend/src/ui/filters/model/)**

- [index.ts](../../services/frontend/src/ui/filters/model/index.ts) — Reúne os tipos, as leituras da consulta, os endereços e os nomes dos painéis.
- [facets.ts](../../services/frontend/src/ui/filters/model/facets.ts) — Define as opções e os filtros, lê valores repetidos ou separados por vírgulas, encontra o rótulo de um valor, acrescenta a opção que limpa o filtro, reconhece as listas longas e escreve as contagens com o separador de milhar brasileiro.
- [links.ts](../../services/frontend/src/ui/filters/model/links.ts) — Monta o endereço de cada opção com a consulta inteira e sem a página atual, alterna os filtros múltiplos, remove um valor ou um filtro, limpa a busca e os filtros conhecidos, conservando os parâmetros pedidos, como o termo de `/busca`, e descreve os filtros aplicados.
- [names.ts](../../services/frontend/src/ui/filters/model/names.ts) — Gera os identificadores dos menus e da folha e o nome de âncora usado no posicionamento.

**[ui/filters/bar/](../../services/frontend/src/ui/filters/bar/)**

- [index.ts](../../services/frontend/src/ui/filters/bar/index.ts) — Expõe a barra de filtros, seus grupos e o menu de cada filtro.
- [bar.tsx](../../services/frontend/src/ui/filters/bar/bar.tsx) — Monta o formulário numa caixa com a busca de lupa interna, os botões dos filtros, **Mais filtros**, o botão **Filtros** do celular e a folha (só quando há filtros ou campos extras), **Limpar filtros**, marcado como repetido (`data-clear="repeated"`) quando só um filtro da barra está escolhido e não há busca, porque o × do filtro faz a mesma limpeza, as etiquetas aplicadas, que só terminam em **Limpar filtros** com busca ou mais de um filtro, a folha, os parâmetros preservados e o total, guardado fora da vista para a região que o anuncia depois de cada atualização. Com `search={false}`, dispensa o campo de busca para as páginas que já têm a sua; o termo dessas páginas não conta como filtro, então **Limpar filtros** só aparece quando limpa mais do que o × de um filtro e conserva os parâmetros de `keep`. Marca `data-narrow` quando o texto de apoio passa de 18 caracteres, para o botão **Filtros** do celular encolher.
- [groups.tsx](../../services/frontend/src/ui/filters/bar/groups.tsx) — Agrupa à esquerda os botões dos filtros e **Mais filtros** e, no fim da barra, os filtros com `align: "end"`, como a ordenação, que mostram sempre o valor atual e não contam como filtro aplicado.
- [menu.tsx](../../services/frontend/src/ui/filters/bar/menu.tsx) — Desenha o botão de um filtro com o valor escolhido, o botão de remover acoplado e o menu ancorado da Popover API.
- [options.tsx](../../services/frontend/src/ui/filters/bar/options.tsx) — Lista as opções do menu como links com a consulta inteira, a marca na escolhida, as contagens e, nas listas longas, a busca e o aviso de nenhuma opção.

**[ui/filters/sheet/](../../services/frontend/src/ui/filters/sheet/)**

- [index.ts](../../services/frontend/src/ui/filters/sheet/index.ts) — Expõe a folha de filtros e o botão que a abre no celular.
- [sheet.tsx](../../services/frontend/src/ui/filters/sheet/sheet.tsx) — Monta o painel **Mais filtros** e a folha **Filtros** do celular com cabeçalho, lista rolável e ações **Limpar** e **Aplicar filtros**. O botão do celular conserva a contagem no nome acessível.
- [groups.tsx](../../services/frontend/src/ui/filters/sheet/groups.tsx) — Exibe cada filtro com rótulo e opções. Agrupa pares de alternativas, usa listas para ordenação e mais opções, caixas para seleção múltipla e campos de seleção nas listas longas. Preserva valores do endereço.

**[ui/filters/parts/](../../services/frontend/src/ui/filters/parts/)**

- [index.ts](../../services/frontend/src/ui/filters/parts/index.ts) — Expõe as etiquetas, a ação de limpar, os campos e a busca da barra.
- [chips.tsx](../../services/frontend/src/ui/filters/parts/chips.tsx) — Lista os filtros aplicados como etiquetas, como **Área: Matemática**, que removem cada valor e, quando recebe o destino da limpeza, terminam com **Limpar filtros**, a ação de limpar visível no celular, também sem JavaScript.
- [fields.tsx](../../services/frontend/src/ui/filters/parts/fields.tsx) — Oferece a seleção e o campo de texto com rótulo visível para **Mais filtros** e os campos ocultos que preservam parâmetros no envio sem JavaScript.
- [search.tsx](../../services/frontend/src/ui/filters/parts/search.tsx) — Desenha a busca com a lupa dentro do campo, enviada pela tecla Enter.
- [clear.tsx](../../services/frontend/src/ui/filters/parts/clear.tsx) — Separa por um fio, desenhado pelo próprio link, a ação **Limpar filtros**, um botão discreto da mesma altura dos outros controles que leva em `data-clear` o estado `empty`, `active` ou `repeated` e a animação de entrada.

**[ui/filters/client/](../../services/frontend/src/ui/filters/client/)**

- [index.ts](../../services/frontend/src/ui/filters/client/index.ts) — Expõe os controles da barra, o estado do formulário de filtros e os auxiliares de foco `captureFocus` e `restoreFocus`, reaproveitados pelo caderno.
- [controls.ts](../../services/frontend/src/ui/filters/client/controls.ts) — Leva o foco para dentro do menu ao abrir, filtra as listas longas, navega pelas opções com as setas, fecha os painéis e troca a barra pela da página recebida, preservando o foco e anunciando o total.
- [find.ts](../../services/frontend/src/ui/filters/client/find.ts) — Compara as opções sem acentos nem maiúsculas, mostra o aviso de nenhuma opção e move o foco entre as opções visíveis.
- [focus.ts](../../services/frontend/src/ui/filters/client/focus.ts) — Guarda o controle focado pela chave e a posição do cursor e devolve o foco ao mesmo controle ou ao vizinho mais próximo depois da troca.
- [form.ts](../../services/frontend/src/ui/filters/client/form.ts) — Reflete o endereço nos controles do formulário e no estado da ação de limpar, antes de a resposta chegar, para **Limpar filtros** não piscar, marca opções e caixas pela consulta, encontra o destino das ações de limpar e aplica o texto digitado aos links da barra.

**[ui/settings/](../../services/frontend/src/ui/settings/)**

- [index.ts](../../services/frontend/src/ui/settings/index.ts) — Expõe o menu de configurações do menu lateral e as peças das páginas de configurações.

**[ui/settings/nav/](../../services/frontend/src/ui/settings/nav/)**

- [index.ts](../../services/frontend/src/ui/settings/nav/index.ts) — Reúne o modelo e o desenho do menu de configurações.
- [menu.ts](../../services/frontend/src/ui/settings/nav/menu.ts) — Define o menu de configurações (rótulo, volta e grupos de links com ícone e palavras-chave), monta a volta padrão **Voltar ao …** com o nome curto do site, encontra o item da página aberta e filtra os itens sem acentos. O menu pode trocar o texto de apoio da busca em `placeholder` e trazer em `account` a conta de uma sessão sem estudante (nome, papel, links e saída), que a linha da conta mostra no pé. `staffAccount` é o único construtor da conta da sessão editorial, usado pelo menu da área editorial e pela moldura: traz **Conta editorial** e **Sair da área editorial**, usa **Conta editorial** como nome quando falta o usuário e, com `outside`, fora da área editorial, acrescenta **Área editorial**.
- [nav.tsx](../../services/frontend/src/ui/settings/nav/nav.tsx) — Desenha no menu lateral **Voltar ao Atlas**, **Buscar configurações** (revelada depois da hidratação; sem JavaScript, a lista inteira) e os grupos com a página aberta no fundo suave. O texto de apoio vem de `placeholder`, com **Buscar configurações** por padrão. Os grupos e os itens que a busca tira saem com `useLeaving`.

**[ui/settings/page/](../../services/frontend/src/ui/settings/page/)**

- [index.ts](../../services/frontend/src/ui/settings/page/index.ts) — Reúne a página, as seções e as linhas de configuração.
- [page.tsx](../../services/frontend/src/ui/settings/page/page.tsx) — Monta a coluna centralizada da página de configurações com título, descrição e ações, e as seções separadas por fios, com título opcional. A seção aceita `footer`, e `SettingsFooter` monta o rodapé de ações com a nota e os botões, como última parte da caixa.
- [row.tsx](../../services/frontend/src/ui/settings/page/row.tsx) — Oferece a linha de configuração com título e descrição à esquerda e o controle à direita, nas variantes de perigo e de formulário empilhado, e a linha com chave liga e desliga rotulada pelo título.

**[ui/islands/](../../services/frontend/src/ui/islands/)**

- [index.ts](../../services/frontend/src/ui/islands/index.ts) — Expõe o envoltório das ilhas e a montagem nas listagens.
- [island.tsx](../../services/frontend/src/ui/islands/island.tsx) — Envolve um componente interativo de uma página servida só em HTML com `data-island`, o nome registrado, e `data-island-props`, as propriedades em JSON, sem alterar o layout.
- [mount.ts](../../services/frontend/src/ui/islands/mount.ts) — Hidrata cada `[data-island]` ainda não montado com o componente do registro recebido, carregado sob demanda, e ignora nomes desconhecidos e propriedades inválidas.

**[ui/marks/](../../services/frontend/src/ui/marks/)**

- [index.ts](../../services/frontend/src/ui/marks/index.ts) — Expõe o deslizamento da marca de seleção do cabeçalho, o recorte da marca nas faixas de abas e a retomada das faixas na entrada do script.

**[ui/marks/follow/](../../services/frontend/src/ui/marks/follow/)**

- [index.ts](../../services/frontend/src/ui/marks/follow/index.ts) — Expõe o acompanhamento da navegação e o contrato `Painter` das marcas.
- [follow.ts](../../services/frontend/src/ui/marks/follow/follow.ts) — Acompanha a navegação entre documentos de uma faixa: leva a marca à aba de destino quando a navegação começa, devolve a seleção se o pedido for cancelado, avisa a faixa no `pageswap`, quando a página sai rumo a uma de suas abas, e a restaura ao voltar do cache do navegador. Sem a Navigation API, as faixas de abas seguem o clique simples.

**[ui/marks/header/](../../services/frontend/src/ui/marks/header/)**

- [index.ts](../../services/frontend/src/ui/marks/header/index.ts) — Expõe o deslizamento da marca do cabeçalho.
- [slide.ts](../../services/frontend/src/ui/marks/header/slide.ts) — Escolhe a subseção visível do destino ou sua seção e desliza a marca do cabeçalho nos dois eixos com `translate` e `scale` e marca a saída do documento para a View Transition continuar o movimento na página nova.

**[ui/marks/tabs/](../../services/frontend/src/ui/marks/tabs/)**

- [index.ts](../../services/frontend/src/ui/marks/tabs/index.ts) — Expõe `paintTabs`, que liga cada faixa marcada com `data-tab-strip` na hidratação, e `resumeTabs`, que retoma na entrada do script, antes da primeira pintura, o deslizamento das faixas a que se chegou por uma de suas abas. Com movimento reduzido ou com as animações pausadas, nenhuma das duas age.
- [clip.ts](../../services/frontend/src/ui/marks/tabs/clip.ts) — Recorta a marca de cada aba das faixas pela aba ativa e acompanha o tamanho das abas. Na chegada por uma aba da faixa, já na entrada do script, retoma com atraso negativo o deslizamento que a troca de página interrompeu; nas demais chegadas, na hidratação, desliza da aba de origem quando a página anterior não fez o trajeto. A hidratação não repete a chegada já feita. Com movimento reduzido ou com as animações pausadas, a seleção muda de imediato.
- [carry.ts](../../services/frontend/src/ui/marks/tabs/carry.ts) — Mede no `pageswap` e no quadro seguinte quanto do deslizamento já correu e guarda esse tempo com a aba de origem. Na chegada com View Transition, nomeia a faixa `atlas-tabs` para que o navegador a pinte ao vivo sobre a página que entra e retira o nome quando a transição termina.
- [history.ts](../../services/frontend/src/ui/marks/tabs/history.ts) — Guarda a aba de origem, o tempo corrido medido na saída e a aba escolhida até a chegada ou o cancelamento. Devolve à chegada a aba de origem e esse tempo, ou a idade da saída quando a medida falta, só quando o deslizamento começado na página anterior ainda não terminou e a página nova não foi pintada, distingue a chegada sem clique numa aba da chegada cujo deslizamento já acabou e encontra a aba de um endereço.
- [inset.ts](../../services/frontend/src/ui/marks/tabs/inset.ts) — Calcula o recorte `inset` de cada aba pela caixa da aba ativa, com o canto `--tab-radius`, para a marca cobrir só a aba ativa mesmo com quebras de linha.

**[ui/navigation/](../../services/frontend/src/ui/navigation/)**

- [index.ts](../../services/frontend/src/ui/navigation/index.ts) — Expõe a identificação das navegações entre documentos, o clique simples, a marca de saída guardada na aba, a primeira pintura, a contenção do foco nas folhas e menus e a revelação da aba atual.
- [events.ts](../../services/frontend/src/ui/navigation/events.ts) — Identifica as navegações entre documentos que a página pode acompanhar e o clique simples, sem botão secundário nem teclas modificadoras.
- [departure.ts](../../services/frontend/src/ui/navigation/departure.ts) — Guarda no `sessionStorage` a origem, o destino e a hora de uma saída e devolve a origem e a idade uma única vez à página de destino, mesmo quando o armazenamento está indisponível. `painted` informa se a página já teve a primeira pintura.
- [tabs.ts](../../services/frontend/src/ui/navigation/tabs.ts) — Centraliza a aba atual das faixas `.tabs` que rolam de lado, para que ela nunca abra cortada.
- [trap.ts](../../services/frontend/src/ui/navigation/trap.ts) — Mantém o foco dentro das folhas modais abertas da Popover API, reconhecidas pelo fundo escurecido, como a gaveta, a folha de filtros e a busca do celular: Tab no último controle volta ao primeiro, e Shift+Tab no primeiro vai ao último. Fecha os menus sem fundo quando o foco sai deles para outro ponto da página.

**[ui/scroll/](../../services/frontend/src/ui/scroll/)**

- [index.ts](../../services/frontend/src/ui/scroll/index.ts) — Expõe o deslizamento dos atalhos da mesma página.
- [anchors.ts](../../services/frontend/src/ui/scroll/anchors.ts) — `glideAnchors` recebe o clique simples num link da mesma aba e da mesma página cujo destino fica dentro de `[data-glide]`, como **Como funciona**, **Perguntas frequentes** e **Conhecer o Atlas** no Início público, grava o endereço no histórico sem repetir a entrada atual e desliza até o destino. Com movimento reduzido ou com as animações pausadas, o navegador salta como antes.
- [glide.ts](../../services/frontend/src/ui/scroll/glide.ts) — Rola a página do ponto atual até o destino, com o recuo de `scroll-padding`, pela curva `--ease-in-out`, numa duração que cresce com a distância de `--duration-slow` até o triplo dele, conduzida pela animação vazia `atlas-glide` da raiz. A roda, o toque, a pressão do ponteiro ou uma tecla interrompem o trajeto, e um clique novo parte da posição atual.
- [arrival.ts](../../services/frontend/src/ui/scroll/arrival.ts) — Na chegada, confirma o endereço com `location.replace`, para que `:target` e o ponto de partida do Tab acompanhem o destino, e marca a caixa com `data-arrived` até a animação de chegada terminar; uma saída nova tira a marca anterior.

**[ui/appearance/](../../services/frontend/src/ui/appearance/)**

- [index.ts](../../services/frontend/src/ui/appearance/index.ts) — Expõe o painel **Aparência**, a leitura da preferência de tema e `watchAppearance`, que liga o tema e a pausa das animações no navegador.
- [preference.ts](../../services/frontend/src/ui/appearance/preference.ts) — Define os temas Claro, Escuro e Sistema, lê o cookie `atlas_theme` enviado ao Worker do frontend, monta o cookie gravado pelo navegador e guarda as cores da barra do navegador de cada tema.
- [theme.ts](../../services/frontend/src/ui/appearance/theme.ts) — Aplica `data-theme` na raiz, marca a opção escolhida, grava o cookie e o espelho no `localStorage`, acompanha a escolha feita em outra aba e revela o tema a partir da opção escolhida com uma View Transition, salvo com movimento reduzido ou com as animações pausadas.
- [motion.ts](../../services/frontend/src/ui/appearance/motion.ts) — Restaura a escolha guardada no `localStorage` como `data-motion` na raiz, alterna entre `paused` e `running` no botão **Pausar animações** e acompanha a mesma escolha feita em outra aba. Ao pausar ou ativar o movimento reduzido, conclui as transições em curso.
- [panel.tsx](../../services/frontend/src/ui/appearance/panel.tsx) — Oferece o painel **Aparência** completo (Claro, Escuro e Sistema com rótulos e **Pausar animações**), a linha compacta `ThemeChoice` com as três opções só em ícone para o menu da conta e o botão `MotionToggle`, que vira uma linha de menu.

**[ui/brand/](../../services/frontend/src/ui/brand/)**

- [index.ts](../../services/frontend/src/ui/brand/index.ts) — Expõe a identidade do site, a marca, o contexto que a distribui e as etiquetas do cabeçalho do documento.
- [site.ts](../../services/frontend/src/ui/brand/site.ts) — Define a identidade do site (nome completo de 1 a 60 caracteres, nome curto de 1 a 20, ícone e versão), o padrão “Atlas de Estudos” e “Atlas” com o símbolo do pacote, valida a resposta de `GET /api/site`, que só aceita ícones da rota `/api/site/icon/` (a mesma regra que o service worker do leitor usa), e calcula os endereços do favicon, do ícone de toque e do manifesto versionado.
- [context.tsx](../../services/frontend/src/ui/brand/context.tsx) — Distribui a identidade pela árvore React com `SiteProvider` e `useSite`. No navegador, guarda a identidade da página para as raízes separadas, como a busca das listagens e a janela de acesso, e atualiza as marcas na hora em que a área editorial salva uma identidade nova.
- [head.tsx](../../services/frontend/src/ui/brand/head.tsx) — Escreve no cabeçalho do documento o nome da aplicação, `og:site_name`, o título curto do celular, o favicon, o ícone de toque e o manifesto, e repinta essas etiquetas no navegador depois de uma gravação.
- [brand.tsx](../../services/frontend/src/ui/brand/brand.tsx) — Compõe a marca das barras com o ícone e o nome curto configurados, anunciada como “<nome completo>, início”, precedido do nome curto quando ele não faz parte do nome completo; a variante `still` desenha a mesma marca sem link, como no leitor sem rede. A variante `expanded` permite mostrar o nome completo na barra pública quando há espaço.

**[ui/common/](../../services/frontend/src/ui/common/)**

- [index.ts](../../services/frontend/src/ui/common/index.ts) — Expõe a tela de conteúdo indisponível, o título das páginas de erro e o rótulo dos pares de rótulo e valor.
- [keys.ts](../../services/frontend/src/ui/common/keys.ts) — Gera chaves React estáveis para listas e distingue ocorrências repetidas com o mesmo conteúdo.
- [mark.tsx](../../services/frontend/src/ui/common/mark.tsx) — Desenha o símbolo vetorial padrão da marca, um A branco sobre o quadrado azul de caneta cortado por um traço de marca-texto, que o build grava como favicon e converte nos ícones de toque e de instalação.
- [label.ts](../../services/frontend/src/ui/common/label.ts) — Termina o rótulo de um par de rótulo e valor com dois-pontos, sem espaço antes e sem repetir o sinal quando o rótulo já o traz, para que a leitura soe como “Prova: BL 2026”.
- [message.tsx](../../services/frontend/src/ui/common/message.tsx) — Apresenta os estados de endereço inexistente ou conteúdo indisponível com a trilha da seção, a faixa de erro e os caminhos de `~/ui/page` para continuar, com o nome curto do site nos textos.

**[ui/content/](../../services/frontend/src/ui/content/)**

- [index.ts](../../services/frontend/src/ui/content/index.ts) — Expõe `RichText` como entrada para apresentar material editorial estruturado.
- [inline.ts](../../services/frontend/src/ui/content/inline.ts) — Converte marcações editoriais de negrito, itálico, sublinhado e índices em elementos de texto.
- [objects.tsx](../../services/frontend/src/ui/content/objects.tsx) — Renderiza tabelas e mídias dos blocos de conteúdo, com legenda e endereço apropriados.
- [prose.tsx](../../services/frontend/src/ui/content/prose.tsx) — Omite os delimitadores de anotação interlinear e escolhe texto simples, Markdown ou fórmulas conforme a notação recebida.
- [rich.tsx](../../services/frontend/src/ui/content/rich.tsx) — Transforma blocos de conteúdo em títulos, listas, destaques, tabelas, imagens e blocos visuais interativos (`chart`, `model`, `scene`, `mindmap`, `diagram`, `canvas`, `circuit`, `molecule` e `graph`) via `Visual`.

**[ui/elements/](../../services/frontend/src/ui/elements/)**

- [blocks.tsx](../../services/frontend/src/ui/elements/blocks.tsx) — Fornece painéis e botões com retorno de pressão. O resumo de painel mantém o retorno visual após a ativação por teclado, mouse ou toque.
- [fold.tsx](../../services/frontend/src/ui/elements/fold.tsx) — Oferece `Fold`, a dobra compartilhada que desdobra a altura do conteúdo ao montar e a recolhe antes de desmontar, com esmaecimento, instantânea com movimento reduzido ou animações pausadas.
- [icons.tsx](../../services/frontend/src/ui/elements/icons.tsx) — Oferece o componente único `Icon`, que desenha em SVG o ícone do vocabulário compartilhado no tamanho pedido, com `currentColor`, oculto dos leitores de tela ou anunciado como imagem quando recebe `label`. Nomes desconhecidos usam o livro aberto.
- [index.ts](../../services/frontend/src/ui/elements/index.ts) — Expõe os componentes de página, os ícones, a dobra, o aviso compartilhado e os estados de espera.
- [waiting.tsx](../../services/frontend/src/ui/elements/waiting.tsx) — Oferece `WaitingRows`, o esqueleto único das listas em espera, com linhas de 60 px que repetem o ladrilho de 36 px, a barra do título e a do subtítulo, e o rótulo para leitores de tela, e `Settle`, que anima a altura do conteúdo quando a espera dá lugar à lista ou ao estado vazio.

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
- [access.ts](../../services/frontend/src/ui/glyphs/access.ts) — Guarda os ícones de acesso do IBM Carbon: cadeado, chave, identificação, escudo, conta, pessoa, inscrição, entrada, saída, e-mail, arroba, telefone, visibilidade e ajustes.
- [actions.ts](../../services/frontend/src/ui/glyphs/actions.ts) — Guarda as setas, divisas, sinais, marcas de conclusão, busca, menu, ajuste, envio, download, atualização, sincronização, sorteio, lixeira, cópia, filtro, link e reticências.
- [sections.ts](../../services/frontend/src/ui/glyphs/sections.ts) — Guarda os ícones das seções e dos materiais, incluindo calculadora, livro, caderno, calendário e marcadores.
- [status.ts](../../services/frontend/src/ui/glyphs/status.ts) — Guarda os ícones de informação, alerta, erro, ajuda, sucesso, estado vazio, estrela, relógio, tempo livre, histórico, bússola, bandeira, sem conexão, os temas claro, escuro e do sistema, a aparência e a pausa.

**[ui/header/](../../services/frontend/src/ui/header/)**

- [index.ts](../../services/frontend/src/ui/header/index.ts) — Expõe a barra superior, o menu lateral, os atalhos, a ordem e os nomes das seções, o comportamento do menu, do painel das subseções no trilho e da gaveta e a observação da conexão.

**[ui/header/account/](../../services/frontend/src/ui/header/account/)**

- [index.ts](../../services/frontend/src/ui/header/account/index.ts) — Expõe a linha da conta do pé do menu lateral e o tipo de quem está vendo a página.
- [row.tsx](../../services/frontend/src/ui/header/account/row.tsx) — Escolhe a linha do pé: a da sessão editorial própria, com o usuário, **Conta editorial**, **Aparência**, **Pausar animações** e **Sair da área editorial**; a de quem entrou, com **Minha conta**, **Área editorial** para a equipe, **Aparência**, **Pausar animações**, o estado da sincronização quando pede atenção e **Sair**; ou a de quem visita.
- [user.tsx](../../services/frontend/src/ui/header/account/user.tsx) — Desenha a linha de quem entrou, como no Replit: avatar com a inicial, nome com reticências e a engrenagem que leva às configurações; a linha abre para cima o menu da conta, com o cabeçalho do nome e do papel, os links, o tema, **Pausar animações** e os grupos de cada sessão. No trilho, resta o avatar.
- [visitor.tsx](../../services/frontend/src/ui/header/account/visitor.tsx) — Oferece, para quem visita uma instalação aberta, uma linha discreta com o avatar genérico e **Entrar**, nas proporções da linha da conta, e o link **Criar conta** com o cadastro aberto.
- [avatar.tsx](../../services/frontend/src/ui/header/account/avatar.tsx) — Desenha o avatar da conta com a inicial do nome ou, sem nome, o ícone genérico.

**[ui/header/flyout/](../../services/frontend/src/ui/header/flyout/)**

- [index.ts](../../services/frontend/src/ui/header/flyout/index.ts) — Expõe o painel das subseções no trilho: a escolha entre painel e grupo, a abertura pelo clique e a observação do menu lateral.
- [flyout.ts](../../services/frontend/src/ui/header/flyout/flyout.ts) — Trata o clique nos grupos de Provas e Treinos como abertura do painel desde o início da transição para o trilho. Mantém a escolha durante o ajuste de largura e sincroniza `aria-expanded`. Fecha ao voltar ao menu largo, ao escolher um destino, ao clicar fora, ao sair do grupo ou ao pressionar Escape, que devolve o foco ao botão.

**[ui/header/motion/](../../services/frontend/src/ui/header/motion/)**

- [index.ts](../../services/frontend/src/ui/header/motion/index.ts) — Expõe o comportamento da gaveta, da busca do celular, do menu lateral, da dobra dos grupos na chegada e do recolhimento dos menus antes da navegação executado no navegador.
- [fold.ts](../../services/frontend/src/ui/header/motion/fold.ts) — Guarda, ao sair por uma navegação entre documentos, os grupos do menu lateral que estavam abertos e, na chegada antes da primeira pintura, mostra esse estado sem transição e anima até o da página nova, para Provas e Treinos se dobrarem e desdobrarem em vez de trocar num quadro. Com movimento reduzido ou pausado, com o menu oculto ou com a página já pintada, não faz nada.
- [leave.ts](../../services/frontend/src/ui/header/motion/leave.ts) — Quando uma navegação entre documentos começa com popovers automáticos abertos, como o menu da conta, **Mais**, **Aparência** e a gaveta, cancela o pedido, fecha os menus do mais recente ao mais antigo com a animação de saída e só então navega, para nada sumir num quadro. Com movimento reduzido ou pausado, num envio de formulário ou numa travessia do histórico, a navegação segue de imediato. Um novo pedido durante a saída cancela o anterior.
- [menu.ts](../../services/frontend/src/ui/header/motion/menu.ts) — Leva o foco à página aberta da gaveta de seções, sem abrir o teclado, e ao campo da busca do celular quando abrem e as fecha ao voltar pelo histórico e ao alargar a tela. Escape, o toque fora e a devolução do foco vêm da Popover API. Fecha o menu **Estudar** ao escolher um link.
- [side.ts](../../services/frontend/src/ui/header/motion/side.ts) — Recolhe e expande o menu lateral pelo botão **Recolher menu**, abre os grupos pelo botão de subseções, ou o painel quando o menu é o trilho, mantém `aria-expanded`, grava a escolha no cookie `atlas_menu` lido pelo Worker e num espelho local e acompanha outras abas.

**[ui/header/order/](../../services/frontend/src/ui/header/order/)**

- [index.ts](../../services/frontend/src/ui/header/order/index.ts) — Expõe o mapa de destinos da navegação e a ordem das páginas.
- [sections.ts](../../services/frontend/src/ui/header/order/sections.ts) — Reúne os destinos e cores do menu público **Estudar**. Define as seções do menu lateral e suas subpáginas (Provas e Treinos), os atalhos pessoais da barra superior, com **Meu caderno**, o nome canônico de cada página de seção, usado no caminho das páginas de erro e no título do documento, e a escolha do destino mais específico para um endereço. Também encontra a seção aberta a partir do endereço; a questão aberta num caderno (`caderno` ou `examId`) marca **Arquivo de provas**.
- [travel.ts](../../services/frontend/src/ui/header/order/travel.ts) — Ordena as seções e os atalhos, diz se uma navegação trocou de seção, para o foco ir ao conteúdo, e devolve a seção de um endereço para o caminho das páginas de erro.

**[ui/header/status/](../../services/frontend/src/ui/header/status/)**

- [index.ts](../../services/frontend/src/ui/header/status/index.ts) — Expõe a observação da conexão do aparelho e o aviso do estado da sincronização.
- [sync.ts](../../services/frontend/src/ui/header/status/sync.ts) — Define o evento `atlas-sync`, que o caderno dispara com o tom e o texto do estado da sincronização por `announceSync`, e mostra esse texto na nota do menu da conta só quando o estado pede atenção.
- [watch.ts](../../services/frontend/src/ui/header/status/watch.ts) — Marca a raiz do documento com `data-offline` quando o navegador perde a conexão e remove a marca ao reconectar.

**[ui/header/side/](../../services/frontend/src/ui/header/side/)**

- [index.ts](../../services/frontend/src/ui/header/side/index.ts) — Expõe o menu lateral.
- [side.tsx](../../services/frontend/src/ui/header/side/side.tsx) — Desenha o menu lateral `#secoes`, uma coluna da altura da tela sob a barra com a área rolável no alto (as seções, ou o menu de configurações da página, como o do caderno), sem repetir **Meu caderno**, que fica na barra superior, e o pé fixo com a conta. No celular, o mesmo elemento vira a gaveta da Popover API.
- [sections.tsx](../../services/frontend/src/ui/header/side/sections.tsx) — Exibe as seções e seus links. Os painéis de Provas e Treinos reaproveitam os ícones dos destinos e distinguem a página atual com um visto. O botão de subseções mantém a dica com o nome do grupo.

**[ui/header/view/](../../services/frontend/src/ui/header/view/)**

- [index.ts](../../services/frontend/src/ui/header/view/index.ts) — Expõe a barra superior, os atalhos, a conexão e as preferências.
- [header.tsx](../../services/frontend/src/ui/header/view/header.tsx) — Compõe a barra superior fixa do painel: **Menu lateral** no computador ou **Menu** no celular, a marca, a busca interativa centralizada, a lupa que abre a busca no celular, os atalhos pessoais, o aviso de falta de conexão e, só para quem não entrou, **Aparência**. A conta fica no pé do menu lateral, que vem logo depois e recebe o menu de configurações da página quando há um.
- [public.tsx](../../services/frontend/src/ui/header/view/public.tsx) — Monta a barra de visitantes com a marca, links diretos para seis áreas de estudo, a aparência e as ações de conta. Em telas estreitas, o menu **Estudar** reúne os links, os atalhos da página e o cadastro quando disponível.
- [links.tsx](../../services/frontend/src/ui/header/view/links.tsx) — Renderiza **Meu caderno** para quem entrou e **Entrar** para quem visita como atalhos com nome acessível, dica e estado atual; a sessão editorial própria, que não tem caderno, não recebe nenhum dos dois.
- [status.tsx](../../services/frontend/src/ui/header/view/status.tsx) — Mostra o aviso **Sem conexão** na barra, com ícone, rótulo e explicação para leitores de tela, apenas quando a raiz recebe `data-offline`, e abre o painel **Aparência** pelo botão da barra.

**[ui/session/](../../services/frontend/src/ui/session/)**

- [index.ts](../../services/frontend/src/ui/session/index.ts) — Expõe o sinal de sessão e o leitor de respostas da API compartilhados pelas áreas.
- [api.ts](../../services/frontend/src/ui/session/api.ts) — Faz as chamadas de mesma origem sem redirecionamento nem cache e lê o envelope `{error:{code,message}}` numa `ApiError` com o status, o código e a mensagem, ou um texto padrão quando a resposta não traz mensagem; usado pelo editor, pela prática, pelo treino surpresa e pela preparação do leitor sem rede.
- [session.ts](../../services/frontend/src/ui/session/session.ts) — Classifica a sessão em `student`, `staff` ou `none` para o atributo `data-session` da raiz, responde `signedIn()` no navegador e oferece `useSession`, que acompanha o evento `atlas-session`.

**[ui/motion/](../../services/frontend/src/ui/motion/)

- [index.ts](../../services/frontend/src/ui/motion/index.ts) — Expõe os auxiliares de movimento compartilhados pelas áreas.
- [size.ts](../../services/frontend/src/ui/motion/size.ts) — `useAnimatedSize` e `animateSize` ajustam a altura em uma troca explícita. `useContentSize` acompanha alterações nos nós e textos de uma caixa com conteúdo assíncrono. O ajuste parte da altura visível, inclusive numa inversão, e respeita `reducedMotion` e a pausa do aparelho.
- [flip.ts](../../services/frontend/src/ui/motion/flip.ts) — `flip` mede os elementos antes e depois de uma mudança e os desliza da posição anterior até a nova, cancelando o deslizamento anterior.
- [exit.ts](../../services/frontend/src/ui/motion/exit.ts) — `afterMotion` espera as animações finitas do próprio elemento e de seus pseudoelementos, sem esperar as dos descendentes, como um aviso dentro de uma janela, e `useExit` mantém o elemento montado com `closing` até a saída terminar. `watchPopovers` marca `data-closing` no `beforetoggle` de fechamento de qualquer `[popover]` e tira a marca quando a saída termina, para que o padrão global anime a saída sem regras próprias. Um popover com transições próprias não recebe a marca e usa a própria saída.
- [swap.ts](../../services/frontend/src/ui/motion/swap.ts) — `swapView` troca um ou mais conteúdos dentro de uma View Transition do tipo `atlas-swap`, dando a cada um o nome `atlas-swap-n` e a classe `atlas-swap`, devolve a promessa da atualização e aplica a mudança de imediato sem suporte ou com movimento reduzido; `viewSwaps` diz se a troca animada está disponível.

**[ui/interaction/](../../services/frontend/src/ui/interaction/)**

- [index.ts](../../services/frontend/src/ui/interaction/index.ts) — Expõe o ajuste animado dos botões de conclusão, o anel de foco animado, a lista que espera a saída das linhas removidas e a leitura dos tokens de movimento.
- [focus.ts](../../services/frontend/src/ui/interaction/focus.ts) — Anima o contorno de foco de 4 para 2 px em `--duration-quick`. `useFocusAfterResize` foca o resumo na hora e espera a altura das questões se estabilizar para rolar até ele, se ainda estiver em foco.
- [leave.ts](../../services/frontend/src/ui/interaction/leave.ts) — `useLeaving` mantém na lista, na posição anterior, as linhas que saíram dos itens, marca cada uma com `data-exiting` e `inert`, anima a opacidade, a altura, o recuo e a margem até zero e só então a tira; com movimento reduzido, a linha sai de imediato, e uma linha que volta antes do fim recupera o estado. O contêiner recebe `list` e tem um filho por linha, na ordem de `entries`.
- [resize.ts](../../services/frontend/src/ui/interaction/resize.ts) — Mede a largura antes e depois da mudança de estado e fica imediato com movimento reduzido ou com as animações pausadas.
- [tokens.ts](../../services/frontend/src/ui/interaction/tokens.ts) — Lê as durações e curvas de movimento dos tokens com uma única regra de valor ausente.

**[ui/media/](../../services/frontend/src/ui/media/)**

- [address.ts](../../services/frontend/src/ui/media/address.ts) — Normaliza endereços locais de mídia e resolve fontes de imagem aceitas pela interface.
- [dimensions.ts](../../services/frontend/src/ui/media/dimensions.ts) — Associa as dimensões fornecidas pelo catálogo às imagens dos materiais para reservar o espaço da figura antes do carregamento.
- [square.ts](../../services/frontend/src/ui/media/square.ts) — Prepara no navegador um ícone quadrado: aceita PNG, JPEG ou WebP de até 16 MB com pelo menos 192 px de lado, recorta o centro, reduz para até 512 px sem ampliar e grava PNG abaixo de 512 KB, descendo de tamanho quando preciso. Também converte o arquivo em Base64 para o envio em JSON.
- [index.ts](../../services/frontend/src/ui/media/index.ts) — Expõe as dimensões das figuras do catálogo, a seleção de endereços de imagem aceitos pela interface e o preparo de ícones quadrados.

**[ui/notifications/](../../services/frontend/src/ui/notifications/)**

- [index.tsx](../../services/frontend/src/ui/notifications/index.tsx) — Anuncia cada mensagem no formulário e exibe seu cartão na pilha de avisos.
- [card.tsx](../../services/frontend/src/ui/notifications/card.tsx) — Mostra o tom do aviso, controla o fechamento automático e devolve o foco ao controle anterior no fechamento manual.
- [notice.ts](../../services/frontend/src/ui/notifications/notice.ts) — Acompanha a mensagem até o fim da saída e descarta avisos ao restaurar uma página do histórico.
- [stack.ts](../../services/frontend/src/ui/notifications/stack.ts) — Mantém os avisos na camada do diálogo ativo e os recoloca na página quando o diálogo sai.

**[ui/page/](../../services/frontend/src/ui/page/)**

- [index.ts](../../services/frontend/src/ui/page/index.ts) — Expõe a trilha, a faixa de título compartilhada das páginas e sua linha de metadados, o estado vazio `EmptyState` e a lista de caminhos das páginas de erro.
- [empty.tsx](../../services/frontend/src/ui/page/empty.tsx) — Desenha o estado vazio canônico `.empty`: o ladrilho neutro de 40 px com o ícone, o título em `h3`, ou `h2` quando fica sozinho, uma frase, que anuncia a mudança com `role="status"` quando `status` é pedido, e as ações opcionais, um só botão como filho direto (`action`) ou o grupo em `.empty-actions` (`actions`).
- [crumb.tsx](../../services/frontend/src/ui/page/crumb.tsx) — Monta a trilha "Caminho da página" a partir de Início com os passos recebidos. Cada passo com endereço vira link, e o último sem endereço recebe `aria-current="page"`. O último passo com endereço (`.crumb-up`) traz a seta de voltar, que só aparece no celular, onde a trilha vira esse único link.
- [header.tsx](../../services/frontend/src/ui/page/header.tsx) — Compõe a faixa de título com sinal de área, rótulo, título, descrição, ações e arte. Quando recebe `cover`, mostra o ícone da seção junto do título. A lista de aulas usa `Emblem` para carregar a pilha de livros. Aceita `art` para usar um componente no lugar da ilustração, `badge` para um ícone acima do rótulo e `titleId` e `focusable` para que o título já venha do servidor com identificador e foco programático. Exporta `PageMeta`, a linha de metadados em etiquetas reaproveitada pelo leitor, que destaca o valor depois de “rótulo: ” e o número que abre o dado, sem partir um horário como “00:01”.
- [ways.tsx](../../services/frontend/src/ui/page/ways.tsx) — Lista os caminhos para continuar das páginas de erro como linhas do painel `.board`, sob o cabeçalho `.board-head`, com ícone neutro alinhado à primeira linha, título, descrição e seta.

**[ui/practice/](../../services/frontend/src/ui/practice/)**

- [index.ts](../../services/frontend/src/ui/practice/index.ts) — Expõe moldura, folha da questão, leitura de blocos, paginação, listagem e os filtros comuns compartilhados na prática e na oficina.

**[ui/practice/layout/](../../services/frontend/src/ui/practice/layout/)**

- [frame.tsx](../../services/frontend/src/ui/practice/layout/frame.tsx) — Compõe a moldura das páginas de prática e da oficina com o caminho a partir do segundo nível, a abertura `PageHeader` com linha de dados e ações, sem ilustração, e o link externo.
- [index.ts](../../services/frontend/src/ui/practice/layout/index.ts) — Expõe a moldura, o sinal de tela estreita, os formatadores e os convites para entrar.
- [media.ts](../../services/frontend/src/ui/practice/layout/media.ts) — Informa com `useSyncExternalStore` se a tela está abaixo de 960 px para mover as anotações para o lugar no celular.
- [text.ts](../../services/frontend/src/ui/practice/layout/text.ts) — Formata rótulos de dificuldade e formato e contagens, nomeia a prova por banca e ano e o caderno pelo rótulo ou pelo título, valida endereços externos e cria os endereços de cadernos, os resumos de enunciados e o trecho de cerca de 120 caracteres que as respostas guardam no caderno.
- [visitor.tsx](../../services/frontend/src/ui/practice/layout/visitor.tsx) — Oferece o link de entrada com retorno e o aviso “Entre para guardar seu progresso no caderno”, exibidos só a visitantes pelo atributo `data-session`.

**[ui/practice/listing/](../../services/frontend/src/ui/practice/listing/)**

- [index.ts](../../services/frontend/src/ui/practice/listing/index.ts) — Expõe a paginação e os filtros comuns das listas de prática.
- [filters.ts](../../services/frontend/src/ui/practice/listing/filters.ts) — Converte as facetas da API em opções com contagem, ordena por nome, declara os filtros comuns de instituição e de ano, do mais recente ao mais antigo, e o **Ordenar** do fim da barra, que nas listagens por ano só aparece com mais de um ano ou com `ordem` no endereço, esconde os filtros sem opções e escreve o rótulo **Mais filtros (n)**.
- [pages.tsx](../../services/frontend/src/ui/practice/listing/pages.tsx) — Produz os controles de página anterior e seguinte mantendo os parâmetros da consulta, com o total e a página atual numa linha `.meta`.

**[ui/practice/reading/](../../services/frontend/src/ui/practice/reading/)**

- [blocks.tsx](../../services/frontend/src/ui/practice/reading/blocks.tsx) — Agrupa parágrafos, citações e subitens para apresentar materiais dentro de questões, simulados e redações.
- [citation.tsx](../../services/frontend/src/ui/practice/reading/citation.tsx) — Escreve uma citação como texto seguido do link curto **Ver fonte**, que não quebra a linha, abre em nova aba e leva a citação inteira no nome acessível; sem endereço web, fica só o texto.
- [figure.tsx](../../services/frontend/src/ui/practice/reading/figure.tsx) — Apresenta citações e textos de apoio como figuras com a fonte, pela citação comum, ou a atribuição na legenda.
- [index.ts](../../services/frontend/src/ui/practice/reading/index.ts) — Expõe a leitura de blocos, a citação, a legenda de fonte e o contrato dos blocos de conteúdo.
- [structure.ts](../../services/frontend/src/ui/practice/reading/structure.ts) — Descreve a estrutura dos blocos de apoio, incluindo mídia, atribuição, fonte e subitens.

**[ui/practice/sheet/](../../services/frontend/src/ui/practice/sheet/)**

- [head.tsx](../../services/frontend/src/ui/practice/sheet/head.tsx) — Desenha o cabeçalho de caderno de prova da questão, com o rótulo **Questão 1** compartilhado com a folha `.question-sheet` e a prova por banca e ano seguida dos demais dados numa linha `.meta`.
- [index.ts](../../services/frontend/src/ui/practice/sheet/index.ts) — Expõe o cabeçalho de caderno de prova da questão.

**[ui/question/](../../services/frontend/src/ui/question/)**

- [group.tsx](../../services/frontend/src/ui/question/group.tsx) — Apresenta a folha da questão das verificações, dos exercícios, da checagem rápida e do treino: cabeçalho **Questão 1 de 3**, ou um título legível com nota discreta, o estado depois da correção, o enunciado, as alternativas e o retorno dentro da folha.
- [index.ts](../../services/frontend/src/ui/question/index.ts) — Expõe a folha, a alternativa, o conjunto de alternativas, as marcas de caneta, o retorno e o modelo das questões.
- [marks.tsx](../../services/frontend/src/ui/question/marks.tsx) — Desenha as marcas de caneta da correção (círculo, visto e xis), com traço que se desenha uma vez, e o retorno com a escolha e a explicação, sem repetir o gabarito marcado na alternativa. `AnswerKey` identifica a resposta final com um marcador de página e destaca respostas curtas.
- [model.ts](../../services/frontend/src/ui/question/model.ts) — Define itens, alternativas e resultados das verificações e calcula com `gradeOf` a marca de cada alternativa a partir do gabarito, da escolha e do acerto, sem revelar um gabarito omitido.
- [option.tsx](../../services/frontend/src/ui/question/option.tsx) — Renderiza a única alternativa do produto, em botão de opção ou caixa de seleção para a somatória, com a bolha de cartão-resposta, o círculo no erro e o rótulo **Gabarito**, dentro de um grupo com a legenda visível **Escolha uma alternativa** ou a recebida, usada pela questão, pelo simulado, pelo estudo e pelo leitor sem rede.

**[ui/scene/](../../services/frontend/src/ui/scene/)**

- [index.ts](../../services/frontend/src/ui/scene/index.ts) — Expõe o componente `Scene`, as chaves `models` com os nomes `labels` em português, a validação `isModel` e os tipos `Model`, `Preset` e `Variant`, sem incluir o renderizador no módulo da página.

**[ui/scene/cache/](../../services/frontend/src/ui/scene/cache/)**

- [index.ts](../../services/frontend/src/ui/scene/cache/index.ts) — Expõe a chave e a prateleira dos ícones parados já desenhados.
- [key.ts](../../services/frontend/src/ui/scene/cache/key.ts) — Monta a chave de um ícone parado pelo modelo, a variante, a predefinição, a sombra, o tamanho da caixa, a densidade da tela e as cores do tema.
- [shelf.ts](../../services/frontend/src/ui/scene/cache/shelf.ts) — Guarda em memória e, só para quem entrou, no Cache Storage, num cache por versão do app que apaga os anteriores, o PNG de cada ícone parado, e pinta o guardado direto no canvas nas navegações seguintes.

**[ui/scene/view/](../../services/frontend/src/ui/scene/view/)**

- [index.ts](../../services/frontend/src/ui/scene/view/index.ts) — Expõe o componente das cenas.
- [launch.ts](../../services/frontend/src/ui/scene/view/launch.ts) — Espera a cena entrar na tela; a que já está visível ao montar começa na hora, e as demais esperam o navegador ficar ocioso por no máximo 100 ms. Pinta o ícone parado guardado quando existe, sem importar o renderizador, e só o desenha de novo se o tema mudar; senão, durante a View Transition da chegada, espera a troca de página terminar, para o desenho não travar o movimento, e importa o renderizador uma única vez, antecipado nas cenas animadas, e guarda o quadro pronto.
- [scene.tsx](../../services/frontend/src/ui/scene/view/scene.tsx) — Renderiza no servidor a caixa de `--scene-size` com a proporção de `width` e `height`, o canvas no tamanho da caixa e os atributos das escolhas. Sem `label`, a caixa fica oculta dos leitores de tela; com `label`, vira uma imagem nomeada.
- [settings.ts](../../services/frontend/src/ui/scene/view/settings.ts) — Resolve os padrões de cada predefinição, inclusive a sombra hachurada da abertura e dos ícones parados e o traço de ícone, sempre parado e sem sombra, e grava as escolhas em atributos `data-` usados pelas folhas de estilo e pelos testes.
- [loader.ts](../../services/frontend/src/ui/scene/view/loader.ts) — Liga cada canvas a uma `Launch`, impede ativações duplicadas do mesmo canvas e ativa a figura alternativa quando falta `IntersectionObserver` ou `ResizeObserver`.

**[ui/scene/presets/](../../services/frontend/src/ui/scene/presets/)**

- [index.ts](../../services/frontend/src/ui/scene/presets/index.ts) — Expõe as chaves dos objetos, os nomes em português e a família de cada chave.
- [shelf.ts](../../services/frontend/src/ui/scene/presets/shelf.ts) — Lista as 26 chaves gravadas pelo acervo, em ordem fixa, e indica o módulo que constrói cada uma. Uma chave publicada nunca muda de nome nem sai da lista.
- [labels.ts](../../services/frontend/src/ui/scene/presets/labels.ts) — Dá a cada chave um nome em português para seletores e textos alternativos, num objeto literal que o empacotador descarta das páginas que não o usam.

**[ui/scene/render/](../../services/frontend/src/ui/scene/render/)**

- [index.ts](../../services/frontend/src/ui/scene/render/index.ts) — Entrada do módulo carregado sob demanda. Valida a chave, carrega a malha e os traços, calcula a sombra de contato e entrega a cena animada ao relógio ou o ícone parado ao estúdio, devolvendo a liberação; sem WebGL, marca a tela com `data-failed`.
- [clock.ts](../../services/frontend/src/ui/scene/render/clock.ts) — Conduz um único laço de quadros para as cenas animadas, pausa as que saem da tela e a aba oculta e, com movimento reduzido ou com `data-motion="paused"` no documento, observado por um único `MutationObserver`, desenha um só quadro parado na pose em que a cena estava, sem salto ao pausar nem ao retomar; a tela de cada cena tem `data-moving` enquanto anima.
- [stage.ts](../../services/frontend/src/ui/scene/render/stage.ts) — Mantém o contexto WebGL de uma cena animada, ajusta a resolução à caixa e à densidade da tela com um `ResizeObserver`, relê as cores quando o tema muda, revela o canvas depois do primeiro quadro, exibe a figura alternativa ao perder o contexto e refaz os recursos quando ele volta.
- [studio.ts](../../services/frontend/src/ui/scene/render/studio.ts) — Desenha os ícones parados num único contexto fora da tela com pelo menos o dobro de pixels, transfere cada quadro para o canvas do ícone em lotes de até 8 ms, avisa quando cada quadro fica pronto, redesenha os ícones montados quando o tema muda e só libera o contexto dois segundos depois que o último ícone sai da página.
- [raster.ts](../../services/frontend/src/ui/scene/render/raster.ts) — Calcula a resolução pela caixa e pela densidade da tela, limitada a 1,6 milhão de pixels, monta a câmera e o estilo de cada quadro, desenha o ícone parado no contexto compartilhado com `shoot` e entrega o quadro ao canvas visível.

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

**[ui/count/](../../services/frontend/src/ui/count/)**

- [format.ts](../../services/frontend/src/ui/count/format.ts) — Formata quantidades em pt-BR, com separador de milhar, e monta o par número e palavra no singular ou no plural; é a única regra de contagem, reexportada por `ui/practice` e `ui/filters`.
- [index.ts](../../services/frontend/src/ui/count/index.ts) — Expõe `formatCount` e `count`.

**[ui/math/](../../services/frontend/src/ui/math/)**

- [detect.ts](../../services/frontend/src/ui/math/detect.ts) — Reconhece fórmulas reais num texto, sem confundir preços como “R$ 12,00”, procura fórmulas nos dados da página sem serializá-los e liga a folha do KaTeX no navegador quando uma fórmula aparece.
- [index.ts](../../services/frontend/src/ui/math/index.ts) — Expõe a detecção de fórmulas e a folha do KaTeX.

**[ui/text/](../../services/frontend/src/ui/text/)**

- [deferred.ts](../../services/frontend/src/ui/text/deferred.ts) — Carrega os renderizadores de Markdown e notação matemática sob demanda no cliente.
- [excerpt.ts](../../services/frontend/src/ui/text/excerpt.ts) — Recorta o texto para criar uma prévia, respeitando os limites de tamanho e de sentença.
- [formats.tsx](../../services/frontend/src/ui/text/formats.tsx) — Configura a leitura de notação matemática em Markdown e sua renderização com KaTeX e, na leitura, prende à fórmula em linha o parêntese, as aspas e a pontuação vizinhos, para a linha não quebrar entre eles.
- [index.ts](../../services/frontend/src/ui/text/index.ts) — Expõe `excerpt` para gerar resumos dos materiais sem carregar os renderizadores ricos.
- [markdown.tsx](../../services/frontend/src/ui/text/markdown.tsx) — Configura o Markdown com extensões de tabelas e marcações editoriais e adapta a saída ao contexto compacto.

**[ui/visuals/](../../services/frontend/src/ui/visuals/)**

- [index.ts](../../services/frontend/src/ui/visuals/index.ts) — Reexporta `isVisual`, `Visual`, os componentes `Canvas`, `Chart`, `Circuit`, `Diagram`, `Graph`, `Mindmap`, `Molecule` e `Space` e os utilitários de `shared/`.

**[ui/visuals/block/](../../services/frontend/src/ui/visuals/block/)**

- [index.ts](../../services/frontend/src/ui/visuals/block/index.ts) — Expõe `isVisual` e `Visual`.
- [visual.tsx](../../services/frontend/src/ui/visuals/block/visual.tsx) — Reconhece os nove tipos visuais (`chart`, `model`, `scene`, `mindmap`, `diagram`, `canvas`, `circuit`, `molecule` e `graph`) e despacha cada bloco para o componente correspondente.

**[ui/visuals/canvas/](../../services/frontend/src/ui/visuals/canvas/)**

- [canvas.tsx](../../services/frontend/src/ui/visuals/canvas/canvas.tsx) — Renderiza desenhos técnicos em SVG com grade, painéis, camadas controladas por etapas, seleção de elementos com nota explicativa e estado vazio.
- [geometry.ts](../../services/frontend/src/ui/visuals/canvas/geometry.ts) — Calcula geometria vetorial para arcos, ângulos, curvas Bézier, ondas senoidais, molas, réguas graduadas, posições de rótulos e caixas clicáveis.
- [index.ts](../../services/frontend/src/ui/visuals/canvas/index.ts) — Expõe `Canvas`, `parseCanvas`, os utilitários geométricos e os tipos do desenho técnico.
- [parse.ts](../../services/frontend/src/ui/visuals/canvas/parse.ts) — Interpreta e normaliza dimensões, grade, painéis, etapas e todas as primitivas do desenho técnico (`rect`, `circle`, `ellipse`, `polygon`, `line`, `arrow`, `doubleArrow`, `arc`, `angle`, `curve`, `wave`, `ruler`, `point` e `text`).
- [shapes.tsx](../../services/frontend/src/ui/visuals/canvas/shapes.tsx) — Desenha definições SVG de setas e hachuras, grade, painéis e cada primitiva geométrica do desenho técnico.

**[ui/visuals/chart/](../../services/frontend/src/ui/visuals/chart/)**

- [chart.tsx](../../services/frontend/src/ui/visuals/chart/chart.tsx) — Renderiza gráficos interativos de função, linha, dispersão (`scatter`) e barra em SVG com regiões sombreadas (`shaded`), eixos, guias, marcadores cheios ou abertos (`hollow`), legenda selecionável e leitura ao passar o ponteiro.
- [controls.tsx](../../services/frontend/src/ui/visuals/chart/controls.tsx) — Fornece controles deslizantes de parâmetros, botão de restaurar e etiquetas selecionáveis da legenda do gráfico.
- [formula.ts](../../services/frontend/src/ui/visuals/chart/formula.ts) — Compila expressões matemáticas em texto com analisador recursivo seguro, constantes e funções elementares sem `eval`.
- [index.ts](../../services/frontend/src/ui/visuals/chart/index.ts) — Expõe `Chart` e o compilador `compile`.
- [layout.ts](../../services/frontend/src/ui/visuals/chart/layout.ts) — Interpreta especificações JSON de gráficos (incluindo séries de dispersão `scatter`, marcadores abertos `hollow` e regiões sombreadas `shaded`), amostra curvas com quebra em assíntotas verticais e calcula domínios, marcas e coordenadas.

**[ui/visuals/circuit/](../../services/frontend/src/ui/visuals/circuit/)**

- [circuit.tsx](../../services/frontend/src/ui/visuals/circuit/circuit.tsx) — Renderiza circuitos elétricos interativos em SVG com alternância de chaves, interrupção de correntes, seleção de componentes e nós e estado vazio.
- [index.ts](../../services/frontend/src/ui/visuals/circuit/index.ts) — Expõe `Circuit`, `parseCircuit`, `segmentGeometry` e os tipos de circuito.
- [parse.ts](../../services/frontend/src/ui/visuals/circuit/parse.ts) — Interpreta componentes, nós, correntes e junções, infere dimensões da malha e calcula a geometria horizontal, vertical ou diagonal de cada ramo.
- [symbols.tsx](../../services/frontend/src/ui/visuals/circuit/symbols.tsx) — Desenha os símbolos elétricos em SVG (condutor, resistor, bateria, capacitor, indutor, lâmpada, chave, amperímetro, voltímetro, diodo e terra), marcadores de nó e setas de corrente.

**[ui/visuals/diagram/](../../services/frontend/src/ui/visuals/diagram/)**

- [diagram.tsx](../../services/frontend/src/ui/visuals/diagram/diagram.tsx) — Interpreta fluxos, ciclos, grades, quadros comparativos (`compare`), vetores, escalas e quadros de sinais (`intervals`) e coordena seleção, resultante e nota explicativa.
- [flow.tsx](../../services/frontend/src/ui/visuals/diagram/flow.tsx) — Desenha fluxogramas lineares, grafos acíclicos dirigidos em colunas topológicas e ciclos em SVG com conectores selecionáveis.
- [grid.tsx](../../services/frontend/src/ui/visuals/diagram/grid.tsx) — Monta grades matriciais com cabeçalhos de linha e coluna e quadros comparativos lado a lado (`CompareDiagram`) com colunas estruturadas e pares selecionáveis.
- [index.ts](../../services/frontend/src/ui/visuals/diagram/index.ts) — Expõe `Diagram` e `resultantVector`.
- [vectors.tsx](../../services/frontend/src/ui/visuals/diagram/vectors.tsx) — Calcula o vetor resultante e desenha diagramas cartesianos de vetores, escalas graduadas em camadas sem sobreposição e quadros de sinais em retas reais (`IntervalsDiagram`) com extremos abertos ou fechados e guias verticais.

**[ui/visuals/graph/](../../services/frontend/src/ui/visuals/graph/)**

- [cladogram.tsx](../../services/frontend/src/ui/visuals/graph/cladogram.tsx) — Interpreta árvores filogenéticas, calcula clados monofiléticos e desenha cladogramas com traços de apomorfia e seleção de ancestrais e táxons.
- [graph.tsx](../../services/frontend/src/ui/visuals/graph/graph.tsx) — Coordena os leiautes `network`, `cladogram` e `pedigree`, a limpeza e exibição da seleção e a nota explicativa.
- [index.ts](../../services/frontend/src/ui/visuals/graph/index.ts) — Expõe `Graph`, os analisadores e utilitários (`computeDegrees`, `collectClade`, `memberStatus` e `toRoman`) e os tipos dos grafos.
- [network.tsx](../../services/frontend/src/ui/visuals/graph/network.tsx) — Calcula graus de entrada, saída e total, posiciona vértices automaticamente quando sem coordenadas e desenha grafos orientados ou não orientados com arestas retas, curvas, paralelas, ponderadas e laços.
- [pedigree.tsx](../../services/frontend/src/ui/visuals/graph/pedigree.tsx) — Interpreta gerações em algarismos romanos, resolve estados genéticos (afetado, portador e não afetado) e desenha heredogramas com símbolos de sexo, óbito, uniões e prole.

**[ui/visuals/mindmap/](../../services/frontend/src/ui/visuals/mindmap/)**

- [index.ts](../../services/frontend/src/ui/visuals/mindmap/index.ts) — Expõe `Mindmap`, o cálculo de leiaute em árvore e os tipos do mapa mental.
- [mindmap.tsx](../../services/frontend/src/ui/visuals/mindmap/mindmap.tsx) — Gerencia a seleção de nós, a expansão e o recolhimento de ramos e aceita legendas em texto ou `ReactNode`.
- [nodes.tsx](../../services/frontend/src/ui/visuals/mindmap/nodes.tsx) — Renderiza o grafo posicionado com curvas cúbicas e o sumário em lista acessível no celular e pelo teclado.
- [tree.ts](../../services/frontend/src/ui/visuals/mindmap/tree.ts) — Normaliza nós com proteção contra ciclos e limite de profundidade, mede quebras de linha e calcula o leiaute direcional ou bilateral sem sobreposição.

**[ui/visuals/molecule/](../../services/frontend/src/ui/visuals/molecule/)**

- [index.ts](../../services/frontend/src/ui/visuals/molecule/index.ts) — Expõe `Molecule`, `parseMolecule`, o leiaute químico e os utilitários de fórmulas, recorte de ligações e pares livres.
- [layout.ts](../../services/frontend/src/ui/visuals/molecule/layout.ts) — Escala coordenadas químicas, recorta ligações nas caixas dos símbolos atômicos, distribui pares livres, formata subscritos de fórmulas e monta sequências de equações químicas.
- [molecule.tsx](../../services/frontend/src/ui/visuals/molecule/molecule.tsx) — Renderiza estruturas químicas isoladas, comparações e equações com reagentes, produtos, setas de reação, equilíbrio ou ressonância, ligações simples, múltiplas, aromáticas, tracejadas, cunha e tracejado em perspectiva e seleção interativa.
- [parse.ts](../../services/frontend/src/ui/visuals/molecule/parse.ts) — Interpreta átomos, cargas, cargas parciais, pares livres, ligações, anéis aromáticos, espécies e setas de reação a partir de JSON desconhecido.

**[ui/visuals/shared/](../../services/frontend/src/ui/visuals/shared/)**

- [frame.tsx](../../services/frontend/src/ui/visuals/shared/frame.tsx) — Monta a moldura `<Frame>` com cabeçalho, ferramentas, palco, nota e legenda para figuras visuais.
- [index.ts](../../services/frontend/src/ui/visuals/shared/index.ts) — Expõe o envoltório `<Frame>`, os leitores defensivos de JSON e os tons semânticos.
- [parse.ts](../../services/frontend/src/ui/visuals/shared/parse.ts) — Reúne leitores puros e seguros para objetos, textos, números finitos, sinalizadores, pontos 2D/3D e listas vindos de JSON desconhecido.
- [tones.ts](../../services/frontend/src/ui/visuals/shared/tones.ts) — Define os tons semânticos `--visual-*`, resolve tons com fallback e formata números em pt-BR sem `-0`.

**[ui/visuals/space/](../../services/frontend/src/ui/visuals/space/)**

- [builder.ts](../../services/frontend/src/ui/visuals/space/builder.ts) — Constrói malhas e traços normalizados a partir de primitivas 3D, predefinições e eixos coordenados e projeta rótulos em perspectiva.
- [engine.ts](../../services/frontend/src/ui/visuals/space/engine.ts) — Monta e anima o palco WebGL interativo com câmera orbital, controle de rotação, redimensionamento, observação de tema e pausa de animações.
- [fallback.tsx](../../services/frontend/src/ui/visuals/space/fallback.tsx) — Desenha em SVG a projeção 2D ordenada por profundidade antes da carga do WebGL ou quando o contexto falha.
- [index.ts](../../services/frontend/src/ui/visuals/space/index.ts) — Expõe `Space` e os construtores geométricos do palco 3D.
- [space.tsx](../../services/frontend/src/ui/visuals/space/space.tsx) — Gerencia arraste por ponteiro, atalhos de teclado, botões de girar e restaurar vista e o carregamento sob demanda do motor WebGL.

</details>
