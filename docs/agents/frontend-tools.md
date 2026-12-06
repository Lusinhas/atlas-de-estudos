# Ferramentas e testes do frontend

Para trabalhar no build, siga a preparação dos recursos em `scripts/assets/` e a compilação em `scripts/bundle/`. Em `tests/`, cada grupo verifica o comportamento de uma parte do frontend. Os arquivos na raiz configuram o serviço e as ferramentas usadas nesses dois fluxos.

- [Arquivos na raiz](#raiz)
- [Preparação dos recursos e compilação](#scripts)
- [Testes do serviço](#tests)

## Raiz

- [biome.json](../../services/frontend/biome.json) — Configura a formatação, o lint e a organização de imports. Em `src/`, exige o alias `~/` para alcançar outro ramo da árvore.
- [bun.lock](../../services/frontend/bun.lock) — Fixa as versões e as resoluções das dependências que o Bun instala para o serviço.
- [package.json](../../services/frontend/package.json) — Declara as dependências de execução e desenvolvimento, a versão do Bun e os comandos de build, tipagem e testes do frontend.
- [styles.d.ts](../../services/frontend/styles.d.ts) — Declara os módulos `*.css` que o TypeScript encontra nos imports de folhas de estilo do serviço.
- [tsconfig.json](../../services/frontend/tsconfig.json) — Verifica React e TypeScript em modo estrito e sem emissão, incluindo scripts e testes, e resolve `~/` a partir de `src/`.
- [wrangler.jsonc](../../services/frontend/wrangler.jsonc) — Define o Worker do site, a pasta de arquivos estáticos, o vínculo com a API e os valores padrão de observabilidade.

## [scripts/](../../services/frontend/scripts/)

- [index.ts](../../services/frontend/scripts/index.ts) — Executa primeiro a preparação de recursos visuais e em seguida a compilação dos programas do navegador e dos Workers.

### [scripts/assets/](../../services/frontend/scripts/assets/)

- [index.ts](../../services/frontend/scripts/assets/index.ts) — Processa artes e fontes verificadas em lotes, separa o cache de fontes do CI e repõe apenas as ilustrações e a ficha de créditos quando o restante do frontend já foi compilado.

### [assets/models/](../../services/frontend/assets/models/)

- [books.webp](../../services/frontend/assets/models/books.webp) — Quadro inicial da pilha de livros da página inicial.
- [notebook.webp](../../services/frontend/assets/models/notebook.webp) — Quadro inicial do caderno com lápis.
- [practice.webp](../../services/frontend/assets/models/practice.webp) — Quadro inicial da ficha de simulado.
- [shelf.webp](../../services/frontend/assets/models/shelf.webp) — Quadro inicial da estante da biblioteca.

#### [scripts/assets/cache/](../../services/frontend/scripts/assets/cache/)

- [index.ts](../../services/frontend/scripts/assets/cache/index.ts) — Verifica cada cópia por SHA-256, substitui arquivos do cache de forma atômica e exige uma cópia válida no modo offline.
- [download.ts](../../services/frontend/scripts/assets/cache/download.ts) — Baixa os bytes de um recurso remoto com limite de tempo e até três tentativas antes de informar a falha.

#### [scripts/assets/catalog/](../../services/frontend/scripts/assets/catalog/)

- [index.ts](../../services/frontend/scripts/assets/catalog/index.ts) — Converte as linhas do catálogo de ilustrações em endereços de download e as reúne com as entradas de fontes.
- [credits.ts](../../services/frontend/scripts/assets/catalog/credits.ts) — Produz o texto de atribuição das ilustrações e indica a licença e os créditos das fontes locais.
- [fonts.ts](../../services/frontend/scripts/assets/catalog/fonts.ts) — Fixa as origens e os hashes dos arquivos de Instrument Sans e Bricolage Grotesque e das respectivas licenças OFL.
- [stickers.tsv](../../services/frontend/scripts/assets/catalog/stickers.tsv) — Registra o caminho, a página da obra, a descrição e o SHA-256 de origem. As ilustrações convertidas incluem também o SHA-256 da variante WebP.

#### [scripts/assets/output/](../../services/frontend/scripts/assets/output/)

- [index.ts](../../services/frontend/scripts/assets/output/index.ts) — Grava cada recurso em `dist/` e encaminha os destinos WebP para a conversão de imagem adequada.
- [brand.ts](../../services/frontend/scripts/assets/output/brand.ts) — Renderiza o componente da marca em SVG para gerar o favicon utilizado pelo site.
- [image.ts](../../services/frontend/scripts/assets/output/image.ts) — Converte as ilustrações para WebP, redimensionando as artes de trilha e centralizando as demais sobre fundo transparente.
- [math.ts](../../services/frontend/scripts/assets/output/math.ts) — Copia o CSS e as fontes KaTeX e combina os avisos de nome reservado incorporados nos TTF com o texto completo da OFL.
- [swagger.ts](../../services/frontend/scripts/assets/output/swagger.ts) — Confere a versão e o hash do JavaScript, depois copia o Swagger UI, seus avisos oficiais e as licenças dos componentes para a documentação da API.

#### [scripts/assets/pixel/](../../services/frontend/scripts/assets/pixel/)

- [index.ts](../../services/frontend/scripts/assets/pixel/index.ts) — Gera a versão pixelada da Atlas Incisa a partir do peso de destaque e preserva as métricas da fonte.
- [boundary.ts](../../services/frontend/scripts/assets/pixel/boundary.ts) — Une as arestas do desenho rasterizado em contornos com degraus e espaços internos.
- [outline.ts](../../services/frontend/scripts/assets/pixel/outline.ts) — Converte as curvas quadráticas OpenType em um caminho SVG para amostragem.
- [raster.ts](../../services/frontend/scripts/assets/pixel/raster.ts) — Amostra cada glifo em uma grade de pixels e converte a silhueta novamente em contornos OpenType.

#### [scripts/assets/raster/](../../services/frontend/scripts/assets/raster/)

- [index.ts](../../services/frontend/scripts/assets/raster/index.ts) — Redimensiona a arte com alfa pré-multiplicado para preservar as bordas semitransparentes.
- [lanczos.ts](../../services/frontend/scripts/assets/raster/lanczos.ts) — Aplica o filtro Lanczos de três lóbulos a um eixo e transpõe os pixels para a segunda passagem.

#### [scripts/assets/swagger/](../../services/frontend/scripts/assets/swagger/)

- [index.ts](../../services/frontend/scripts/assets/swagger/index.ts) — Confere a distribuição instalada e gera os avisos por componente e versão.
- [graph.ts](../../services/frontend/scripts/assets/swagger/graph.ts) — Relaciona os nomes do inventário às versões e dependências efetivamente usadas pelo bundle.
- [sources.ts](../../services/frontend/scripts/assets/swagger/sources.ts) — Resolve fontes e integridade dos pacotes no lockfile oficial e limita as leituras simultâneas.
- [archive.ts](../../services/frontend/scripts/assets/swagger/archive.ts) — Extrai os avisos e completa declarações abreviadas com as condições integrais da licença.

#### [scripts/assets/typeface/](../../services/frontend/scripts/assets/typeface/)

- [index.ts](../../services/frontend/scripts/assets/typeface/index.ts) — Produz Atlas Incisa a partir da matriz Bricolage Grotesque, aplicando os ajustes de contorno, métrica e nome e codificando o WOFF2.
- [names.ts](../../services/frontend/scripts/assets/typeface/names.ts) — Reescreve os registros de identificação da tabela de nomes OpenType para as duas versões de Atlas Incisa.
- [outlines.ts](../../services/frontend/scripts/assets/typeface/outlines.ts) — Ajusta pontos específicos dos contornos de letras como A, E, F e T usados na tipografia dos títulos.
- [weights.ts](../../services/frontend/scripts/assets/typeface/weights.ts) — Define os pontos de apoio que interpolam a barra do T entre os pesos leve e pesado de Atlas Incisa.

### [scripts/bundle/](../../services/frontend/scripts/bundle/)

- [index.ts](../../services/frontend/scripts/bundle/index.ts) — Compila o cliente, o Service Worker e o Worker de renderização e define o cache dos módulos versionados por conteúdo.
- [compile.ts](../../services/frontend/scripts/bundle/compile.ts) — Chama `Bun.build` com formato ESM, minificação, nomes de módulos com hash e recursos externos, e propaga os diagnósticos de compilação.
- [graph.ts](../../services/frontend/scripts/bundle/graph.ts) — Percorre o grafo produzido pelo Bun para descobrir módulos a pré-carregar por seção e os necessários ao leitor offline.
- [outputs.ts](../../services/frontend/scripts/bundle/outputs.ts) — Mantém o inventário dos módulos JavaScript gerados e remove arquivos antigos após a conclusão do build.
- [rendering.ts](../../services/frontend/scripts/bundle/rendering.ts) — Aplica no build do cliente o plugin que redireciona a formatação de conteúdo para a implementação de carregamento adiado.

### [scripts/notices/](../../services/frontend/scripts/notices/)

- [index.ts](../../services/frontend/scripts/notices/index.ts) — Publica a licença do Atlas e agrupa os textos das dependências compartilhadas nos artefatos do navegador e do Worker.
- [cache.ts](../../services/frontend/scripts/notices/cache.ts) — Obtém avisos de origens públicas permitidas e confere a integridade dos bytes antes de gravar ou reutilizar o cache local.
- [sources.ts](../../services/frontend/scripts/notices/sources.ts) — Associa os avisos ausentes do Feather e dos pacotes Remark às revisões e aos hashes dos textos originais.
- [packages.ts](../../services/frontend/scripts/notices/packages.ts) — Seleciona os pacotes que contribuíram bytes para os bundles do Bun, lê suas licenças e completa os avisos de Feather e remark.

## [tests/](../../services/frontend/tests/)


### [tests/assets/](../../services/frontend/tests/assets/)

- [cache.test.ts](../../services/frontend/tests/assets/cache.test.ts) — Garante a separação por origem e a recuperação de variantes corrompidas mesmo sem rede.
- [resize.test.ts](../../services/frontend/tests/assets/resize.test.ts) — Confere a reamostragem dos dois eixos e a transparência nas bordas coloridas.

### [tests/catalog/](../../services/frontend/tests/catalog/)

- [render.test.ts](../../services/frontend/tests/catalog/render.test.ts) — Verifica a entrega única dos resultados, o cache privado e os links de uma biblioteca com milhares de páginas.

### [tests/content/](../../services/frontend/tests/content/)

- [content.test.ts](../../services/frontend/tests/content/content.test.ts) — Verifica tabelas, fórmulas, valores monetários e escape de marcação, além da hierarquia dos títulos e dos parágrafos, listas e links do texto simples.
- [media.test.ts](../../services/frontend/tests/content/media.test.ts) — Verifica as dimensões das figuras renderizadas, a leitura de mídia do acervo e a preservação das imagens editoriais HTTPS.

### [tests/editor/](../../services/frontend/tests/editor/)

- [archive.test.ts](../../services/frontend/tests/editor/archive.test.ts) — Verifica a importação de acervos legados com os nomes publicados e a rejeição de seções incompatíveis antes de iniciar o envio.
- [import.test.ts](../../services/frontend/tests/editor/import.test.ts) — Interrompe a importação de um ZIP numerado e confere que a retomada reenvia apenas o volume pendente e os seguintes.
- [records.test.ts](../../services/frontend/tests/editor/records.test.ts) — Confere que alterações preservam blocos ricos e metadados de alternativas e que apagar a data de publicação gera um valor nulo explícito.
- [request.test.ts](../../services/frontend/tests/editor/request.test.ts) — Verifica as credenciais usadas pelas operações de escrita do painel e a recusa de redirecionamento na requisição.

### [tests/notebook/](../../services/frontend/tests/notebook/)


#### [tests/notebook/local/](../../services/frontend/tests/notebook/local/)

- [link.test.ts](../../services/frontend/tests/notebook/local/link.test.ts) — Verifica que a desconexão impede restaurar a frase de sincronização legada e conserva os demais dados no IndexedDB.
- [ownership.test.ts](../../services/frontend/tests/notebook/local/ownership.test.ts) — Verifica a recuperação do caderno de cada proprietário e bloqueia a gravação por uma aba com o proprietário desatualizado.

#### [tests/notebook/offline/](../../services/frontend/tests/notebook/offline/)

- [catalog.test.ts](../../services/frontend/tests/notebook/offline/catalog.test.ts) — Confirma que a biblioteca continua a mostrar os materiais do aparelho quando o catálogo remoto falha.
- [legacy.test.ts](../../services/frontend/tests/notebook/offline/legacy.test.ts) — Verifica a migração de pacotes legados completos e a remoção da mídia armazenada nas duas bases locais.
- [policy.test.ts](../../services/frontend/tests/notebook/offline/policy.test.ts) — Confere as rotas por aula, a lista de recursos públicos permitidos e o download das imagens das alternativas sem duplicação nem credenciais editoriais.

#### [tests/notebook/vault/](../../services/frontend/tests/notebook/vault/)

- [batches.test.ts](../../services/frontend/tests/notebook/vault/batches.test.ts) — Verifica o limite de quantidade e de bytes de cada lote de registros depois da cifragem.
- [identity.test.ts](../../services/frontend/tests/notebook/vault/identity.test.ts) — Confere a compatibilidade entre formatos da frase do cofre, a decifragem e a rejeição de frases ou identificadores alterados.
- [transport.test.ts](../../services/frontend/tests/notebook/vault/transport.test.ts) — Inspeciona a requisição de vínculo para confirmar o uso do token derivado, a omissão de cookies e a recusa de redirecionamento.

### [tests/practice/](../../services/frontend/tests/practice/)

- [answers.test.ts](../../services/frontend/tests/practice/answers.test.ts) — Testa alternativas simples e compostas, somatória, autoavaliação discursiva e o registro de questões anuladas ou contestadas.
- [booklet.test.ts](../../services/frontend/tests/practice/booklet.test.ts) — Renderiza uma questão da lista de um caderno e verifica se o link de resolução conserva a variante escolhida.
- [routing.test.ts](../../services/frontend/tests/practice/routing.test.ts) — Confere a tradução dos filtros, a paginação das questões e a seleção da variante de um caderno ao entrar pela instituição e pelo ano.
- [simulation.test.ts](../../services/frontend/tests/practice/simulation.test.ts) — Verifica a soma do tempo de visitas a uma questão, o encerramento por prazo e a recuperação da sessão por caderno na mesma aba.

### [tests/search/](../../services/frontend/tests/search/)

- [query.test.ts](../../services/frontend/tests/search/query.test.ts) — Verifica destinos distintos para resultados de mesmo título e a apresentação de créditos e fórmulas dentro do link de uma questão.

### [tests/study/](../../services/frontend/tests/study/)


#### [tests/study/catalog/](../../services/frontend/tests/study/catalog/)

- [request.test.ts](../../services/frontend/tests/study/catalog/request.test.ts) — Confere os parâmetros enviados à API, os caminhos antigos e atuais de estratégia e o tratamento de falhas e segmentos excedentes.

#### [tests/study/reader/](../../services/frontend/tests/study/reader/)

- [content.test.ts](../../services/frontend/tests/study/reader/content.test.ts) — Verifica a separação entre teoria, exemplos e prática, a preservação de fórmulas e resumos e as etapas de divisão sintética.
- [contents.test.ts](../../services/frontend/tests/study/reader/contents.test.ts) — Confere os destinos, os níveis, a ordem e a abertura do sumário nos modos da aula.
- [sequence.test.ts](../../services/frontend/tests/study/reader/sequence.test.ts) — Confere o retorno à coleção, os destinos vizinhos, a posição no curso e a introdução à unidade.

#### [tests/study/training/](../../services/frontend/tests/study/training/)

- [state.test.ts](../../services/frontend/tests/study/training/state.test.ts) — Confere o limite de chances, o efeito de uma conclusão inédita e a preservação dos números e destinos das atividades agrupadas na etapa.

### [tests/identity/](../../services/frontend/tests/identity/)

- [gate.test.ts](../../services/frontend/tests/identity/gate.test.ts) — Confere as políticas de SSR, as rotas e os recursos restritos, o retorno seguro à prova e o isolamento dos cookies.

- [password.test.ts](../../services/frontend/tests/identity/password.test.ts) — Confere o tamanho de senha em caracteres Unicode e bytes e as orientações do campo de nova senha.
- [recovery.test.ts](../../services/frontend/tests/identity/recovery.test.ts) — Confere que a consulta usa o token apenas no corpo do POST e rejeita métodos desconhecidos ou passkeys sem desafio.

### [tests/worker/](../../services/frontend/tests/worker/)

- [notices.test.ts](../../services/frontend/tests/worker/notices.test.ts) — Verifica que os avisos públicos chegam ao binding de arquivos sem depender da autenticação e que o build inclui os avisos ausentes nos pacotes de ícones e fórmulas.
- [privacy.test.ts](../../services/frontend/tests/worker/privacy.test.ts) — Inspeciona os cookies encaminhados durante a renderização no servidor e limita o envio da sessão editorial ao painel.
- [requests.ts](../../services/frontend/tests/worker/requests.ts) — Fornece requisições com marcadores aleatórios e serviços simulados com falha para os testes de privacidade e de monitoramento do Worker.
- [runtime.test.ts](../../services/frontend/tests/worker/runtime.test.ts) — Testa a ativação explícita do monitoramento, a omissão de dados da requisição nos logs e o tratamento de erros de proxy, arquivos e renderização.
