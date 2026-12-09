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
- [fonts.ts](../../services/frontend/scripts/assets/catalog/fonts.ts) — Fixa as origens e os hashes dos arquivos variáveis de Instrument Sans e Schibsted Grotesk e das respectivas licenças OFL.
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

- [menu.test.ts](../../services/frontend/tests/admin/menu.test.ts) — Confere os grupos do menu da área editorial com o cargo desconhecido, a busca **Buscar na área editorial**, para editores e para a conta de estudante da equipe, a ausência do menu sem sessão editorial, a conta da sessão editorial própria entregue ao pé do menu, sem a conta delegada, e o menu da conta, que só recebe os grupos da equipe para editores e administradores; nenhum desses menus desenha o nome de quem entrou.
- [receipt.test.ts](../../services/frontend/tests/admin/receipt.test.ts) — Soma os volumes no recibo da importação, lista uma vez cada categoria provisória, nomeia as coleções em português, omite as contagens zeradas e leva à categoria criada.
- [sections.test.ts](../../services/frontend/tests/admin/sections.test.ts) — Confere que a gravação das seções do site envia só as chaves alteradas e que a leitura descarta chaves desconhecidas e valores inválidos.
- [identity.test.ts](../../services/frontend/tests/admin/identity.test.ts) — Confere que a identidade do site grava só os campos alterados, recusa nomes vazios ou longos, reconhece o padrão, reduz o ícone sem ampliar, nomeia no histórico a atualização, a restauração e o campo alterado, fica no grupo **Acesso** só para administradores, é lida pela rota administrativa com a recusa 403 respeitada e que o painel reúne os campos, a prévia e as ações do rodapé.

### [tests/brand/](../../services/frontend/tests/brand/)

- [site.test.ts](../../services/frontend/tests/brand/site.test.ts) — Valida a identidade recebida da API, com os limites contados por caractere, a recusa de controles e de ícones fora da API do site, os endereços do favicon, do ícone de toque e do manifesto, a marca com o nome curto e o nome completo anunciado, precedido do nome curto quando ele não faz parte do nome completo, as etiquetas do cabeçalho e a identidade adotada pelas raízes separadas do navegador.
- [cache.test.ts](../../services/frontend/tests/brand/cache.test.ts) — Confere que o SSR lê a identidade uma vez por janela de memória, sem cookies, divide a cópia pelo cache da borda, não fica presa à leitura de outro pedido, sobrevive a falhas da API, adota a identidade devolvida por uma gravação aceita, descarta as cópias quando a resposta não a traz completa e não guarda o nome antigo de uma leitura atrasada, nem durante a cópia da borda.
- [manifest.test.ts](../../services/frontend/tests/brand/manifest.test.ts) — Confere o manifesto padrão e o personalizado, o cabeçalho e o cache da rota `/manifest.webmanifest`, sem cache para uma versão antiga, e a troca da identidade servida logo depois de um `PATCH /api/admin/site` encaminhado pelo Worker.
- [render.test.ts](../../services/frontend/tests/brand/render.test.ts) — Renderiza sem JavaScript o Início, a entrada, a página ausente, a documentação da API e o leitor sem rede com uma identidade personalizada e confere o título, as etiquetas, a marca e os textos sem nenhuma menção ao nome padrão, além do ícone que o service worker guarda com o leitor, da lista de aulas baixadas sem link para si mesma e da volta à lista no leitor de uma aula.

### [tests/catalog/](../../services/frontend/tests/catalog/)

- [render.test.ts](../../services/frontend/tests/catalog/render.test.ts) — Verifica a entrega única dos resultados, o cache privado e os links de uma biblioteca com milhares de páginas.
- [islands.test.ts](../../services/frontend/tests/catalog/islands.test.ts) — Confere a marcação de uma ilha com o nome, as propriedades em JSON e o componente desenhado no servidor.
- [address.test.ts](../../services/frontend/tests/catalog/address.test.ts) — Confere que o endereço dos resultados ignora os parâmetros da janela de acesso, o fragmento e a ordem da consulta, e muda com um filtro ou uma página.

### [tests/content/](../../services/frontend/tests/content/)

- [content.test.ts](../../services/frontend/tests/content/content.test.ts) — Verifica tabelas, fórmulas, valores monetários e escape de marcação, além da hierarquia dos títulos e dos parágrafos, listas e links do texto simples.
- [icons.test.ts](../../services/frontend/tests/content/icons.test.ts) — Garante que cada nome do vocabulário de ícones tem um desenho vetorial válido em grade de 16 ou 32 unidades, que o tamanho pedido é respeitado, que nomes desconhecidos usam o desenho padrão e que o ícone com rótulo é anunciado como imagem.
- [media.test.ts](../../services/frontend/tests/content/media.test.ts) — Verifica as dimensões das figuras renderizadas, a leitura de mídia do acervo e a preservação das imagens editoriais HTTPS.
- [math.test.ts](../../services/frontend/tests/content/math.test.ts) — Confere que preços em reais não contam como fórmula, a busca de fórmulas nos dados aninhados e que o cabeçalho só pede a folha do KaTeX quando a página tem fórmulas.

### [tests/disciplines/](../../services/frontend/tests/disciplines/)

- [emblem.test.ts](../../services/frontend/tests/disciplines/emblem.test.ts) — Confere a ordem do ícone da disciplina, do ícone da categoria e do ícone neutro, o descarte de formatos inesperados, o objeto 3D nomeado ou decorativo, a imagem própria com a chave codificada e as ilhas das listagens sem hidratação.
- [form.test.ts](../../services/frontend/tests/disciplines/form.test.ts) — Confere as coleções de estrutura, as listas obrigatórias de categoria e disciplina, as etapas da aula com o nome da disciplina no campo visível e o identificador no campo oculto, o identificador da categoria somente para leitura, o erro junto ao campo, a descrição em texto simples, a localização das mensagens da API, as colunas das listagens, com as contagens que levam à família do registro, e as ações que criam a disciplina ou a etapa com o vínculo preenchido.
- [layout.test.ts](../../services/frontend/tests/disciplines/layout.test.ts) — Garante que cada linha da grade de campos de todos os recursos termina na mesma borda e que nenhum campo fica de fora, e que o vínculo mostra o nome do registro, aceita o identificador colado ou fora das sugestões e separa nomes repetidos pelo identificador.
- [picker.test.ts](../../services/frontend/tests/disciplines/picker.test.ts) — Confere o estado inicial do seletor de ícone, a gravação sem alterações, a troca que envia o novo campo e anula o outro, a imagem própria que exige envio, a prévia conservada, as regras do arquivo e as opções renderizadas.

### [tests/editor/](../../services/frontend/tests/editor/)

- [archive.test.ts](../../services/frontend/tests/editor/archive.test.ts) — Verifica a importação de acervos legados com os nomes publicados e a rejeição de seções incompatíveis e de nomes que escapam do pacote antes de iniciar o envio.
- [import.test.ts](../../services/frontend/tests/editor/import.test.ts) — Interrompe a importação de um ZIP numerado e confere que a retomada reenvia apenas o volume pendente e os seguintes.
- [records.test.ts](../../services/frontend/tests/editor/records.test.ts) — Confere que alterações preservam blocos ricos e metadados de alternativas, que apagar a data de publicação gera um valor nulo explícito, que o gabarito e o formato importados continuam selecionados, que a revisão do texto mantém a ordem publicada, que os tipos renderizados preservam o contrato ao salvar e que a pergunta rápida da aula vira alternativas com letra, é removida quando fica vazia e explica o que falta antes de salvar.
- [request.test.ts](../../services/frontend/tests/editor/request.test.ts) — Verifica as credenciais e a recusa de redirecionamento das gravações editoriais, o aviso em português das falhas sem JSON, o HTML de um registro novo com a coleção marcada no menu, a seção **Identificação** e **Criar registro**, a busca de arquivos, a abertura da questão pelo caminho ou pelo parâmetro histórico e as rotas inválidas ou sem permissão.

### [tests/filters/](../../services/frontend/tests/filters/)

- [links.test.ts](../../services/frontend/tests/filters/links.test.ts) — Confere os endereços das opções com a consulta inteira, a alternância dos filtros múltiplos, os filtros aplicados com o link de remoção e a limpeza que preserva os outros parâmetros e os pedidos em `keep`.
- [bar.test.ts](../../services/frontend/tests/filters/bar.test.ts) — Renderiza a barra de filtros e verifica os menus de links sem botão de busca, o valor escolhido com o botão de remover, a busca nas listas longas, **Mais filtros** e os parâmetros preservados no envio sem JavaScript. Cobre também a barra sem campo de busca, que preserva a busca da página, inclusive no link de **Limpar filtros**, que só liga com algum filtro escolhido.

### [tests/header/](../../services/frontend/tests/header/)

- [masthead.test.ts](../../services/frontend/tests/header/masthead.test.ts) — Confere que a linha de metadados do cabeçalho de página destaca o valor depois de “rótulo: ” e o número que abre o dado, sem partir um horário nos dois-pontos.
- [travel.test.ts](../../services/frontend/tests/header/travel.test.ts) — Confere quando uma navegação troca de seção, o que leva o foco ao conteúdo na chegada, e que subpáginas, a área editorial e endereços desconhecidos não contam.
- [team.test.ts](../../services/frontend/tests/header/team.test.ts) — Confere que o visitante sem o cookie editorial não paga a consulta da equipe, que a sessão editorial fora da área editorial mostra a linha da conta com **Conta editorial**, **Área editorial** e **Sair da área editorial** numa resposta `private, no-store` com `Vary: Cookie`, e que a conta de estudante e o leitor sem rede dispensam a consulta.
- [title.test.ts](../../services/frontend/tests/header/title.test.ts) — Confere o título da aba com o nome do repertório e o título da atividade, a preferência do título sobre o nome, a volta à seção sem dado e o título de **Sincronização**.

### [tests/navigation/](../../services/frontend/tests/navigation/)

- [next.test.ts](../../services/frontend/tests/navigation/next.test.ts) — Confere que o navegador e o servidor aceitam os mesmos destinos em `next`, inclusive `/conta/*`, recusam a API e outras origens, retiram parâmetros privados e só deixam a equipe voltar a `/admin`.
- [signout.test.ts](../../services/frontend/tests/navigation/signout.test.ts) — Confere que **Sair** confirmado grava a revisão da sessão para as outras abas antes de levar ao destino e que, sem resposta do servidor, segue o link.

### [tests/notebook/](../../services/frontend/tests/notebook/)

#### [tests/notebook/collection/](../../services/frontend/tests/notebook/collection/)

- [model.test.ts](../../services/frontend/tests/notebook/collection/model.test.ts) — Confere que o título do registro troca o ponto médio digitado por vírgula, que uma coleção sem nome aparece como “Registro”, que o resultado da resposta vira texto neutro com ícone, que a aula e cada tipo de atividade do treino têm o próprio nome, com **Atividade concluída** quando o tipo falta, e que a lista junta à aula as atividades do treino da mesma aula, deixa de fora os apagados e os ajustes e começa pelo mais recente.
- [pull.test.ts](../../services/frontend/tests/notebook/collection/pull.test.ts) — Confere que, com conta, a leitura dos registros espera a primeira troca, ou a falha dela, lê de novo a cada mudança do caderno e para depois de encerrada, e que sem conta a leitura acontece logo.

#### [tests/notebook/offline/](../../services/frontend/tests/notebook/offline/)

- [catalog.test.ts](../../services/frontend/tests/notebook/offline/catalog.test.ts) — Confirma que a biblioteca continua a mostrar os materiais do aparelho quando o catálogo remoto falha.
- [legacy.test.ts](../../services/frontend/tests/notebook/offline/legacy.test.ts) — Verifica a migração de pacotes legados completos e a remoção da mídia armazenada nas duas bases locais.

### [tests/sync/](../../services/frontend/tests/sync/)

#### [tests/sync/exchange/](../../services/frontend/tests/sync/exchange/)

- [expired.test.ts](../../services/frontend/tests/sync/exchange/expired.test.ts) — Confere que um cursor vencido descarta as cópias limpas, lê a conta desde o início, envia só os registros pendentes e guarda a mensagem do servidor.
- [large.test.ts](../../services/frontend/tests/sync/exchange/large.test.ts) — Confere que um registro acima de 64 KiB fica pendente e fora do envio enquanto o resto da fila sincroniza e que o aparelho recusa gravar um registro novo acima do limite.
- [merge.test.ts](../../services/frontend/tests/sync/exchange/merge.test.ts) — Guarda como cópia a versão local divergente, ignora a ordem dos campos, limpa os envios confirmados, reabre o que mudou depois e mantém pendente o que o servidor não confirmou.

#### [tests/sync/local/](../../services/frontend/tests/sync/local/)

- [answers.test.ts](../../services/frontend/tests/sync/local/answers.test.ts) — Confere que as respostas guardadas levam ao caderno de erros o trecho do enunciado, a prova e o número da questão, e que registros antigos ou malformados ficam sem esses dados.
- [erase.test.ts](../../services/frontend/tests/sync/local/erase.test.ts) — Confere que apagar o caderno pede a exclusão à API antes de limpar a cópia do aparelho, grava o ponto de sincronização com a marca da conta, conserva o caderno quando o servidor recusa e não deixa uma troca em andamento devolver os registros apagados. Ao terminar, desfaz a conexão aberta com o banco próprio do teste antes de devolver o IndexedDB global.
- [ownership.test.ts](../../services/frontend/tests/sync/local/ownership.test.ts) — Verifica que cada conta abre o próprio caderno, que sem conta nada é gravado, que a página que ficou com outra conta não lê nem grava no caderno dela e que o progresso e as respostas são lidos pelo índice.
- [progress.test.ts](../../services/frontend/tests/sync/local/progress.test.ts) — Confere que a conclusão de uma atividade do treino guarda o tipo recebido em `activity` e que o caderno a nomeia **Questão respondida**.

#### [tests/sync/remote/](../../services/frontend/tests/sync/remote/)

- [client.test.ts](../../services/frontend/tests/sync/remote/client.test.ts) — Confere os ids `coleção:registro`, o id do cliente na consulta, a conta esperada em `X-Atlas-Student` na leitura, no envio e na exclusão, a remoção sem conteúdo, a leitura por cursor, a recusa sem sessão e o reconhecimento de `OWNER_MISMATCH`.
- [socket.test.ts](../../services/frontend/tests/sync/remote/socket.test.ts) — Confere o endereço do WebSocket com o cliente e a conta esperada, a reconexão que só acontece depois de a sessão confirmar a mesma conta e a parada que não se repete quando o próprio aviso pede outra.

#### [tests/sync/status/](../../services/frontend/tests/sync/status/)

- [status.test.ts](../../services/frontend/tests/sync/status/status.test.ts) — Confere o texto e a atenção de cada estado, a nota do menu da conta com o mesmo texto e a troca demorada, que só vira Sincronizando… depois de 800 ms.

#### [tests/sync/worker/](../../services/frontend/tests/sync/worker/)

- [owner.test.ts](../../services/frontend/tests/sync/worker/owner.test.ts) — Confere que a saída ou a troca de conta retira o leitor, os caches, as bibliotecas e as marcas de download da conta anterior, que entrar depois de visitar conserva o leitor público, que a instalação protegida sempre o retira, que a limpeza interrompida por uma navegação fica marcada e é refeita na página seguinte e que o leitor resolve a própria sessão.
- [policy.test.ts](../../services/frontend/tests/sync/worker/policy.test.ts) — Confere as rotas por aula, a lista de recursos públicos permitidos, o ícone personalizado guardado junto com o leitor, o leitor buscado sem cookies e recusado com dados de conta e o download das imagens das alternativas sem duplicação nem credenciais editoriais.
- [prepare.test.ts](../../services/frontend/tests/sync/worker/prepare.test.ts) — Confere que uma falha passageira do servidor tira do cache só a aula pedida e que um leitor com dados de conta apaga todo o cache do leitor.
- [request.test.ts](../../services/frontend/tests/sync/worker/request.test.ts) — Confere que o pedido ao service worker termina com a resposta, falha quando o worker é substituído e desiste depois da espera.

### [tests/practice/](../../services/frontend/tests/practice/)

#### [tests/practice/bank/](../../services/frontend/tests/practice/bank/)

- [booklet.test.ts](../../services/frontend/tests/practice/bank/booklet.test.ts) — Renderiza uma questão do caderno e uma da lista do banco e verifica a variante preservada, os links de questão anterior e seguinte, a volta à lista com a âncora da linha e a posição.
- [filters.test.ts](../../services/frontend/tests/practice/bank/filters.test.ts) — Confere os filtros do banco na barra, em **Mais filtros** e **Ordenar** no fim, a combinação de bancas, a contagem de **Mais filtros** sem a ordem, a ordem padrão ignorada, o encaminhamento da redação à oficina, os filtros do arquivo vindos das facetas, com contagens, **Ordenar** só com mais de um ano ou com `ordem` no endereço, conservado por **Limpar filtros**, os filtros das propostas e dos modelos com as facetas da coleção e a busca sozinha dos repertórios.
- [records.test.ts](../../services/frontend/tests/practice/bank/records.test.ts) — Confere o trecho do enunciado que a resposta guarda no caderno, tirado da prévia ou dos blocos de texto, em texto simples e com cerca de 120 caracteres.
- [routing.test.ts](../../services/frontend/tests/practice/bank/routing.test.ts) — Confere a tradução dos filtros, a paginação, a variante do caderno, o contexto de sequência do caderno e da lista filtrada numa só chamada a `/sequence`, a questão que saiu da lista e a leitura única de cada listagem, com `sort=oldest` vindo de `ordem=antigas` e sem catálogo, instituições ou amostra, e os dados do modelo, do repertório e da atividade nas chaves que dão o título da aba.

#### [tests/practice/reading/](../../services/frontend/tests/practice/reading/)

- [citation.test.ts](../../services/frontend/tests/practice/reading/citation.test.ts) — Confere que a legenda de fonte das figuras traz a citação em texto seguida do link curto **Ver fonte**, com a citação no nome acessível, e que sem endereço web fica só o texto.

#### [tests/practice/tasks/](../../services/frontend/tests/practice/tasks/)

- [answers.test.ts](../../services/frontend/tests/practice/tasks/answers.test.ts) — Testa alternativas simples e compostas, somatória, autoavaliação discursiva e o registro de questões anuladas ou contestadas.
- [delivery.test.ts](../../services/frontend/tests/practice/tasks/delivery.test.ts) — Verifica a frase de confirmação da entrega com as questões em branco e o número de questões disponíveis por banca e disciplina.
- [simulation.test.ts](../../services/frontend/tests/practice/tasks/simulation.test.ts) — Verifica a soma do tempo de visitas a uma questão, o encerramento por prazo e a recuperação da sessão por caderno na mesma aba.

### [tests/question/](../../services/frontend/tests/question/)

- [attempt.test.ts](../../services/frontend/tests/question/attempt.test.ts) — Confere que a resposta e o motivo do erro de uma questão são lidos pela chave, sem percorrer todas as respostas do caderno.
- [group.test.ts](../../services/frontend/tests/question/group.test.ts) — Confere a folha da questão com cabeçalho, bolhas e nome acessível, as marcas e o retorno depois da correção e que uma tentativa sem sucesso não revela o gabarito.
- [note.test.ts](../../services/frontend/tests/question/note.test.ts) — Confere que salvar a anotação da questão sobre um texto mudado em outro aparelho guarda uma cópia e que salvar sobre o texto aberto não cria cópia.
- [option.test.ts](../../services/frontend/tests/question/option.test.ts) — Confere a regra única de correção das alternativas e a mesma marcação para botão de opção, somatória e gabarito.

### [tests/scene/](../../services/frontend/tests/scene/)

#### [tests/scene/shapes/](../../services/frontend/tests/scene/shapes/)

- [geometry.test.ts](../../services/frontend/tests/scene/shapes/geometry.test.ts) — Verifica a inscrição da malha e dos traços na esfera unitária, as normais de contorno ponderadas pelo ângulo de cada vértice, o peso guardado pelas linhas de detalhe e o posicionamento em referencial girado e inclinado.
- [solids.test.ts](../../services/frontend/tests/scene/shapes/solids.test.ts) — Verifica caixas com doze arestas de tinta, o bloco de folhas com linhas finas, sólidos de revolução lisos com quinas vivas, tubos em arco, o giro do torno em outro eixo e a esfera lisa com contornos só entre cores.
- [models.test.ts](../../services/frontend/tests/scene/shapes/models.test.ts) — Fixa a lista das 26 chaves gravadas e seus nomes em português, constrói cada modelo e confere a esfera unitária, as normais e os contornos, o orçamento de triângulos, os traços de tinta, os tons e as marcas de acabamento da paleta, a recusa de nomes desconhecidos e o reaproveitamento das malhas.
- [palette.test.ts](../../services/frontend/tests/scene/shapes/palette.test.ts) — Lê cores em hexadecimal, `rgb()` e `color(srgb)`, usa um cinza neutro para valores desconhecidos e monta papel, aguada, tinta, destaque e tom claro a partir dos tokens.

#### [tests/scene/frames/](../../services/frontend/tests/scene/frames/)

- [motion.test.ts](../../services/frontend/tests/scene/frames/motion.test.ts) — Confere as predefinições de órbita, chão, balanço e enquadramento, os giros de 20 e de 10 graus por segundo, o limite de 30 quadros por segundo, o avanço do tempo sem saltos e o quadro parado da pausa global e do movimento reduzido.
- [camera.test.ts](../../services/frontend/tests/scene/frames/camera.test.ts) — Projeta os 26 ícones parados e os 26 traços de ícone e confere a margem de cada um, o preenchimento e a centralização, a pilha da abertura sem cortes em toda a volta e a faixa com as órbitas dentro do quadro.
- [screen.ts](../../services/frontend/tests/scene/frames/screen.ts) — Projeta a malha e os traços de um modelo na tela e mede as bordas, a margem, o preenchimento e a centralização de cada enquadramento.
- [settings.test.ts](../../services/frontend/tests/scene/frames/settings.test.ts) — Verifica os padrões de cada predefinição, os atributos do HTML que registram as escolhas, a resolução pela caixa, pela densidade e pelo limite de pixels, a sombra hachurada encostada no ponto mais baixo e o traço mais grosso, sem detalhes e com menos hachura dos ícones pequenos.

#### [tests/scene/glyphs/](../../services/frontend/tests/scene/glyphs/)

- [glyph.test.ts](../../services/frontend/tests/scene/glyphs/glyph.test.ts) — Confere que o traço de ícone fica parado, sem sombra e marcado no HTML, que a espessura acompanha os ícones da interface de 20 a 32 px sem hachura, que o ladrilho compacto põe o traço de 24 px numa caixa de 40 px, inclusive com imagem própria, e que as listagens sem hidratação mantêm a variante.
- [cache.test.ts](../../services/frontend/tests/scene/glyphs/cache.test.ts) — Confere que a chave do ícone guardado muda com o modelo, o tamanho, as cores e a variante e que a cena visível ao montar não espera o tempo ocioso.

### [tests/search/](../../services/frontend/tests/search/)

- [query.test.ts](../../services/frontend/tests/search/query.test.ts) — Verifica destinos distintos para resultados de mesmo título, o crédito da prova e o número da questão como partes separadas do contexto, as fórmulas dentro do link da questão e o enunciado preservado depois de uma citação ou com reticências. Confere também que os nomes das áreas vêm da resposta da busca, sem consultar o catálogo.

### [tests/settings/](../../services/frontend/tests/settings/)

- [nav.test.ts](../../services/frontend/tests/settings/nav.test.ts) — Confere a escolha do item aberto, o filtro sem acentos e por palavras-chave e o desenho do menu de configurações, sem linha de contexto, com a busca escondida até a hidratação.
- [page.test.ts](../../services/frontend/tests/settings/page.test.ts) — Confere que o rodapé de ações fecha a caixa de configurações, com a nota e os botões, e que a caixa e o rodapé dispensam as partes vazias.
- [shell.test.ts](../../services/frontend/tests/settings/shell.test.ts) — Renderiza o menu lateral e verifica a conta fixa no pé com o menu, que o caderno não se repete no menu, a área editorial da equipe, a saída para a tela certa, a entrada de quem visita, a conta da sessão editorial sem **Entrar**, **Criar conta**, **Acesso da equipe** ou **Minha conta**, e a troca das seções pelo menu de configurações.

### [tests/study/](../../services/frontend/tests/study/)

#### [tests/study/catalog/](../../services/frontend/tests/study/catalog/)

- [library.test.ts](../../services/frontend/tests/study/catalog/library.test.ts) — Confere que o rótulo e a arte da abertura da biblioteca vêm do nome e do ícone da categoria escolhida, que sem área a arte da biblioteca continua e que chaves herdadas do parâmetro de área valem como uma área desconhecida, com o estado vazio **Nenhum curso encontrado**.
- [request.test.ts](../../services/frontend/tests/study/catalog/request.test.ts) — Confere os parâmetros enviados à API, os caminhos antigos e atuais de estratégia, o estado vazio **Nenhuma aula encontrada** e o tratamento de falhas e segmentos excedentes.
- [time.test.ts](../../services/frontend/tests/study/catalog/time.test.ts) — Confere o tempo em minutos abaixo de uma hora e em horas a partir dela, o relógio no cartão do curso sem o tempo zero e a etiqueta **Leitura** do cabeçalho do curso alimentada pelo total da API em vez da soma das aulas.

#### [tests/study/flow/](../../services/frontend/tests/study/flow/)

- [check.test.ts](../../services/frontend/tests/study/flow/check.test.ts) — Confere a leitura da pergunta rápida com alternativas em letra ou texto, a recusa das perguntas incompletas, a correção no aparelho com a explicação e o cartão com o título legível e a nota discreta.
- [finish.test.ts](../../services/frontend/tests/study/flow/finish.test.ts) — Confere o destino do rodapé em cada etapa, o atalho da verificação, o rótulo da conclusão, a frase do bloco **Ao terminar a leitura**, sem a lista de dados, e o convite para entrar do visitante.
- [steps.test.ts](../../services/frontend/tests/study/flow/steps.test.ts) — Confere a trilha de etapas com números, linhas de situação, a Aula rápida bloqueada com o motivo, as seções da etapa aberta com o tempo e a marca de lida e o resumo do avanço.

#### [tests/study/course/](../../services/frontend/tests/study/course/)

- [detail.test.ts](../../services/frontend/tests/study/course/detail.test.ts) — Confere que cada aula da grade recebe de volta o resumo do curso da página, conserva o curso próprio quando é de outro curso e recebe a unidade listada uma vez.

#### [tests/study/prose/](../../services/frontend/tests/study/prose/)

- [render.test.ts](../../services/frontend/tests/study/prose/render.test.ts) — Confere que o navegador reproduz o HTML da teoria a partir do HTML capturado e do estado sem o texto estático, que perguntas, notas, aberturas, fontes e títulos mantêm o texto e que o sumário e os minutos das seções não mudam.
- [rules.test.ts](../../services/frontend/tests/study/prose/rules.test.ts) — Confere que os trechos repetidos no assunto em detalhes e a ideia do guia de fórmulas continuam no estado e que uma página sem teoria envia o estado inteiro.
- [support.ts](../../services/frontend/tests/study/prose/support.ts) — Monta a leitura de teste, renderiza a teoria como o servidor, captura o HTML dos grupos estáticos e renderiza a mesma teoria como o navegador.

#### [tests/study/reader/](../../services/frontend/tests/study/reader/)

- [citation.test.ts](../../services/frontend/tests/study/reader/citation.test.ts) — Confere a linha de origem do exemplo com **Ver questão original** na mesma aba, **Ver prova original** em nova aba com aviso no nome, sem link quando não há fonte e ausente sem banca, e o **Ponto de partida** numa caixa antes da resolução.
- [content.test.ts](../../services/frontend/tests/study/reader/content.test.ts) — Verifica a separação entre teoria, exemplos e prática, a preservação de fórmulas e resumos e as etapas de divisão sintética.
- [contents.test.ts](../../services/frontend/tests/study/reader/contents.test.ts) — Confere os destinos, a profundidade e a ordem das partes de cada etapa e a divisão do tempo de leitura entre as seções.
- [sequence.test.ts](../../services/frontend/tests/study/reader/sequence.test.ts) — Confere o retorno neutro à coleção, os destinos vizinhos com a mesma seta, a descrição da próxima aula, a posição no curso e a introdução à unidade.

#### [tests/study/training/](../../services/frontend/tests/study/training/)

- [state.test.ts](../../services/frontend/tests/study/training/state.test.ts) — Confere o limite de chances, o efeito de uma conclusão inédita e a preservação dos números e destinos das atividades agrupadas na etapa.

### [tests/identity/](../../services/frontend/tests/identity/)

- [dialog.test.ts](../../services/frontend/tests/identity/dialog.test.ts) — Confere o passo da janela de acesso lido de `?acesso=` e dos endereços antigos, o `next` aceito só como caminho da mesma origem, o endereço que guarda o passo e o destino e volta ao original ao fechar e a chegada depois da entrada, no destino, no painel ou na mesma página. Confere também o endereço antigo de cada passo e que uma falha ao carregar a janela não fica guardada.
- [gate.test.ts](../../services/frontend/tests/identity/gate.test.ts) — Confere as políticas de SSR, as rotas e os recursos restritos, a leitura sem rede aberta ao estudante que entrou, o retorno seguro à prova e o isolamento dos cookies.

- [password.test.ts](../../services/frontend/tests/identity/password.test.ts) — Confere o tamanho de senha em caracteres Unicode e bytes e as orientações do campo de nova senha.
- [recovery.test.ts](../../services/frontend/tests/identity/recovery.test.ts) — Confere que a consulta usa o token apenas no corpo do POST e rejeita métodos desconhecidos ou passkeys sem desafio.

### [tests/support/](../../services/frontend/tests/support/)

- [browser.ts](../../services/frontend/tests/support/browser.ts) — Instala a janela, o documento e um IndexedDB novo para a conta do teste e devolve os globais originais ao terminar.
- [server.ts](../../services/frontend/tests/support/server.ts) — Simula a API do caderno, com leitura retida, cursor vencido, recusa de registros acima de 64 KiB e o registro do que cada aparelho enviou.

### [tests/writing/](../../services/frontend/tests/writing/)

#### [tests/writing/draft/](../../services/frontend/tests/writing/draft/)

- [conflict.test.ts](../../services/frontend/tests/writing/draft/conflict.test.ts) — Confere que o rascunho adota o texto da conta quando não há edição local, marca conflito sem apagar o que a pessoa escreve e, ao salvar sobre um texto que mudou em outro aparelho, guarda a outra versão numa cópia com “(outro aparelho)” no título.
- [status.test.ts](../../services/frontend/tests/writing/draft/status.test.ts) — Verifica os estados do rascunho, inclusive o de visitante e a falha, **Salvo na sua conta** com a hora, o rótulo sem conexão e a contagem de palavras.

### [tests/worker/](../../services/frontend/tests/worker/)

- [notices.test.ts](../../services/frontend/tests/worker/notices.test.ts) — Verifica que os avisos públicos, inclusive as licenças das fontes e dos ícones, chegam ao binding de arquivos sem depender da autenticação e que o build inclui os avisos ausentes nos pacotes de fórmulas.
- [privacy.test.ts](../../services/frontend/tests/worker/privacy.test.ts) — Inspeciona os cookies encaminhados durante a renderização no servidor e limita o envio da sessão editorial ao painel.
- [requests.ts](../../services/frontend/tests/worker/requests.ts) — Fornece requisições com marcadores aleatórios e serviços simulados com falha para os testes de privacidade e de monitoramento do Worker.
- [runtime.test.ts](../../services/frontend/tests/worker/runtime.test.ts) — Testa a ativação explícita do monitoramento, a omissão de dados da requisição nos logs e o tratamento de erros de proxy, de arquivos estáticos, como as fontes, e de renderização.
