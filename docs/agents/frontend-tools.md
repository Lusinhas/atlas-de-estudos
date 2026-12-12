# Ferramentas e testes do frontend

Para trabalhar no build, siga a preparação dos recursos em `scripts/assets/` e a compilação em `scripts/bundle/`. Em `tests/`, cada grupo verifica o comportamento de uma parte do frontend. Os arquivos na raiz configuram o serviço e as ferramentas usadas nesses dois fluxos.

- [Arquivos na raiz](#raiz)
- [Preparação dos recursos e compilação](#scripts)
- [Testes do serviço](#tests)

## Raiz

- [biome.json](../../services/frontend/biome.json) — Configura a formatação, o lint e a organização de imports. Em `src/`, exige o alias `~/` para alcançar outro ramo da árvore. Em `src/ui/scene/gpu/`, desliga a regra de hooks do React, que confunde `gl.useProgram` do WebGL com um hook. Em `src/features/lesson/prose/scope.tsx`, permite `dangerouslySetInnerHTML`, que só repõe o HTML que o próprio servidor renderizou para a página.
- [bun.lock](../../services/frontend/bun.lock) — Fixa as versões e as resoluções das dependências que o Bun instala para o serviço.
- [package.json](../../services/frontend/package.json) — Declara as dependências de execução e desenvolvimento, a versão do Bun e os comandos de build, tipagem e testes do frontend.
- [styles.d.ts](../../services/frontend/styles.d.ts) — Declara os módulos `*.css` que o TypeScript encontra nos imports de folhas de estilo do serviço.
- [tsconfig.json](../../services/frontend/tsconfig.json) — Verifica React e TypeScript em modo estrito e sem emissão, incluindo scripts e testes, e resolve `~/` a partir de `src/`.
- [wrangler.jsonc](../../services/frontend/wrangler.jsonc) — Define o Worker do site, a pasta de arquivos estáticos, o vínculo com a API e os valores padrão de observabilidade.

## [scripts/](../../services/frontend/scripts/)

- [index.ts](../../services/frontend/scripts/index.ts) — Executa primeiro a preparação das fontes, da licença dos ícones, do KaTeX e do Swagger UI e em seguida a compilação dos programas do navegador e dos Workers.

### [scripts/assets/](../../services/frontend/scripts/assets/)

- [index.ts](../../services/frontend/scripts/assets/index.ts) — Copia em lotes as fontes e a licença dos ícones verificadas, usando o cache de fontes do CI quando `ATLAS_FONT_CACHE` está definido, e prepara o favicon, o KaTeX e o Swagger UI.

#### [scripts/assets/cache/](../../services/frontend/scripts/assets/cache/)

- [index.ts](../../services/frontend/scripts/assets/cache/index.ts) — Verifica cada cópia por SHA-256, substitui arquivos do cache de forma atômica e exige uma cópia válida no modo offline.
- [download.ts](../../services/frontend/scripts/assets/cache/download.ts) — Baixa os bytes de um recurso remoto com limite de tempo e até três tentativas antes de informar a falha.

#### [scripts/assets/catalog/](../../services/frontend/scripts/assets/catalog/)

- [index.ts](../../services/frontend/scripts/assets/catalog/index.ts) — Reúne as entradas de fontes e de ícones com o caminho, o endereço de download e o SHA-256 de cada arquivo.
- [fonts.ts](../../services/frontend/scripts/assets/catalog/fonts.ts) — Fixa as origens e os hashes dos arquivos variáveis de Plus Jakarta Sans, Instrument Sans e Schibsted Grotesk e das respectivas licenças OFL.
- [icons.ts](../../services/frontend/scripts/assets/catalog/icons.ts) — Fixa a versão do pacote de ícones do IBM Carbon de onde vieram os desenhos de `ui/glyphs` e baixa sua licença Apache 2.0 para `/icons/LICENSE.txt`.

#### [scripts/assets/output/](../../services/frontend/scripts/assets/output/)

- [index.ts](../../services/frontend/scripts/assets/output/index.ts) — Grava cada recurso verificado em `dist/` e expõe o favicon, os ícones da marca, o KaTeX e o Swagger UI.
- [brand.ts](../../services/frontend/scripts/assets/output/brand.ts) — Renderiza o símbolo padrão da marca em SVG para o favicon e o converte, com o sharp, nos PNG de 180, 192 e 512 px em `dist/brand/`, usados como ícone de toque e no manifesto enquanto não há ícone personalizado.
- [math.ts](../../services/frontend/scripts/assets/output/math.ts) — Copia o CSS e as fontes KaTeX e combina os avisos de nome reservado incorporados nos TTF com o texto completo da OFL.
- [swagger.ts](../../services/frontend/scripts/assets/output/swagger.ts) — Confere a versão e o hash do JavaScript, depois copia o Swagger UI, seus avisos oficiais e as licenças dos componentes para a documentação da API.

#### [scripts/assets/swagger/](../../services/frontend/scripts/assets/swagger/)

- [index.ts](../../services/frontend/scripts/assets/swagger/index.ts) — Confere a distribuição instalada e gera os avisos por componente e versão.
- [graph.ts](../../services/frontend/scripts/assets/swagger/graph.ts) — Relaciona os nomes do inventário às versões e dependências efetivamente usadas pelo bundle.
- [sources.ts](../../services/frontend/scripts/assets/swagger/sources.ts) — Resolve fontes e integridade dos pacotes no lockfile oficial e limita as leituras simultâneas.
- [archive.ts](../../services/frontend/scripts/assets/swagger/archive.ts) — Extrai os avisos e completa declarações abreviadas com as condições integrais da licença.

### [scripts/bundle/](../../services/frontend/scripts/bundle/)

- [index.ts](../../services/frontend/scripts/bundle/index.ts) — Expõe a compilação completa do site.
- [build.ts](../../services/frontend/scripts/bundle/build.ts) — Compila as folhas por seção, o cliente, o Service Worker e o Worker de renderização, injeta os nomes versionados e define o cache imutável de `/modules/` e `/styles/`.
- [compile.ts](../../services/frontend/scripts/bundle/compile.ts) — Chama `Bun.build` com formato ESM, minificação, nomes de módulos com hash e recursos externos, propaga os diagnósticos e gera uma folha com hash para cada folha de `section.ts`, compilada a partir da pasta que `sheetFolder` indica. Também aplica no build do cliente o plugin que redireciona a formatação de conteúdo para a implementação de carregamento adiado.
- [graph.ts](../../services/frontend/scripts/bundle/graph.ts) — Percorre o grafo produzido pelo Bun para descobrir módulos a pré-carregar por seção e os necessários ao leitor offline.
- [outputs.ts](../../services/frontend/scripts/bundle/outputs.ts) — Mantém o inventário dos módulos JavaScript gerados e remove arquivos antigos após a conclusão do build.

### [scripts/notices/](../../services/frontend/scripts/notices/)

- [index.ts](../../services/frontend/scripts/notices/index.ts) — Publica a licença do Atlas e agrupa os textos das dependências compartilhadas nos artefatos do navegador e do Worker.
- [cache.ts](../../services/frontend/scripts/notices/cache.ts) — Obtém avisos de origens públicas permitidas e confere a integridade dos bytes antes de gravar ou reutilizar o cache local.
- [sources.ts](../../services/frontend/scripts/notices/sources.ts) — Associa os avisos ausentes dos pacotes Remark às revisões e aos hashes dos textos originais.
- [packages.ts](../../services/frontend/scripts/notices/packages.ts) — Seleciona os pacotes que contribuíram bytes para os bundles do Bun, lê suas licenças e completa os avisos ausentes do remark.

## [tests/](../../services/frontend/tests/)

### [tests/access/](../../services/frontend/tests/access/)

- [api.test.ts](../../services/frontend/tests/access/api.test.ts) — Confere a leitura do corpo, do código e da mensagem do envelope de erro da API e o texto padrão quando a resposta não traz mensagem.
- [headers.test.ts](../../services/frontend/tests/access/headers.test.ts) — Confere quais cookies o proxy de `/api/*` repassa, com a sessão, o CSRF da equipe só no `/api/admin/*` e o marcador do D1 em todo caminho.
- [parallel.test.ts](../../services/frontend/tests/access/parallel.test.ts) — Confere que a página de quem entrou pede os dados enquanto a sessão ainda é conferida e que a de quem visita espera a sessão antes de ler dados.
- [session.test.ts](../../services/frontend/tests/access/session.test.ts) — Confere que, sem sessão, **Perfil** e as outras páginas de **Minha conta** mostram a tela de entrada no lugar, sem redirecionar.

### [tests/admin/](../../services/frontend/tests/admin/)

#### [tests/admin/brand/](../../services/frontend/tests/admin/brand/)

- [fixture.ts](../../services/frontend/tests/admin/brand/fixture.ts) — Reúne a identidade personalizada, o envio de ícone e a renderização do painel **Identidade do site** usados pelos cenários da identidade.
- [model.test.ts](../../services/frontend/tests/admin/brand/model.test.ts) — Confere que a identidade do site grava só os campos alterados, sem espaços nas pontas, recusa nomes vazios ou longos, reconhece o padrão e reduz o ícone a um quadrado sem ampliar imagens pequenas.
- [panel.test.ts](../../services/frontend/tests/admin/brand/panel.test.ts) — Confere que a identidade fica no grupo **Acesso** só para administradores, que o histórico nomeia a mudança e o campo, que o carregador respeita a recusa 403 e que o painel reúne nomes, ícone, prévia e ações, com **Restaurar padrão** indisponível na identidade padrão.

#### [tests/admin/navigation/](../../services/frontend/tests/admin/navigation/)

- [account.test.ts](../../services/frontend/tests/admin/navigation/account.test.ts) — Confere que a conta delegada da equipe leva o grupo **Conta** às páginas da conta, que o menu da conta só acrescenta a área editorial para a equipe e que o registro de menus repassa os dados da página.
- [editorial.test.ts](../../services/frontend/tests/admin/navigation/editorial.test.ts) — Confere os grupos do menu da área editorial com o cargo desconhecido, a busca sem o nome de quem entrou, a conta da sessão editorial própria ao pé do menu, sem a conta delegada, o menu do editor sem auditoria nem **Acesso** e a ausência do menu sem sessão editorial.
- [fixture.ts](../../services/frontend/tests/admin/navigation/fixture.ts) — Lê os rótulos, os destinos e a marcação de um menu de configurações para os cenários dos menus.
- [sections.test.ts](../../services/frontend/tests/admin/navigation/sections.test.ts) — Confere que a gravação das seções do site envia só as chaves alteradas e que a leitura descarta chaves desconhecidas e valores inválidos.

#### [tests/admin/transfer/](../../services/frontend/tests/admin/transfer/)

- [receipt.test.ts](../../services/frontend/tests/admin/transfer/receipt.test.ts) — Soma os volumes no recibo da importação, lista uma vez cada categoria, disciplina e etapa criada, nomeia as coleções em português, omite as contagens zeradas e leva às categorias, às disciplinas, às etapas e às aulas criadas.

### [tests/brand/](../../services/frontend/tests/brand/)

#### [tests/brand/cache/](../../services/frontend/tests/brand/cache/)

- [fixture.ts](../../services/frontend/tests/brand/cache/fixture.ts) — Simula o cache da borda, o backend da identidade e a identidade guardada usados pelos cenários do cache do SSR.
- [memory.test.ts](../../services/frontend/tests/brand/cache/memory.test.ts) — Confere que o SSR lê a identidade uma vez por janela de memória, divide a cópia pelo cache da borda, não fica preso à leitura de outro pedido e conserva a última identidade quando a API falha.
- [writes.test.ts](../../services/frontend/tests/brand/cache/writes.test.ts) — Confere que uma gravação aceita adota a identidade devolvida, que a resposta incompleta só descarta as cópias e que nem a cópia da borda nem uma leitura anterior guardam o nome antigo.

#### [tests/brand/render/](../../services/frontend/tests/brand/render/)

- [fixture.ts](../../services/frontend/tests/brand/render/fixture.ts) — Monta a identidade personalizada, a sessão de visitante e a página renderizada pelo Worker, com a busca de menções ao nome padrão.
- [manifest.test.ts](../../services/frontend/tests/brand/render/manifest.test.ts) — Confere o manifesto padrão e o personalizado, o cabeçalho e o cache da rota `/manifest.webmanifest`, sem cache para uma versão antiga, e a troca da identidade servida logo depois de um `PATCH /api/admin/site` encaminhado pelo Worker.
- [offline.test.ts](../../services/frontend/tests/brand/render/offline.test.ts) — Confere que o leitor sem rede guardado leva a marca e o ícone que o aparelho vai guardar e que a lista de aulas baixadas não aponta para si mesma.
- [pages.test.ts](../../services/frontend/tests/brand/render/pages.test.ts) — Renderiza sem JavaScript o Início, a entrada, a página ausente e a documentação da API com uma identidade personalizada e confere título, etiquetas e marca sem o nome padrão.

#### [tests/brand/site/](../../services/frontend/tests/brand/site/)

- [adoption.test.ts](../../services/frontend/tests/brand/site/adoption.test.ts) — Confere que as raízes separadas do navegador usam a identidade adotada pela página e que a identidade salva atualiza favicon, manifesto e nomes.
- [fixture.ts](../../services/frontend/tests/brand/site/fixture.ts) — Reúne a identidade personalizada e a renderização da marca usadas pelos cenários da identidade do site.
- [model.test.ts](../../services/frontend/tests/brand/site/model.test.ts) — Valida a identidade recebida da API, com os limites contados por caractere, a recusa de controles e de ícones fora da API do site.
- [page.test.ts](../../services/frontend/tests/brand/site/page.test.ts) — Confere os endereços do favicon, do ícone de toque e do manifesto, a marca com o nome curto e o nome completo anunciado e as etiquetas do cabeçalho do documento.

### [tests/catalog/](../../services/frontend/tests/catalog/)

- [address.test.ts](../../services/frontend/tests/catalog/address.test.ts) — Confere que o endereço dos resultados ignora os parâmetros da janela de acesso, o fragmento e a ordem da consulta, e muda com um filtro ou uma página.
- [islands.test.ts](../../services/frontend/tests/catalog/islands.test.ts) — Confere a marcação de uma ilha com o nome, as propriedades em JSON e o componente desenhado no servidor.
- [render.test.ts](../../services/frontend/tests/catalog/render.test.ts) — Verifica a entrega única dos resultados, o cache privado e os links de uma biblioteca com milhares de páginas.

### [tests/content/](../../services/frontend/tests/content/)

#### [tests/content/icons/](../../services/frontend/tests/content/icons/)

- [icons.test.ts](../../services/frontend/tests/content/icons/icons.test.ts) — Garante que cada nome do vocabulário de ícones tem um desenho vetorial válido, que o tamanho pedido é respeitado, que nomes desconhecidos usam o desenho padrão e que o ícone com rótulo é anunciado como imagem.
- [vocabulary.ts](../../services/frontend/tests/content/icons/vocabulary.ts) — Lista o vocabulário de ícones e o formato aceito para os desenhos vetoriais.

#### [tests/content/text/](../../services/frontend/tests/content/text/)

- [content.test.ts](../../services/frontend/tests/content/text/content.test.ts) — Verifica tabelas, fórmulas, valores monetários e escape de marcação, além da hierarquia dos títulos e dos parágrafos, listas e links do texto simples.
- [math.test.ts](../../services/frontend/tests/content/text/math.test.ts) — Confere que preços em reais não contam como fórmula, a busca de fórmulas nos dados aninhados, que o cabeçalho só pede a folha do KaTeX quando a página tem fórmulas, que um subtítulo mostra as fórmulas em linha e mantém o texto simples como texto, e que a leitura prende parênteses e pontuação à fórmula vizinha.
- [media.test.ts](../../services/frontend/tests/content/text/media.test.ts) — Verifica as dimensões das figuras renderizadas, a leitura de mídia do acervo e a preservação das imagens editoriais HTTPS.

### [tests/disciplines/](../../services/frontend/tests/disciplines/)

#### [tests/disciplines/emblem/](../../services/frontend/tests/disciplines/emblem/)

- [course.test.ts](../../services/frontend/tests/disciplines/emblem/course.test.ts) — Confere que a linha do curso usa o ícone da categoria quando a disciplina não tem um e que as páginas sem hidratação recebem uma ilha para cada objeto 3D.
- [fixture.ts](../../services/frontend/tests/disciplines/emblem/fixture.ts) — Reúne os ícones predefinidos, a imagem própria e a renderização usados pelos cenários do emblema.
- [icons.test.ts](../../services/frontend/tests/disciplines/emblem/icons.test.ts) — Confere a ordem entre o ícone da disciplina, o da categoria e o neutro, a recusa de formatos inesperados, o objeto 3D com nome em português e a imagem própria com a chave codificada.

#### [tests/disciplines/form/](../../services/frontend/tests/disciplines/form/)

- [collections.test.ts](../../services/frontend/tests/disciplines/form/collections.test.ts) — Confere que as coleções de estrutura vêm antes das aulas, que a categoria da disciplina é uma lista obrigatória e que a etapa escolhe a disciplina e que o vínculo da aula é uma caixa de combinação com nome e contexto, sem lista nativa nem identificador.
- [fields.test.ts](../../services/frontend/tests/disciplines/form/fields.test.ts) — Confere o identificador somente leitura depois da criação, o aviso sem categorias, o erro ao lado do campo, os tipos de descrição e posição e as mensagens da API por campo.
- [fixture.ts](../../services/frontend/tests/disciplines/form/fixture.ts) — Reúne as categorias cadastradas e a renderização de um campo do editor.
- [records.test.ts](../../services/frontend/tests/disciplines/form/records.test.ts) — Confere as contagens, a categoria e a disciplina nas listagens e as linhas que criam o filho com o vínculo preenchido.

#### [tests/disciplines/grid/](../../services/frontend/tests/disciplines/grid/)

- [layout.test.ts](../../services/frontend/tests/disciplines/grid/layout.test.ts) — Garante que cada linha da grade de campos de todos os recursos termina na mesma borda e que nenhum campo fica de fora, e que o vínculo mostra o nome e o contexto do registro sem o identificador, aceita o identificador colado e filtra as opções sem diferenciar acentos.

#### [tests/disciplines/picker/](../../services/frontend/tests/disciplines/picker/)

- [fixture.ts](../../services/frontend/tests/disciplines/picker/fixture.ts) — Reúne a imagem enviada, os registros com ícone predefinido e com imagem e a montagem do formulário.
- [panel.test.ts](../../services/frontend/tests/disciplines/picker/panel.test.ts) — Confere o resumo do ícone em português, o envio da imagem com descrição e formato aceito e as opções do seletor, com a prévia da imagem gravada.
- [state.test.ts](../../services/frontend/tests/disciplines/picker/state.test.ts) — Confere o estado inicial do seletor de ícone, os campos enviados ao manter ou trocar o ícone, a chave desconhecida e a prévia de uma imagem recém-enviada.

### [tests/editor/](../../services/frontend/tests/editor/)

#### [tests/editor/purge/](../../services/frontend/tests/editor/purge/)

- [copy.test.ts](../../services/frontend/tests/editor/purge/copy.test.ts) — Confere que cada coleção do editor explica a exclusão em massa, que a confirmação aceita o nome da coleção sem acento nem maiúsculas e recusa o singular e que o resumo conta os registros no singular e no plural, com separador de milhar.

#### [tests/editor/records/](../../services/frontend/tests/editor/records/)

- [quick.test.ts](../../services/frontend/tests/editor/records/quick.test.ts) — Confere as letras, a remoção ao apagar tudo, a validação e a resposta correta da pergunta rápida. Verifica as instruções do cabeçalho para incluir ou remover a pergunta, as alternativas salvas e a ação de adicionar outra.
- [revisions.test.ts](../../services/frontend/tests/editor/records/revisions.test.ts) — Confere que a revisão do texto mantém a ordem publicada e os vínculos das alternativas e que os tipos renderizados preservam o contrato dos valores.
- [texts.test.ts](../../services/frontend/tests/editor/records/texts.test.ts) — Confere que os textos de apoio voltam aos mesmos blocos sem mudança, que a edição grava título e parágrafos, que o editor mostra campos em vez de JSON e que a coluna **Tipo** dos arquivos usa nomes legíveis.
- [values.test.ts](../../services/frontend/tests/editor/records/values.test.ts) — Confere que blocos ricos e metadados de alternativas sobrevivem a edições alheias, que limpar a data envia `null` e que o gabarito importado continua selecionado.

#### [tests/editor/request/](../../services/frontend/tests/editor/request/)

- [fixture.ts](../../services/frontend/tests/editor/request/fixture.ts) — Simula a API da equipe com a sessão, os registros e as permissões usados pelos cenários das páginas editoriais.
- [pages.test.ts](../../services/frontend/tests/editor/request/pages.test.ts) — Confere o HTML editorial com a coleção, os campos e a busca de arquivos, o caminho de edição que abre a questão e a recusa de rotas inválidas e sessões sem permissão.
- [writes.test.ts](../../services/frontend/tests/editor/request/writes.test.ts) — Confere que a escrita editorial usa a sessão local, recusa redirecionamentos e preserva o status e o aviso em português nas falhas sem JSON.

#### [tests/editor/transfer/](../../services/frontend/tests/editor/transfer/)

- [archive.test.ts](../../services/frontend/tests/editor/transfer/archive.test.ts) — Verifica a importação de acervos legados com os nomes publicados e a rejeição de seções incompatíveis e de nomes que escapam do pacote antes de iniciar o envio.
- [import.test.ts](../../services/frontend/tests/editor/transfer/import.test.ts) — Interrompe a importação de um ZIP numerado e confere que a recusa nomeia o volume e que a retomada reenvia apenas o volume pendente e os seguintes.

### [tests/figures/](../../services/frontend/tests/figures/)

- [canvas.test.ts](../../services/frontend/tests/figures/canvas.test.ts) — Confere a normalização de desenhos técnicos, a geometria de arcos, ângulos, ondas, réguas e curvas Bézier e a renderização em SSR de réguas com etapas, geometria plana, cenas de física e estado vazio.
- [circuit.test.ts](../../services/frontend/tests/figures/circuit.test.ts) — Confere a inferência de malha, a geometria de ramos horizontais, verticais e diagonais e a renderização em SSR de circuitos mistos com chave, ponte de Wheatstone, circuito RLC e estado vazio.
- [graph.test.ts](../../services/frontend/tests/figures/graph.test.ts) — Confere o cálculo de graus, a coleta de clados monofiléticos, as convenções genéticas em algarismos romanos e a renderização em SSR de grafos de rede, cladogramas, heredogramas e estado vazio.
- [molecule.test.ts](../../services/frontend/tests/figures/molecule.test.ts) — Confere a leitura de estruturas e reações, o recorte de ligações, o posicionamento de pares livres, a normalização de escala e a renderização em SSR de água, anel aromático com estereoquímica, equação de esterificação, ressonância e estado vazio.

### [tests/filters/](../../services/frontend/tests/filters/)

- [fixture.ts](../../services/frontend/tests/filters/fixture.ts) — Reúne as disciplinas, as facetas e a renderização da barra de filtros.
- [layout.test.ts](../../services/frontend/tests/filters/layout.test.ts) — Confere as contagens com separador de milhar, a ordenação no fim da barra, a barra sem campo de busca e as etiquetas com dois-pontos.
- [links.test.ts](../../services/frontend/tests/filters/links.test.ts) — Confere os endereços das opções com a consulta inteira, a alternância dos filtros múltiplos, os filtros aplicados com o link de remoção e a limpeza que preserva os outros parâmetros e os pedidos em `keep`.
- [menus.test.ts](../../services/frontend/tests/filters/menus.test.ts) — Confere os menus de links da barra de filtros, o valor escolhido com remoção, a busca nas listas longas, o total anunciado, os parâmetros preservados no envio sem script e **Limpar filtros** marcado como repetido com um só filtro da barra.

### [tests/header/](../../services/frontend/tests/header/)

- [masthead.test.ts](../../services/frontend/tests/header/masthead.test.ts) — Confere que a linha de metadados do cabeçalho de página destaca o valor depois de “rótulo: ” e o número que abre o dado, sem partir um horário nos dois-pontos.
- [team.test.ts](../../services/frontend/tests/header/team.test.ts) — Confere que o visitante sem o cookie editorial não paga a consulta da equipe, que a sessão editorial fora da área editorial mostra a linha da conta com **Conta editorial**, **Área editorial** e **Sair da área editorial** numa resposta `private, no-store` com `Vary: Cookie`, e que a conta de estudante e o leitor sem rede dispensam a consulta.
- [title.test.ts](../../services/frontend/tests/header/title.test.ts) — Confere o título da aba com o nome do repertório e o título da atividade, a preferência do título sobre o nome, a volta à seção sem dado e o título de **Sincronização**.
- [travel.test.ts](../../services/frontend/tests/header/travel.test.ts) — Confere quando uma navegação troca de seção, o que leva o foco ao conteúdo na chegada, e que subpáginas, a área editorial e endereços desconhecidos não contam.

### [tests/identity/](../../services/frontend/tests/identity/)

#### [tests/identity/forms/](../../services/frontend/tests/identity/forms/)

- [dialog.test.ts](../../services/frontend/tests/identity/forms/dialog.test.ts) — Confere o passo da janela de acesso lido de `?acesso=` e dos endereços antigos, o `next` aceito só como caminho da mesma origem, o endereço que guarda o passo e o destino e volta ao original ao fechar e a chegada depois da entrada, no destino, no painel ou na mesma página. Confere também o endereço antigo de cada passo e que uma falha ao carregar a janela não fica guardada.
- [password.test.ts](../../services/frontend/tests/identity/forms/password.test.ts) — Confere o tamanho de senha em caracteres Unicode e bytes e as orientações do campo de nova senha.
- [recovery.test.ts](../../services/frontend/tests/identity/forms/recovery.test.ts) — Confere que a consulta usa o token apenas no corpo do POST e rejeita métodos desconhecidos ou passkeys sem desafio.

#### [tests/identity/gate/](../../services/frontend/tests/identity/gate/)

- [access.test.ts](../../services/frontend/tests/identity/gate/access.test.ts) — Confere que só o Início anônimo renderiza HTML no modo obrigatório e que o retorno ao caderno da prova não guarda buscas, tokens nem endereços externos.
- [fixture.ts](../../services/frontend/tests/identity/gate/fixture.ts) — Simula a sessão de visitante, a identidade e o backend usados pelos cenários do acesso obrigatório.
- [session.test.ts](../../services/frontend/tests/identity/gate/session.test.ts) — Confere que a sessão de estudante só chega ao catálogo e à API de conta, que a capa pública resiste à falha da sessão e que o cadastro não concede reenvio sem inscrição na aba.

### [tests/navigation/](../../services/frontend/tests/navigation/)

- [next.test.ts](../../services/frontend/tests/navigation/next.test.ts) — Confere que o navegador e o servidor aceitam os mesmos destinos em `next`, inclusive `/conta/*`, recusam a API e outras origens, retiram parâmetros privados e só deixam a equipe voltar a `/admin`.
- [signout.test.ts](../../services/frontend/tests/navigation/signout.test.ts) — Confere que **Sair** confirmado grava a revisão da sessão para as outras abas antes de levar ao destino e que, sem resposta do servidor, segue o link.

### [tests/notebook/](../../services/frontend/tests/notebook/)

#### [tests/notebook/collection/](../../services/frontend/tests/notebook/collection/)

- [fixture.ts](../../services/frontend/tests/notebook/collection/fixture.ts) — Monta registros, aulas e atividades do caderno para os cenários da coleção.
- [list.test.ts](../../services/frontend/tests/notebook/collection/list.test.ts) — Confere que a lista junta à aula as atividades do treino e deixa de fora os apagados e os ajustes, começando pelo mais recente.
- [pull.test.ts](../../services/frontend/tests/notebook/collection/pull.test.ts) — Confere que, com conta, a leitura dos registros espera a primeira troca, ou a falha dela, lê de novo a cada mudança do caderno e para depois de encerrada, e que sem conta a leitura acontece logo.
- [titles.test.ts](../../services/frontend/tests/notebook/collection/titles.test.ts) — Confere os títulos e os resultados dos registros do caderno, inclusive as aulas e as atividades concluídas no treino.

#### [tests/notebook/offline/](../../services/frontend/tests/notebook/offline/)

- [catalog.test.ts](../../services/frontend/tests/notebook/offline/catalog.test.ts) — Confirma que a biblioteca continua a mostrar os materiais do aparelho quando o catálogo remoto falha.
- [legacy.test.ts](../../services/frontend/tests/notebook/offline/legacy.test.ts) — Verifica a migração de pacotes legados completos e a remoção da mídia armazenada nas duas bases locais.

### [tests/practice/](../../services/frontend/tests/practice/)

#### [tests/practice/bank/](../../services/frontend/tests/practice/bank/)

- [booklet.test.ts](../../services/frontend/tests/practice/bank/booklet.test.ts) — Renderiza uma questão do caderno e uma da lista do banco e verifica a variante preservada, os links de questão anterior e seguinte, a volta à lista com a âncora da linha e a posição.
- [records.test.ts](../../services/frontend/tests/practice/bank/records.test.ts) — Confere o trecho do enunciado que a resposta guarda no caderno, tirado da prévia ou dos blocos de texto, em texto simples e com cerca de 120 caracteres.

#### [tests/practice/filters/](../../services/frontend/tests/practice/filters/)

- [archive.test.ts](../../services/frontend/tests/practice/filters/archive.test.ts) — Confere a barra das provas com as facetas da API, **Ordenar** no fim e a limpeza conservando a ordem, pelo × com um só filtro e por **Limpar filtros** com dois.
- [bank.test.ts](../../services/frontend/tests/practice/filters/bank.test.ts) — Confere a barra do banco de questões, com bancas combinadas, **Mais filtros** e a ordem padrão ignorada na seleção.
- [fixture.ts](../../services/frontend/tests/practice/filters/fixture.ts) — Reúne as facetas do banco, das provas e das propostas usadas pelos cenários das barras de filtros da prática.
- [writing.test.ts](../../services/frontend/tests/practice/filters/writing.test.ts) — Confere que propostas e modelos usam as facetas da coleção inteira e que os repertórios oferecem só a busca.

#### [tests/practice/reading/](../../services/frontend/tests/practice/reading/)

- [citation.test.ts](../../services/frontend/tests/practice/reading/citation.test.ts) — Confere que a legenda de fonte das figuras traz a citação em texto seguida do link curto **Ver fonte**, com a citação no nome acessível, e que sem endereço web fica só o texto.

#### [tests/practice/routing/](../../services/frontend/tests/practice/routing/)

- [booklets.test.ts](../../services/frontend/tests/practice/routing/booklets.test.ts) — Confere a tradução das seleções, a variante e a página pedidas e o contexto do caderno da prova na questão aberta.
- [fixture.ts](../../services/frontend/tests/practice/routing/fixture.ts) — Reúne a origem e a posição na lista filtrada usadas pelos cenários da navegação da prática.
- [listings.test.ts](../../services/frontend/tests/practice/routing/listings.test.ts) — Confere a leitura única de cada listagem, os títulos das páginas de questão, modelo e repertório e a proposta cujo endereço repete uma chave de objeto.
- [neighbors.test.ts](../../services/frontend/tests/practice/routing/neighbors.test.ts) — Confere a consulta única às questões vizinhas, o link da lista quando a questão saiu dos resultados, os links sem `lista` vazio, a questão sem contexto que percorre o banco inteiro com **Voltar ao banco** e o primeiro caderno de uma banca e ano.

#### [tests/practice/simulation/](../../services/frontend/tests/practice/simulation/)

- [simulation.test.ts](../../services/frontend/tests/practice/simulation/simulation.test.ts) — Verifica a soma do tempo de visitas a uma questão, o encerramento por prazo, a mensagem do intervalo real para quantidades fora do limite e a recuperação da sessão por caderno na mesma aba.

#### [tests/practice/tasks/](../../services/frontend/tests/practice/tasks/)

- [delivery.test.ts](../../services/frontend/tests/practice/tasks/delivery.test.ts) — Verifica a frase de confirmação da entrega com as questões em branco e o número de questões disponíveis por banca e disciplina.
- [fixture.ts](../../services/frontend/tests/practice/tasks/fixture.ts) — Define a questão base usada pelos cenários de correção.
- [grading.test.ts](../../services/frontend/tests/practice/tasks/grading.test.ts) — Confere a correção das letras, da soma, da autoavaliação discursiva e das respostas compostas.
- [keys.test.ts](../../services/frontend/tests/practice/tasks/keys.test.ts) — Confere o registro das questões anuladas e em disputa sem correção e o gabarito das somas com cada afirmação aceita.

### [tests/question/](../../services/frontend/tests/question/)

- [attempt.test.ts](../../services/frontend/tests/question/attempt.test.ts) — Confere que a resposta e o motivo do erro de uma questão são lidos pela chave, sem percorrer todas as respostas do caderno.
- [group.test.ts](../../services/frontend/tests/question/group.test.ts) — Confere a folha da questão com cabeçalho, bolhas e nome acessível, as marcas, a legenda **Escolha uma alternativa**, o gabarito mostrado uma só vez e o retorno depois da correção e que uma tentativa sem sucesso não revela o gabarito.
- [note.test.ts](../../services/frontend/tests/question/note.test.ts) — Confere que salvar a anotação da questão sobre um texto mudado em outro aparelho guarda uma cópia e que salvar sobre o texto aberto não cria cópia.
- [option.test.ts](../../services/frontend/tests/question/option.test.ts) — Confere a regra única de correção das alternativas e a mesma marcação para botão de opção, somatória e gabarito, dentro de um grupo com legenda visível.

### [tests/scene/](../../services/frontend/tests/scene/)

#### [tests/scene/frames/](../../services/frontend/tests/scene/frames/)

- [camera.test.ts](../../services/frontend/tests/scene/frames/camera.test.ts) — Projeta os 26 ícones parados e os 26 traços de ícone e confere a margem de cada um, o preenchimento e a centralização, a pilha da abertura sem cortes em toda a volta e a faixa com as órbitas dentro do quadro.
- [motion.test.ts](../../services/frontend/tests/scene/frames/motion.test.ts) — Confere as predefinições de órbita, chão, balanço e enquadramento, os giros de 20 e de 10 graus por segundo, o limite de 30 quadros por segundo, o avanço do tempo sem saltos e o quadro parado da pausa global e do movimento reduzido.
- [screen.ts](../../services/frontend/tests/scene/frames/screen.ts) — Projeta a malha e os traços de um modelo na tela e mede as bordas, a margem, o preenchimento e a centralização de cada enquadramento.
- [settings.test.ts](../../services/frontend/tests/scene/frames/settings.test.ts) — Verifica os padrões de cada predefinição, os atributos do HTML que registram as escolhas, a resolução pela caixa, pela densidade e pelo limite de pixels, a sombra hachurada encostada no ponto mais baixo e o traço mais grosso, sem detalhes e com menos hachura dos ícones pequenos.

#### [tests/scene/glyphs/](../../services/frontend/tests/scene/glyphs/)

- [cache.test.ts](../../services/frontend/tests/scene/glyphs/cache.test.ts) — Confere que a chave do ícone guardado muda com o modelo, o tamanho, as cores e a variante e que a cena visível ao montar não espera o tempo ocioso.
- [glyph.test.ts](../../services/frontend/tests/scene/glyphs/glyph.test.ts) — Confere que o traço de ícone fica parado, sem sombra e marcado no HTML, que a espessura acompanha os ícones da interface de 20 a 32 px sem hachura, que o ladrilho compacto põe o traço de 24 px numa caixa de 40 px, inclusive com imagem própria, e que as listagens sem hidratação mantêm a variante.

#### [tests/scene/shapes/](../../services/frontend/tests/scene/shapes/)

##### [tests/scene/shapes/basics/](../../services/frontend/tests/scene/shapes/basics/)

- [geometry.test.ts](../../services/frontend/tests/scene/shapes/basics/geometry.test.ts) — Verifica a inscrição da malha e dos traços na esfera unitária, as normais de contorno ponderadas pelo ângulo de cada vértice, o peso guardado pelas linhas de detalhe e o posicionamento em referencial girado e inclinado.
- [palette.test.ts](../../services/frontend/tests/scene/shapes/basics/palette.test.ts) — Lê cores em hexadecimal, `rgb()` e `color(srgb)`, usa um cinza neutro para valores desconhecidos e monta papel, aguada, tinta, destaque e tom claro a partir dos tokens.

##### [tests/scene/shapes/models/](../../services/frontend/tests/scene/shapes/models/)

- [catalog.test.ts](../../services/frontend/tests/scene/shapes/models/catalog.test.ts) — Confere as chaves publicadas, os nomes em português, a esfera unitária e a recusa de nomes fora da lista com reaproveitamento das malhas.
- [fixture.ts](../../services/frontend/tests/scene/shapes/models/fixture.ts) — Constrói as malhas publicadas e lê os vértices usados pelos cenários dos modelos 3D.
- [meshes.test.ts](../../services/frontend/tests/scene/shapes/models/meshes.test.ts) — Confere normais e contornos unitários, o orçamento de triângulos com traços de tinta e os materiais de cada objeto.

##### [tests/scene/shapes/solids/](../../services/frontend/tests/scene/shapes/solids/)

- [boxes.test.ts](../../services/frontend/tests/scene/shapes/solids/boxes.test.ts) — Confere a caixa com faces para fora e arestas de tinta e o bloco de folhas com as linhas das bordas.
- [fixture.ts](../../services/frontend/tests/scene/shapes/solids/fixture.ts) — Reúne o perfil de teste e a leitura dos cantos e da orientação das faces.
- [lathe.test.ts](../../services/frontend/tests/scene/shapes/solids/lathe.test.ts) — Confere o torno, o tubo, a esfera lisa e os vértices do icosaedro.

### [tests/search/](../../services/frontend/tests/search/)

- [areas.test.ts](../../services/frontend/tests/search/areas.test.ts) — Confere as reticências publicadas com a matemática preservada e os nomes das áreas lidos da resposta da busca.
- [results.test.ts](../../services/frontend/tests/search/results.test.ts) — Confere os destinos por tipo nos resultados de mesmo título, os créditos e a matemática nos cartões e o enunciado depois de uma citação.

### [tests/settings/](../../services/frontend/tests/settings/)

- [nav.test.ts](../../services/frontend/tests/settings/nav.test.ts) — Confere a escolha do item aberto, o filtro sem acentos e por palavras-chave e o desenho do menu de configurações, sem linha de contexto, com a busca escondida até a hidratação.
- [page.test.ts](../../services/frontend/tests/settings/page.test.ts) — Confere que o rodapé de ações fecha a caixa de configurações, com a nota e os botões, e que a caixa e o rodapé dispensam as partes vazias.
- [shell.test.ts](../../services/frontend/tests/settings/shell.test.ts) — Renderiza o menu lateral e verifica a conta fixa no pé com o menu, que o caderno não se repete no menu, a área editorial da equipe, a saída para a tela certa, a entrada de quem visita, a conta da sessão editorial sem **Entrar**, **Criar conta**, **Acesso da equipe** ou **Minha conta**, e a troca das seções pelo menu de configurações.

### [tests/study/](../../services/frontend/tests/study/)

#### [tests/study/catalog/](../../services/frontend/tests/study/catalog/)

##### [tests/study/catalog/library/](../../services/frontend/tests/study/catalog/library/)

- [fixture.ts](../../services/frontend/tests/study/catalog/library/fixture.ts) — Monta categorias, cursos e coleção da biblioteca com a renderização e a leitura do cabeçalho.
- [request.test.ts](../../services/frontend/tests/study/catalog/library/request.test.ts) — Confere os parâmetros enviados à API, os caminhos antigos e atuais de estratégia, o estado vazio **Nenhuma aula encontrada** e o tratamento de falhas e segmentos excedentes.
- [search.test.ts](../../services/frontend/tests/study/catalog/library/search.test.ts) — Confere a área como primeiro filtro, a busca em linhas com o curso em etiqueta e a chave herdada de área.
- [shelves.test.ts](../../services/frontend/tests/study/catalog/library/shelves.test.ts) — Confere a abertura da biblioteca, as prateleiras por área com progresso em ilha, **Ver todos** e o tamanho informado pelas prateleiras.

##### [tests/study/catalog/time/](../../services/frontend/tests/study/catalog/time/)

- [fixture.ts](../../services/frontend/tests/study/catalog/time/fixture.ts) — Monta cursos, aulas e a biblioteca com o tempo de leitura e lê o cabeçalho e o cartão de um curso.
- [time.test.ts](../../services/frontend/tests/study/catalog/time/time.test.ts) — Confere o tempo de leitura em minutos e horas, no cartão do curso e no cabeçalho com o total da API.

#### [tests/study/flow/](../../services/frontend/tests/study/flow/)

##### [tests/study/flow/check/](../../services/frontend/tests/study/flow/check/)

- [check.test.ts](../../services/frontend/tests/study/flow/check/check.test.ts) — Confere a leitura da pergunta rápida com alternativas em letra ou texto, a recusa das perguntas incompletas, a correção no aparelho com a explicação e o cartão com o título legível e a nota discreta.

##### [tests/study/flow/finish/](../../services/frontend/tests/study/flow/finish/)

- [fixture.ts](../../services/frontend/tests/study/flow/finish/fixture.ts) — Reúne a aula, a próxima aula, o progresso e as etapas usados pelos cenários do fim da leitura.
- [footer.test.ts](../../services/frontend/tests/study/flow/finish/footer.test.ts) — Confere o rodapé que leva à próxima etapa ou aula, ao treino ou ao curso, o atalho da verificação e o nome da conclusão enquanto a verificação espera.
- [summary.test.ts](../../services/frontend/tests/study/flow/finish/summary.test.ts) — Confere o bloco **Ao terminar a leitura**, a frase do que a conta registrou, a verificação pendente como atalho e o convite ao visitante.

##### [tests/study/flow/steps/](../../services/frontend/tests/study/flow/steps/)

- [fixture.ts](../../services/frontend/tests/study/flow/steps/fixture.ts) — Reúne as etapas, as seções e a renderização da trilha da aula.
- [summary.test.ts](../../services/frontend/tests/study/flow/steps/summary.test.ts) — Confere a contagem de etapas concluídas na trilha, a porcentagem, as questões já respondidas e os exercícios como prática sem verificação.
- [trail.test.ts](../../services/frontend/tests/study/flow/steps/trail.test.ts) — Confere cada etapa da trilha com número, nome, estado e progresso, a **Aula rápida** bloqueada e as seções da teoria.

#### [tests/study/course/](../../services/frontend/tests/study/course/)

- [detail.test.ts](../../services/frontend/tests/study/course/detail.test.ts) — Confere que cada aula da grade recebe de volta o resumo do curso da página, conserva o curso próprio quando é de outro curso e recebe a unidade listada uma vez.

#### [tests/study/prose/](../../services/frontend/tests/study/prose/)

- [render.test.ts](../../services/frontend/tests/study/prose/render.test.ts) — Confere que o navegador reproduz o HTML da teoria a partir do HTML capturado e do estado sem o texto estático, que perguntas, notas, aberturas, fontes e títulos mantêm o texto e que o sumário e os minutos das seções não mudam.
- [rules.test.ts](../../services/frontend/tests/study/prose/rules.test.ts) — Confere que os trechos repetidos no assunto em detalhes, a ideia do guia de fórmulas e os blocos visuais interativos (`chart`, `model`, `mindmap`, `diagram`, `canvas`, `circuit`, `molecule` e `graph`, mesmo sem `text`) continuam no estado preservando o HTML na hidratação, e que uma página sem teoria envia o estado inteiro.
- [support.ts](../../services/frontend/tests/study/prose/support.ts) — Monta a leitura de teste, renderiza a teoria como o servidor, captura o HTML dos grupos estáticos e renderiza a mesma teoria como o navegador.

#### [tests/study/reader/](../../services/frontend/tests/study/reader/)

##### [tests/study/reader/content/](../../services/frontend/tests/study/reader/content/)

- [concept.test.ts](../../services/frontend/tests/study/reader/content/concept.test.ts) — Confere os tópicos do roteiro com o conceito duplicado uma vez e a questão de aplicação no fim dos exercícios e no sumário.
- [guided.test.ts](../../services/frontend/tests/study/reader/content/guided.test.ts) — Confere o estudo guiado com definição, exemplos e perguntas e a aplicação da fórmula na atividade de origem.
- [pages.test.ts](../../services/frontend/tests/study/reader/content/pages.test.ts) — Confere o guia de fórmulas mostrado uma vez, a ordem das leituras depois do método e o título do exemplo na tabela de medidas.
- [partition.test.ts](../../services/frontend/tests/study/reader/content/partition.test.ts) — Confere a separação entre leitura, exercícios e exemplos, as atividades editoriais, as alternativas da verificação e a publicação sem suplemento.

##### [tests/study/reader/guides/](../../services/frontend/tests/study/reader/guides/)

- [citation.test.ts](../../services/frontend/tests/study/reader/guides/citation.test.ts) — Confere a linha de origem do exemplo com **Ver questão original** na mesma aba, **Ver prova original** em nova aba com aviso no nome, sem link quando não há fonte e ausente sem banca, e o **Ponto de partida** numa caixa antes da resolução.
- [contents.test.ts](../../services/frontend/tests/study/reader/guides/contents.test.ts) — Confere os destinos, a profundidade e a ordem das partes de cada etapa e a divisão do tempo de leitura entre as seções.

##### [tests/study/reader/sequence/](../../services/frontend/tests/study/reader/sequence/)

- [fixture.ts](../../services/frontend/tests/study/reader/sequence/fixture.ts) — Monta a aula e a renderização da sequência da unidade.
- [rows.test.ts](../../services/frontend/tests/study/reader/sequence/rows.test.ts) — Confere a introdução, a aula atual, o progresso e os destinos da unidade e as linhas com ícone, texto e seta.
- [units.test.ts](../../services/frontend/tests/study/reader/sequence/units.test.ts) — Confere o destino da estratégia isolada, o retorno ao curso das unidades antigas e as rotas das aulas sem links para referências sem destino.

#### [tests/study/training/](../../services/frontend/tests/study/training/)

- [state.test.ts](../../services/frontend/tests/study/training/state.test.ts) — Confere o limite de chances, o efeito de uma conclusão inédita e a preservação dos números e destinos das atividades agrupadas na etapa.

### [tests/support/](../../services/frontend/tests/support/)

- [browser.ts](../../services/frontend/tests/support/browser.ts) — Instala a janela, o documento e um IndexedDB novo para a conta do teste e devolve os globais originais ao terminar.
- [pages.ts](../../services/frontend/tests/support/pages.ts) — Monta as páginas de registros do caderno e as recusas da API usadas pelo servidor simulado.
- [requests.ts](../../services/frontend/tests/support/requests.ts) — Fornece requisições com marcadores aleatórios e serviços simulados com falha para os testes de privacidade e de monitoramento do Worker.
- [server.ts](../../services/frontend/tests/support/server.ts) — Simula a API do caderno, com leitura retida, cursor vencido, recusa de registros acima de 64 KiB e o registro do que cada aparelho enviou.

### [tests/sync/](../../services/frontend/tests/sync/)

#### [tests/sync/exchange/](../../services/frontend/tests/sync/exchange/)

- [expired.test.ts](../../services/frontend/tests/sync/exchange/expired.test.ts) — Confere que um cursor vencido descarta as cópias limpas, lê a conta desde o início, envia só os registros pendentes e guarda a mensagem do servidor.
- [large.test.ts](../../services/frontend/tests/sync/exchange/large.test.ts) — Confere que um registro acima de 64 KiB fica pendente e fora do envio enquanto o resto da fila sincroniza e que o aparelho recusa gravar um registro novo acima do limite.

#### [tests/sync/local/](../../services/frontend/tests/sync/local/)

- [answers.test.ts](../../services/frontend/tests/sync/local/answers.test.ts) — Confere que as respostas guardadas levam ao caderno de erros o trecho do enunciado, a prova e o número da questão, e que registros antigos ou malformados ficam sem esses dados.
- [erase.test.ts](../../services/frontend/tests/sync/local/erase.test.ts) — Confere que apagar o caderno pede a exclusão à API antes de limpar a cópia do aparelho, grava o ponto de sincronização com a marca da conta, conserva o caderno quando o servidor recusa e não deixa uma troca em andamento devolver os registros apagados. Ao terminar, desfaz a conexão aberta com o banco próprio do teste antes de devolver o IndexedDB global.
- [progress.test.ts](../../services/frontend/tests/sync/local/progress.test.ts) — Confere que a conclusão de uma atividade do treino guarda o tipo recebido em `activity` e que o caderno a nomeia **Questão respondida**.

#### [tests/sync/merge/](../../services/frontend/tests/sync/merge/)

- [conflicts.test.ts](../../services/frontend/tests/sync/merge/conflicts.test.ts) — Confere que um conflito traz a versão do servidor e conserva a local e que, sem confirmação, a gravação continua pendente.
- [edits.test.ts](../../services/frontend/tests/sync/merge/edits.test.ts) — Confere a cópia da versão local diante de uma edição remota, a mesma versão em outra ordem e a confirmação que reabre o que mudou depois.
- [fixture.ts](../../services/frontend/tests/sync/merge/fixture.ts) — Abre o banco simulado do caderno e lê as linhas guardadas.

#### [tests/sync/owners/](../../services/frontend/tests/sync/owners/)

- [accounts.test.ts](../../services/frontend/tests/sync/owners/accounts.test.ts) — Confere que cada conta abre o próprio caderno, que sem conta nada é gravado e que a página com outra conta não lê nem grava.
- [fixture.ts](../../services/frontend/tests/sync/owners/fixture.ts) — Prepara a janela e o documento simulados e troca a conta da página.
- [indexes.test.ts](../../services/frontend/tests/sync/owners/indexes.test.ts) — Confere a consulta do progresso e das respostas pelo índice, com os motivos conservados.

#### [tests/sync/remote/](../../services/frontend/tests/sync/remote/)

##### [tests/sync/remote/client/](../../services/frontend/tests/sync/remote/client/)

- [fixture.ts](../../services/frontend/tests/sync/remote/client/fixture.ts) — Captura as chamadas de `fetch` e restaura a função original depois de cada cenário.
- [refusals.test.ts](../../services/frontend/tests/sync/remote/client/refusals.test.ts) — Confere o código da recusa sem sessão e a exclusão com o cliente e a conta esperada.
- [requests.test.ts](../../services/frontend/tests/sync/remote/client/requests.test.ts) — Confere o envio de registros com versão base, aparelho e remoção e a leitura das páginas pelo cursor.

##### [tests/sync/remote/socket/](../../services/frontend/tests/sync/remote/socket/)

- [connection.test.ts](../../services/frontend/tests/sync/remote/socket/connection.test.ts) — Confere o endereço da conexão em tempo real e a volta da conexão recusada só depois de a sessão confirmar a mesma conta.
- [fixture.ts](../../services/frontend/tests/sync/remote/socket/fixture.ts) — Simula o WebSocket, os relógios e a recusa da conexão em tempo real.
- [stop.test.ts](../../services/frontend/tests/sync/remote/socket/stop.test.ts) — Confere que parar de novo não repete o aviso quando o próprio aviso pede a parada.

#### [tests/sync/status/](../../services/frontend/tests/sync/status/)

- [status.test.ts](../../services/frontend/tests/sync/status/status.test.ts) — Confere o texto e a atenção de cada estado, a nota do menu da conta com o mesmo texto, visível só nos estados que pedem atenção, e a troca demorada, que só vira Sincronizando… depois de 800 ms.

#### [tests/sync/worker/](../../services/frontend/tests/sync/worker/)

##### [tests/sync/worker/owner/](../../services/frontend/tests/sync/worker/owner/)

- [fixture.ts](../../services/frontend/tests/sync/worker/owner/fixture.ts) — Simula o armazenamento, o Service Worker, os caches e as bibliotecas do aparelho usados pelos cenários do dono das leituras.
- [keep.test.ts](../../services/frontend/tests/sync/worker/owner/keep.test.ts) — Confere que entrar depois de visitar conserva o leitor público, que a instalação protegida sempre o retira e que o leitor resolve a própria sessão.
- [leave.test.ts](../../services/frontend/tests/sync/worker/owner/leave.test.ts) — Confere que a saída ou a troca de conta retira o leitor, os caches, as bibliotecas e as marcas de download e que a limpeza interrompida por uma navegação fica marcada e é refeita na página seguinte.

##### [tests/sync/worker/policy/](../../services/frontend/tests/sync/worker/policy/)

- [assets.test.ts](../../services/frontend/tests/sync/worker/policy/assets.test.ts) — Confere o endereço do leitor por aula e os recursos públicos, as folhas e a entrada com hash e o ícone personalizado guardados pelo leitor.
- [media.test.ts](../../services/frontend/tests/sync/worker/policy/media.test.ts) — Confere as figuras das alternativas sem repetição, a mídia legada no endereço público e o leitor pedido sem cookies nem dados de conta.

##### [tests/sync/worker/reader/](../../services/frontend/tests/sync/worker/reader/)

- [prepare.test.ts](../../services/frontend/tests/sync/worker/reader/prepare.test.ts) — Confere que uma falha passageira do servidor tira do cache só a aula pedida e que um leitor com dados de conta apaga todo o cache do leitor.
- [request.test.ts](../../services/frontend/tests/sync/worker/reader/request.test.ts) — Confere que o pedido ao service worker termina com a resposta, falha quando o worker é substituído e desiste depois da espera.

### [tests/visuals/](../../services/frontend/tests/visuals/)

- [chart.test.ts](../../services/frontend/tests/visuals/chart.test.ts) — Confere a compilação segura de fórmulas, a quebra de assíntotas verticais e a renderização em SSR de gráficos de função, barras, séries discretas, marcadores abertos (`hollow`), séries de dispersão (`scatter`), regiões sombreadas (`shaded`) e estado vazio.
- [diagram.test.ts](../../services/frontend/tests/visuals/diagram.test.ts) — Confere a soma vetorial resultante e a renderização em SSR de fluxos lineares, grafos dirigidos, ciclos, grades de Punnett, quadros comparativos (`compare`), vetores, escalas, quadros de sinais (`intervals`) e estados vazios.
- [mindmap.test.ts](../../services/frontend/tests/visuals/mindmap.test.ts) — Confere a atribuição determinística de identificadores, a proteção contra ciclos, a quebra de linhas dos nós, os leiautes direcional e bilateral sem sobreposição e a renderização em SSR.
- [space.test.ts](../../services/frontend/tests/visuals/space.test.ts) — Confere a normalização unitária de sólidos e moléculas, a projeção de rótulos, os eixos coordenados, as predefinições e a renderização em SSR do palco 3D com alternativa em SVG.

### [tests/worker/](../../services/frontend/tests/worker/)

#### [tests/worker/delivery/](../../services/frontend/tests/worker/delivery/)

- [notices.test.ts](../../services/frontend/tests/worker/delivery/notices.test.ts) — Verifica que os avisos públicos, inclusive as licenças das fontes e dos ícones, chegam ao binding de arquivos sem depender da autenticação e que o build inclui os avisos ausentes nos pacotes de fórmulas.
- [privacy.test.ts](../../services/frontend/tests/worker/delivery/privacy.test.ts) — Inspeciona os cookies encaminhados durante a renderização no servidor e limita o envio da sessão editorial ao painel.

#### [tests/worker/incidents/](../../services/frontend/tests/worker/incidents/)

- [fixture.ts](../../services/frontend/tests/worker/incidents/fixture.ts) — Silencia e observa o registro de falhas e confere a categoria, o status e o identificador de cada incidente.
- [monitoring.test.ts](../../services/frontend/tests/worker/incidents/monitoring.test.ts) — Confere que o monitoramento exige ativação, que o proxy correlaciona a falha sem dados do pedido e que as falhas de arquivos mantêm o status e respeitam HEAD.
- [proxy.test.ts](../../services/frontend/tests/worker/incidents/proxy.test.ts) — Confere que o proxy preserva a resposta do backend e que o SSR conserva o identificador da falha.
- [render.test.ts](../../services/frontend/tests/worker/incidents/render.test.ts) — Confere que o SSR distingue conexão, leitura e renderização e correlaciona a falha da sessão na capa restrita e nos arquivos protegidos.

### [tests/writing/](../../services/frontend/tests/writing/)

#### [tests/writing/draft/](../../services/frontend/tests/writing/draft/)

- [conflict.test.ts](../../services/frontend/tests/writing/draft/conflict.test.ts) — Confere que o rascunho adota o texto da conta quando não há edição local, marca conflito sem apagar o que a pessoa escreve e, ao salvar sobre um texto que mudou em outro aparelho, guarda a outra versão numa cópia com “(outro aparelho)” no título.
- [copies.test.ts](../../services/frontend/tests/writing/draft/copies.test.ts) — Confere que a cópia de um conflito fica ligada ao rascunho e abre pelo identificador, que o caderno a nomeia **Cópia de rascunho** com o endereço `?copia=`, que o Início não a lista e que a anotação e a resposta da mesma questão viram uma só linha com o título mais completo.
- [status.test.ts](../../services/frontend/tests/writing/draft/status.test.ts) — Verifica os estados do rascunho, inclusive o de visitante e a falha, **Salvo na sua conta** com a hora, o rótulo sem conexão e a contagem de palavras.
