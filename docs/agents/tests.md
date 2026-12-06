# Testes de sistema

A suíte reúne testes de navegador, verificações da infraestrutura e comparações com a plataforma publicada. Para executar uma área específica, consulte o [guia de verificação](../guides/verification.md).

## tests/

- [biome.json](../../tests/biome.json) — Define as regras de formatação, análise estática e organização dos imports aplicadas à suíte.
- [bun.lock](../../tests/bun.lock) — Fixa as versões e a integridade das dependências que o Bun instala para os testes.
- [package.json](../../tests/package.json) — Declara Playwright, TypeScript e as bibliotecas de comparação de imagens. Expõe os comandos de instalação do Chromium e execução dos testes de navegador.
- [playwright.config.ts](../../tests/playwright.config.ts) — Configura os projetos de celular e computador, o servidor local, os rastros de falha e as imagens de referência.
- [tsconfig.json](../../tests/tsconfig.json) — Habilita a checagem estrita da suíte e resolve os atalhos de importação para os testes e os scripts do projeto.
- **suites/**

  - **appearance/**

    - **approved/**

      - [index.ts](../../tests/suites/appearance/approved/index.ts) — Mantém o raster bruto, as diferenças esperadas do rodapé e as divergências residuais da página.
      - [stamp.ts](../../tests/suites/appearance/approved/stamp.ts) — Confere a orientação publicada e as dimensões do selo do caderno na página inicial.
      - [attribution.ts](../../tests/suites/appearance/approved/attribution.ts) — Cruza as coordenadas dos mapas brutos e normalizados para medir o efeito da retirada do rodapé.
      - [candidate.ts](../../tests/suites/appearance/approved/candidate.ts) — Reutiliza o quadro estático da candidata na segunda comparação do rodapé, com limite de memória.
      - [footer.ts](../../tests/suites/appearance/approved/footer.ts) — Identifica o rodapé global legado e restaura seu estilo e a rolagem depois da medição.
    - **archives/**
      - [scope.ts](../../tests/suites/appearance/archives/scope.ts) — Identifica os controles redesenhados de provas e compara os campos e os resultados no fluxo comum.


      - [reflow.spec.ts](../../tests/suites/appearance/archives/reflow.spec.ts) — Altera o tamanho do seletor, a posição da lista e um pixel do caderno para conferir o limite da comparação.
      - [index.ts](../../tests/suites/appearance/archives/index.ts) — Expõe o recorte intencional da comparação histórica da página de provas.
    - **boards/**

      - [index.ts](../../tests/suites/appearance/boards/index.ts) — Identifica os controles do filtro de instituições pelos grupos, nomes e destinos das duas versões, prevê a seleção depois de cada gesto e abre o mesmo resultado na outra origem.
      - [interaction.spec.ts](../../tests/suites/appearance/boards/interaction.spec.ts) — Confere em duas origens locais a passagem do ponteiro, a seleção múltipla, o envio da busca digitada, a limpeza e a reprodução do gesto. Acusa resultados divergentes fora do filtro e marcações incompatíveis com a URL.
    - **capture/**

      - [index.ts](../../tests/suites/appearance/capture/index.ts) — Expõe a comparação dirigida de regiões renderizadas.
      - **compare/**

        - [index.ts](../../tests/suites/appearance/capture/compare/index.ts) — Prepara as regiões pareadas, verifica o conteúdo esperado e solicita a comparação das capturas.
        - [images.ts](../../tests/suites/appearance/capture/compare/images.ts) — Compara raster exato, estilos pintados e diferenças perceptuais e relaciona suas evidências.
        - [pair.ts](../../tests/suites/appearance/capture/compare/pair.ts) — Executa a preparação e a captura em paralelo e identifica a origem de falhas.
      - **dom/**

        - [index.ts](../../tests/suites/appearance/capture/dom/index.ts) — Obtém a geometria da região no documento, seus estilos computados e a visibilidade de texto ou desenho.
        - [text.ts](../../tests/suites/appearance/capture/dom/text.ts) — Extrai texto dos nós visíveis, recupera espaços entre linhas e normaliza a grafia para comparação.
      - **frame/**

        - [index.ts](../../tests/suites/appearance/capture/frame/index.ts) — Reúne as operações de preparar a região, capturar o recorte e comparar sua estrutura e seus pixels.
        - [alignment.ts](../../tests/suites/appearance/capture/frame/alignment.ts) — Alinha o documento ou o popover fixo à grade de pixels e verifica a geometria antes e depois da restauração.
        - [pixels.ts](../../tests/suites/appearance/capture/frame/pixels.ts) — Compara as cores dos recortes em PNG e trata a suavização de bordas em coordenadas fracionárias.
        - [region.ts](../../tests/suites/appearance/capture/frame/region.ts) — Localiza uma única região visível, valida seu conteúdo, calcula o retângulo de captura e sinaliza imagens vazias ou cortadas, preservando os pixels capturados.
        - [semantics.ts](../../tests/suites/appearance/capture/frame/semantics.ts) — Compara os papéis de acessibilidade, seus estados, o texto, as dimensões e, quando exigida, a posição horizontal.
    - **catalog/**

      - [index.ts](../../tests/suites/appearance/catalog/index.ts) — Combina casos de estudo e prática descobertos na API e define o formato de uma página, das regiões e do texto esperado.
      - **fields/**

        - [index.ts](../../tests/suites/appearance/catalog/fields/index.ts) — Expõe as funções que os seletores de casos usam para ler campos do catálogo público.
        - [values.ts](../../tests/suites/appearance/catalog/fields/values.ts) — Converte respostas desconhecidas em registros ou listas e valida textos obrigatórios e identificadores de URL.
      - **practice/**

        - [exams.ts](../../tests/suites/appearance/catalog/practice/exams.ts) — Seleciona um caderno por banca, confere os dados de sua edição e identifica as regiões da listagem e da prova.
        - [index.ts](../../tests/suites/appearance/catalog/practice/index.ts) — Escolhe bancas com provas disponíveis e reúne as páginas de provas, questões e redações para comparação.
        - [practice.test.ts](../../tests/suites/appearance/catalog/practice/practice.test.ts) — Verifica a descoberta de materiais em duas bancas e as falhas quando o catálogo ignora o filtro ou carece de conteúdo.
        - [reading.ts](../../tests/suites/appearance/catalog/practice/reading.ts) — Vincula questões ao caderno correto, evita rotas repetidas e seleciona trechos de enunciado para comparar.
        - [writing.ts](../../tests/suites/appearance/catalog/practice/writing.ts) — Seleciona propostas de redação publicadas com texto de apoio e identifica o título e o trecho que a página deve exibir.
      - **study/**

        - [course.ts](../../tests/suites/appearance/catalog/study/course.ts) — Escolhe um curso publicado da área solicitada e identifica no roteiro uma etapa com aula disponível.
        - [index.ts](../../tests/suites/appearance/catalog/study/index.ts) — Monta casos de curso e leitura nas áreas de linguagens, ciências humanas e ciências da natureza.
        - [material.ts](../../tests/suites/appearance/catalog/study/material.ts) — Confere a identidade da aula e extrai título, capítulo e palavras iniciais de um parágrafo do acervo.
        - [study.test.ts](../../tests/suites/appearance/catalog/study/study.test.ts) — Testa a descoberta das três áreas e a rejeição de caminhos externos, aulas de outro curso ou materiais incompletos.
    - **hosting/**

      - [index.ts](../../tests/suites/appearance/hosting/index.ts) — Inicia o candidato com a mesma superfície anônima, usando o catálogo remoto permitido no modo aberto e Workers com D1 local no modo restrito.
      - **artwork/**
        - [index.ts](../../tests/suites/appearance/hosting/artwork/index.ts) — Resolve no disco as ilustrações permitidas e confere o resumo SHA-256 do catálogo antes de atender o navegador.
        - [policy.spec.ts](../../tests/suites/appearance/hosting/artwork/policy.spec.ts) — Confere a imagem recebida e o bloqueio de origens e ativos desconhecidos nos modos público e descartável.
      - **catalog/**

        - [catalog.test.ts](../../tests/suites/appearance/hosting/catalog/catalog.test.ts) — Testa a adaptação dos dois contratos públicos e o bloqueio de métodos de escrita, rotas privadas e imagens alheias ao acervo.
        - [catalog.ts](../../tests/suites/appearance/hosting/catalog/catalog.ts) — Atende o binding de API do frontend em teste, identifica a versão publicada do contrato e encaminha somente leituras permitidas.
        - [index.ts](../../tests/suites/appearance/hosting/catalog/index.ts) — Exporta o catálogo público usado pelo Worker candidato durante a comparação.
      - **policy/**

        - [gate.ts](../../tests/suites/appearance/hosting/policy/gate.ts) — Confere a recusa do catálogo e do contrato OpenAPI e a navegação da biblioteca para o Início.
        - [index.ts](../../tests/suites/appearance/hosting/policy/index.ts) — Expõe os auxiliares para ler a política publicada e conferir a recusa do acesso anônimo.
        - [policy.test.ts](../../tests/suites/appearance/hosting/policy/policy.test.ts) — Exercita os modos aberto e restrito, a compatibilidade com a API anterior e respostas inconsistentes.
        - [session.ts](../../tests/suites/appearance/hosting/policy/session.ts) — Consulta a política por GET anônimo, sem seguir redirecionamentos.
      - **replicas/**

        - [candidate.ts](../../tests/suites/appearance/hosting/replicas/candidate.ts) — Inicia a candidata isolada e carrega os dados fictícios de acesso.
        - [index.ts](../../tests/suites/appearance/hosting/replicas/index.ts) — Prepara réplicas históricas e candidatas com origens de loopback e estado novo.
        - [isolation.test.ts](../../tests/suites/appearance/hosting/replicas/isolation.test.ts) — Confere origens, cópias independentes do D1 e R2 e limites de leitura da sessão pública.
        - [legacy.ts](../../tests/suites/appearance/hosting/replicas/legacy.ts) — Carrega os artefatos, as migrações e o acervo da revisão histórica numa instalação local.
        - [snapshot.ts](../../tests/suites/appearance/hosting/replicas/snapshot.ts) — Semeia o acervo uma vez, fecha o Worker e clona seu armazenamento para cada visita isolada.

      - **resources/**

        - [contract.ts](../../tests/suites/appearance/hosting/resources/contract.ts) — Reconhece caminhos públicos em inglês e português e monta a URL correspondente à versão de API em produção.
        - [index.ts](../../tests/suites/appearance/hosting/resources/index.ts) — Reúne o contrato público, a origem de referência e o transporte que consulta os recursos autorizados.
        - [media.ts](../../tests/suites/appearance/hosting/resources/media.ts) — Registra as imagens identificadas no conteúdo publicado e permite que o comparador solicite as mídias correspondentes.
        - [query.ts](../../tests/suites/appearance/hosting/resources/query.ts) — Valida os filtros permitidos para cada recurso e traduz os nomes de parâmetros entre versões da API.
        - [transport.ts](../../tests/suites/appearance/hosting/resources/transport.ts) — Carrega arquivos e respostas da API, reutiliza leituras e descobre imagens a partir dos documentos JSON retornados.
    - **credits/**
      - [index.ts](../../tests/suites/appearance/credits/index.ts) — Reproduz a atribuição das ilustrações após a última pergunta e restaura a referência após a captura.
      - [links.ts](../../tests/suites/appearance/credits/links.ts) — Define os dois destinos publicados e o desenho responsivo dos créditos.
      - [links.spec.ts](../../tests/suites/appearance/credits/links.spec.ts) — Verifica que um pixel alterado dentro de um crédito continua reprovando a comparação da página.

    - **curves/**

      - [index.ts](../../tests/suites/appearance/curves/index.ts) — Expõe a comparação de trajetórias visuais.
      - [comparison.ts](../../tests/suites/appearance/curves/comparison.ts) — Compara direção, duração e fases do movimento e distingue elementos irmãos.
      - [intervals.ts](../../tests/suites/appearance/curves/intervals.ts) — Compara as amostras coincidentes e delimita os valores nos horários observados por apenas um lado.
      - [intervals.test.ts](../../tests/suites/appearance/curves/intervals.test.ts) — Rejeita alterações medidas e valores fora da faixa sem pressupor progressão linear entre quadros.
    - **footer/**

      - [index.ts](../../tests/suites/appearance/footer/index.ts) — Reconhece exclusivamente a diferença de cor de Comentários causada pela remoção do rodapé móvel.
      - [capture.ts](../../tests/suites/appearance/footer/capture.ts) — Mede o ponteiro antes do clique e os limites de rolagem e do painel após o recolhimento.
      - [geometry.ts](../../tests/suites/appearance/footer/geometry.ts) — Confere se devolver o espaço medido do rodapé manteria o controle sob o ponteiro.
      - [palette.ts](../../tests/suites/appearance/footer/palette.ts) — Compara as cores reais do controle aberto e fechado em repouso e sob o ponteiro.
      - [footer.test.ts](../../tests/suites/appearance/footer/footer.test.ts) — Rejeita regressões de cor ou geometria independentes do rodapé e movimentos de outros componentes.

    - **footage/**

      - [index.ts](../../tests/suites/appearance/footage/index.ts) — Expõe a captura e a comparação dos pixels pintados durante as interações.
      - [canvas.spec.ts](../../tests/suites/appearance/footage/canvas.spec.ts) — Detecta um único pixel que muda no meio da animação e volta ao estado original.
      - [frames.ts](../../tests/suites/appearance/footage/frames.ts) — Pareia os instantes realmente observados, separa exposições incertas e localiza o quadro mais divergente.
      - [delta.ts](../../tests/suites/appearance/footage/delta.ts) — Mede diferenças de variação em cada canal RGBA e localiza a área e os instantes afetados.
      - [comparison.ts](../../tests/suites/appearance/footage/comparison.ts) — Compara instantes comuns, assinala os que não têm par e guarda as evidências da fase divergente.
    - **compositor/**

      - [index.ts](../../tests/suites/appearance/compositor/index.ts) — Expõe a criação de páginas com compositor controlado.
      - [target.ts](../../tests/suites/appearance/compositor/target.ts) — Prepara uma página do Chromium Headless Shell para emitir quadros por comando.
      - [controller.ts](../../tests/suites/appearance/compositor/controller.ts) — Coordena o relógio e os quadros do documento de saída.
      - [fixture.ts](../../tests/suites/appearance/compositor/fixture.ts) — Dá ao Chromium uma navegação real com um desenho de um pixel entre quadros.
      - [departure.spec.ts](../../tests/suites/appearance/compositor/departure.spec.ts) — Confere um único pixel transitório antes de uma navegação real com o compositor controlado.

    - **recording/**

      - [index.ts](../../tests/suites/appearance/recording/index.ts) — Expõe a leitura e o armazenamento das capturas temporais.
      - [archive.test.ts](../../tests/suites/appearance/recording/archive.test.ts) — Confere o compartilhamento simultâneo de imagens e o limite após retomar uma execução.
      - [camera.ts](../../tests/suites/appearance/recording/camera.ts) — Registra PNGs do compositor nos instantes do relógio controlado.
      - [archive.ts](../../tests/suites/appearance/recording/archive.ts) — Compartilha imagens idênticas pelo conteúdo e limita os PNGs por execução, inclusive ao retomar uma exploração interrompida.
    - **movement/**

      - [index.ts](../../tests/suites/appearance/movement/index.ts) — Sincroniza o relógio das duas implementações com ações de navegador e coleta as trajetórias.
      - [compositor.ts](../../tests/suites/appearance/movement/compositor.ts) — Controla os efeitos nativos que o Chromium executa no conteúdo de elementos expansíveis e em shadow DOM.
      - [probe.spec.ts](../../tests/suites/appearance/movement/probe.spec.ts) — Detecta animações ausentes ou alteradas em um painel irmão, em um elemento criado por JavaScript e no conteúdo nativo de details.
      - [values.ts](../../tests/suites/appearance/movement/values.ts) — Define o formato das amostras e as tolerâncias por propriedade visual.
    - **paint/**

      - [index.ts](../../tests/suites/appearance/paint/index.ts) — Expõe a leitura dos valores que o navegador efetivamente pinta.
      - [compare.ts](../../tests/suites/appearance/paint/compare.ts) — Relaciona tintas por elemento e posição e relata diferenças acompanhadas de mudança no recorte rasterizado.
      - [dependencies.ts](../../tests/suites/appearance/paint/dependencies.ts) — Relaciona variáveis CSS às propriedades que as consomem nas folhas de estilo e no próprio elemento.
      - [style.ts](../../tests/suites/appearance/paint/style.ts) — Converte transformações, dimensões e cores computadas em valores comparáveis.
      - [surface.ts](../../tests/suites/appearance/paint/surface.ts) — Observa cores efetivas de descendentes, pseudoelementos e formas SVG no Chromium.
    - **passage/**

      - [index.ts](../../tests/suites/appearance/passage/index.ts) — Expõe a observação de uma navegação entre documentos ou feita pelo roteador.
      - [departure.ts](../../tests/suites/appearance/passage/departure.ts) — Limita a espera pelos quadros do documento de saída enquanto a requisição está retida.
      - [observer.ts](../../tests/suites/appearance/passage/observer.ts) — Identifica a rota selecionada e mede as amostras do documento antes de ele ser substituído.
      - [navigation.spec.ts](../../tests/suites/appearance/passage/navigation.spec.ts) — Reproduz a mesma navegação por roteador e por troca de documento e compara as duas fases.
      - [requests.ts](../../tests/suites/appearance/passage/requests.ts) — Segura requisições de navegação e aguarda a resposta e o DOM do novo documento antes de medir a chegada.
    - **playback/**

      - [index.ts](../../tests/suites/appearance/playback/index.ts) — Expõe o relógio e a captura de quadros usados pelo comparador temporal.
      - [clock.ts](../../tests/suites/appearance/playback/clock.ts) — Instala os instrumentos do navegador e coordena o relógio das páginas da mesma origem.
      - [clock.spec.ts](../../tests/suites/appearance/playback/clock.spec.ts) — Verifica a retomada das amostras diante de relógios divergentes na navegação.
      - [sequence.spec.ts](../../tests/suites/appearance/playback/sequence.spec.ts) — Compara efeitos encadeados e atrasos de CSS e detecta diferenças na hora de início do segundo efeito.
      - [sample.ts](../../tests/suites/appearance/playback/sample.ts) — Posiciona as animações nos instantes definidos e coleta os valores visuais de cada documento.
    - **raster/**

      - [index.ts](../../tests/suites/appearance/raster/index.ts) — Expõe a comparação exata de capturas e da página inteira.
      - [measure.ts](../../tests/suites/appearance/raster/measure.ts) — Conta mudanças em RGBA e pinta a extensão, a severidade e os pixels sem par no mapa.
      - [page.ts](../../tests/suites/appearance/raster/page.ts) — Compara as faixas do documento e agrega seus mapas e coordenadas.
      - [report.ts](../../tests/suites/appearance/raster/report.ts) — Define as métricas e a paleta, agrega as faixas alteradas e formata o diagnóstico.
      - [tile.ts](../../tests/suites/appearance/raster/tile.ts) — Aguarda fontes e imagens preguiçosas, captura faixas com memória limitada e grava os mapas alterados.
    - **parity/**

      - [index.ts](../../tests/suites/appearance/parity/index.ts) — Executa a paridade com produção em duas larguras e registra se o relatório cobre o acervo público ou a capa de uma instalação restrita.
      - **checks/**

        - [capture.spec.ts](../../tests/suites/appearance/parity/checks/capture.spec.ts) — Testa o detector de alterações de texto, estilo e acessibilidade, além da rejeição de regiões ausentes, ambíguas ou vazias.
        - [colors.spec.ts](../../tests/suites/appearance/parity/checks/colors.spec.ts) — Confere diferenças sutis em cores de texto, bordas, foco, hover, gradientes, pseudoelementos e SVG, além do alinhamento fracionário.
        - [states.spec.ts](../../tests/suites/appearance/parity/checks/states.spec.ts) — Compara o sumário aberto, verifica a restauração da geometria e detecta texto alterado dentro do popover.
        - [surface.ts](../../tests/suites/appearance/parity/checks/surface.ts) — Abre páginas locais simuladas com um controle de dimensões conhecidas para os testes do comparador.
      - **diagnostics/**

        - [index.ts](../../tests/suites/appearance/parity/diagnostics/index.ts) — Pinta um pixel sintético para as regressões raster.
        - [footer.spec.ts](../../tests/suites/appearance/parity/diagnostics/footer.spec.ts) — Aprova a remoção isolada do rodapé e rejeita um único pixel residual.
        - [institutions.spec.ts](../../tests/suites/appearance/parity/diagnostics/institutions.spec.ts) — Confere o reconhecimento da troca de papel e da legenda sem esconder cor incorreta nem pintura fora do grupo.
        - [stamp.spec.ts](../../tests/suites/appearance/parity/diagnostics/stamp.spec.ts) — Confere a orientação aprovada do selo e detecta alterações de cor dentro dele.
        - [raster.spec.ts](../../tests/suites/appearance/parity/diagnostics/raster.spec.ts) — Detecta uma alteração de um canal em canvas dentro da região e abaixo da dobra, além de conferir um pixel alfa.
      - **exploration/**

        - [actions.ts](../../tests/suites/appearance/parity/exploration/actions.ts) — Identifica gestos aplicáveis a cada controle, percorre as opções dos seletores e executa as ações de teclado ou ponteiro.
        - [contract.ts](../../tests/suites/appearance/parity/exploration/contract.ts) — Define caminhos reproduzíveis, limites de execução, observadores e os resultados serializados de cada interação.
        - [index.ts](../../tests/suites/appearance/parity/exploration/index.ts) — Coordena a exploração por estados, as restrições de rede, o orçamento e a retomada de sessões.
        - [queue.ts](../../tests/suites/appearance/parity/exploration/queue.ts) — Agenda as interações pareadas e exclusivas, mede seus efeitos e registra os novos destinos, janelas e retornos.
        - [state.ts](../../tests/suites/appearance/parity/exploration/state.ts) — Reconstrói o caminho de cada sessão e identifica estados pela rota, pelos controles expostos e pela apresentação renderizada.
      - **geometry/**

        - [index.ts](../../tests/suites/appearance/parity/geometry/index.ts) — Compara a composição, a janela capturada e as faixas da página depois de cada ação explorada.
        - [anchors.ts](../../tests/suites/appearance/parity/geometry/anchors.ts) — Identifica componentes semânticos visíveis, dimensões, foco e vizinhos na árvore.
        - [compare.ts](../../tests/suites/appearance/parity/geometry/compare.ts) — Relaciona os componentes equivalentes e detecta alteração de presença, dimensão ou foco.
        - [gaps.ts](../../tests/suites/appearance/parity/geometry/gaps.ts) — Compara espaçamentos e as faixas pintadas entre componentes vizinhos.
        - [geometry.spec.ts](../../tests/suites/appearance/parity/geometry/geometry.spec.ts) — Detecta uma divisão ausente mesmo quando a diferença ocupa menos de 1% da janela.
      - **institutions/**
        - [palette.ts](../../tests/suites/appearance/parity/institutions/palette.ts) — Confere a cor, a forma e a marca de seleção de cada instituição.
        - [snapshot.ts](../../tests/suites/appearance/parity/institutions/snapshot.ts) — Compara os pixels do painel com a revisão publicada e identifica a repintura observada após rolagem.

        - [index.ts](../../tests/suites/appearance/parity/institutions/index.ts) — Confere a lista, os identificadores, a seleção e a aparência dos controles de instituições nas duas versões.
        - [observation.ts](../../tests/suites/appearance/parity/institutions/observation.ts) — Lê a legenda, as opções e as caixas visíveis de cada grupo.
        - [report.ts](../../tests/suites/appearance/parity/institutions/report.ts) — Identifica mudanças esperadas de papel e legenda após a validação, preservando divergências de pixels.
      - **layout/**

        - [index.ts](../../tests/suites/appearance/parity/layout/index.ts) — Executa as medições de layout por pares em ambas as origens.
        - [cases.ts](../../tests/suites/appearance/parity/layout/cases.ts) — Registra os pares de componentes e as divisórias do leitor, caderno, cursos e listagens.
        - [distance.ts](../../tests/suites/appearance/parity/layout/distance.ts) — Mede a distância vertical entre as bordas de dois componentes explícitos.
        - [divider.ts](../../tests/suites/appearance/parity/layout/divider.ts) — Compara a cor, a espessura e a posição da divisória em uma faixa pintada.
        - [measure.spec.ts](../../tests/suites/appearance/parity/layout/measure.spec.ts) — Confere deslocamento relativo e equivalência entre divisórias desenhadas em CSS.
      - **continuation/**

        - [index.ts](../../tests/suites/appearance/parity/continuation/index.ts) — Expõe a retomada automática da travessia por fatias.
        - [frontier.ts](../../tests/suites/appearance/parity/continuation/frontier.ts) — Conta ações já planejadas, visitas ainda sem inventário e regressões acumuladas em cada checkpoint.
        - [slices.ts](../../tests/suites/appearance/parity/continuation/slices.ts) — Retoma a fila mesmo após diferenças e conserva as falhas das fatias anteriores. Informa o limite de tempo ou a ausência de avanço no checkpoint.
        - [slices.test.ts](../../tests/suites/appearance/parity/continuation/slices.test.ts) — Confere retomada em duas fatias, divergência real, falta de equivalente e prazo operacional.

      - **discovery/**

        - [controls.spec.ts](../../tests/suites/appearance/parity/discovery/controls.spec.ts) — Testa a descoberta após abrir um painel, os controles em shadow DOM e frames, as duplicatas e as opções inacessíveis.
        - [description.ts](../../tests/suites/appearance/parity/discovery/description.ts) — Lê o contexto, destino público e estado do controle, preservando o conteúdo digitado em campos livres.
        - [index.ts](../../tests/suites/appearance/parity/discovery/index.ts) — Expõe `discover(page)` para localizar controles no documento e em frames visíveis da mesma origem, e `pairControls(reference, candidate)` para comparar dois inventários.
        - [pairing.ts](../../tests/suites/appearance/parity/discovery/pairing.ts) — Pareia controles por ação, nome, função e contexto e identifica mudanças, controles novos e ausências.
        - [scan.ts](../../tests/suites/appearance/parity/discovery/scan.ts) — Percorre elementos visíveis e árvores shadow abertas, detecta controles e consulta os eventos registrados no Chromium sem executar os handlers.
      - **motion/**

        - [index.ts](../../tests/suites/appearance/parity/motion/index.ts) — Compara ações nos dois sentidos com movimento normal e reduzido, em cada dispositivo.
        - [availability.ts](../../tests/suites/appearance/parity/motion/availability.ts) — Sinaliza páginas de erro da aplicação e arquiva a imagem quando disponível.
        - [availability.spec.ts](../../tests/suites/appearance/parity/motion/availability.spec.ts) — Confere a indisponibilidade da página acompanhada de HTTP 200 e de uma captura.
      - [action.ts](../../tests/suites/appearance/parity/motion/action.ts) — Prepara a página, escolhe o controle visível e executa a interação de ida e volta.
        - [cases.ts](../../tests/suites/appearance/parity/motion/cases.ts) — Relaciona os controles do início, das aulas, do banco de questões e da navegação que recebem medições dirigidas.
      - **partition/**

        - [index.ts](../../tests/suites/appearance/parity/partition/index.ts) — Expõe a seleção das partes dirigidas do workflow.
        - [cases.ts](../../tests/suites/appearance/parity/partition/cases.ts) — Reúne as verificações de regiões e movimento por dispositivo, origem e escopo de acesso.
        - [inventory.test.ts](../../tests/suites/appearance/parity/partition/inventory.test.ts) — Confere que as partes repartem toda a cobertura e que uma parte inválida ou vazia é identificada.
        - [manifest.ts](../../tests/suites/appearance/parity/partition/manifest.ts) — Confere a cobertura combinada dos casos, a ausência de duplicatas e a consistência do catálogo entre runners.
        - [slice.ts](../../tests/suites/appearance/parity/partition/slice.ts) — Ordena casos por custo estimado e distribui cada um em uma única parte.

      - **run/**

        - [board.ts](../../tests/suites/appearance/parity/run/board.ts) — Confere nome, destino, foco e dimensões da banca selecionada no painel remodelado.
        - [device.ts](../../tests/suites/appearance/parity/run/device.ts) — Abre as sessões de referência e da candidata em uma largura, percorre os casos e identifica os resultados por tela e dispositivo.
        - [index.ts](../../tests/suites/appearance/parity/run/index.ts) — Expõe o executor de casos por dispositivo.
        - [page.ts](../../tests/suites/appearance/parity/run/page.ts) — Valida a navegação nas duas sessões, aguarda os controles iniciais e as fontes e compara as regiões e a pintura da página estática inteira.
      - **selection/**

        - [index.ts](../../tests/suites/appearance/parity/selection/index.ts) — Reúne as rotas e todas as regiões públicas para a comparação.
        - [regions.ts](../../tests/suites/appearance/parity/selection/regions.ts) — Define os seletores e os nomes das regiões permanentes e das regiões de conteúdo de cada tela.
        - [selection.test.ts](../../tests/suites/appearance/parity/selection/selection.test.ts) — Confere rotas, regiões e seletores do inventário completo, incluindo páginas modificadas.
      - **states/**

        - [index.ts](../../tests/suites/appearance/parity/states/index.ts) — Monta os estados internos fixos e os descobertos no acervo e aguarda cada estado nas duas origens.
        - [action.ts](../../tests/suites/appearance/parity/states/action.ts) — Executa ações de teclado, ponteiro, formulário, navegação e verificação dos valores.
        - [catalog.ts](../../tests/suites/appearance/parity/states/catalog.ts) — Abre filtros, etapas, resoluções e comentários de itens públicos.
        - [platform.ts](../../tests/suites/appearance/parity/states/platform.ts) — Confere as perguntas frequentes, o foco de busca e caderno e o hover da capa.
        - [reading.ts](../../tests/suites/appearance/parity/states/reading.ts) — Exercita os controles internos de leitura e, em loopback, persiste e reabre uma anotação descartável.
      - **scheduling/**

        - [index.ts](../../tests/suites/appearance/parity/scheduling/index.ts) — Ordena o menu de cada estado levando em conta os controles e as modalidades já exercitados, inclusive em outras rotas.
        - [priority.test.ts](../../tests/suites/appearance/parity/scheduling/priority.test.ts) — Confere a prioridade de uma ação de conteúdo diante do mesmo link de navegação e preserva as opções que ainda aguardam execução.
      - **settling/**

        - [index.ts](../../tests/suites/appearance/parity/settling/index.ts) — Aguarda a atividade inicial da rede e repete a descoberta quando a hidratação altera a apresentação durante a leitura dos controles.
        - [signature.ts](../../tests/suites/appearance/parity/settling/signature.ts) — Calcula no navegador a assinatura da estrutura visível, das propriedades visuais e dos valores dos campos.
        - [settling.spec.ts](../../tests/suites/appearance/parity/settling/settling.spec.ts) — Introduz um botão durante a descoberta e exige que o inventário e a assinatura representem o mesmo estado final.
      - **session/**

        - [access.ts](../../tests/suites/appearance/parity/session/access.ts) — Decide quais documentos, respostas de API e ativos a sessão pode acessar segundo sua origem, caminho e tipo.
        - [assets.ts](../../tests/suites/appearance/parity/session/assets.ts) — Reconhece recursos estáticos, imagens e os caminhos públicos aceitos pelo manifesto do roteador.
        - [index.ts](../../tests/suites/appearance/parity/session/index.ts) — Cria uma sessão isolada do navegador para cada origem, com armazenamento inicial vazio, movimento reduzido e interceptação de rede.
        - [read.ts](../../tests/suites/appearance/parity/session/read.ts) — Baixa um recurso autorizado, limita redirecionamentos e recompõe os cabeçalhos de resposta usados na sessão.
        - [traffic.ts](../../tests/suites/appearance/parity/session/traffic.ts) — Intercepta requisições do navegador, bloqueia métodos ou recursos não permitidos e reutiliza respostas de arquivos estáticos.
      - **traversal/**

        - [hosts.ts](../../tests/suites/appearance/parity/traversal/hosts.ts) — Abre sessões de leitura pública ou descarta o estado local ao fechar o par.
        - [index.ts](../../tests/suites/appearance/parity/traversal/index.ts) — Executa as etapas, dispositivos e modos de movimento e agrega os resultados.
        - [journeys.ts](../../tests/suites/appearance/parity/traversal/journeys.ts) — Executa as jornadas de conta e simulado da candidata em Workers descartáveis e registra cada resultado por dispositivo.
        - [options.ts](../../tests/suites/appearance/parity/traversal/options.ts) — Define as rotas iniciais, os limites e a revisão de referência da exploração.
        - [report.ts](../../tests/suites/appearance/parity/traversal/report.ts) — Grava resultados e checkpoints e identifica etapas incompletas.

    - **rendering/**

      - [explore.spec.ts](../../tests/suites/appearance/rendering/explore.spec.ts) — Exercita a retomada, a volta no histórico, a descoberta de ramos exclusivos e o bloqueio de gravação pública em duas origens locais.
      - [page.ts](../../tests/suites/appearance/rendering/page.ts) — Observa erros de página e de rede e confere o conteúdo renderizado enquanto percorre a área visível.
      - [routes.spec.ts](../../tests/suites/appearance/rendering/routes.spec.ts) — Executa a verificação de renderização das rotas locais nos dispositivos configurados pelo Playwright.
      - [routes.ts](../../tests/suites/appearance/rendering/routes.ts) — Relaciona as rotas e o conteúdo esperado pelos testes locais de renderização.
    - **shortcuts/**

      - [compact.spec.ts](../../tests/suites/appearance/shortcuts/compact.spec.ts) — Confere o deslocamento aprovado do cabeçalho e rejeita uma cor incorreta no próprio ícone.
      - [index.ts](../../tests/suites/appearance/shortcuts/index.ts) — Reproduz a largura e o ícone aprovados do atalho móvel na referência para medir o deslocamento dos dois controles.
    - **snapshots/**

      - **celular/**

        - [arquivo-todas.png](../../tests/suites/appearance/snapshots/celular/arquivo-todas.png) — Registra a seleção publicada de instituições sem filtro no catálogo de produção para celular.
        - [arquivo-afa.png](../../tests/suites/appearance/snapshots/celular/arquivo-afa.png) — Registra a seleção publicada de instituições com AFA no catálogo de produção para celular.
        - [arquivo-enem.png](../../tests/suites/appearance/snapshots/celular/arquivo-enem.png) — Registra a seleção publicada de instituições com Enem no catálogo de produção para celular.
        - [instituicoes-marcadas.png](../../tests/suites/appearance/snapshots/celular/instituicoes-marcadas.png) — Guarda a aparência publicada do filtro de instituições com mais de uma banca marcada no celular.
        - [instituicoes-muitas.png](../../tests/suites/appearance/snapshots/celular/instituicoes-muitas.png) — Guarda a aparência publicada do filtro de instituições com várias bancas e nomes longos no celular.
        - [instituicoes-nenhuma.png](../../tests/suites/appearance/snapshots/celular/instituicoes-nenhuma.png) — Guarda a aparência publicada do filtro de instituições quando o acervo está vazio no celular.
        - [instituicoes-uma.png](../../tests/suites/appearance/snapshots/celular/instituicoes-uma.png) — Guarda a aparência publicada do filtro de instituições quando há uma única banca no celular.
        - [sincronizar.png](../../tests/suites/appearance/snapshots/celular/sincronizar.png) — Guarda o recorte de referência de 39 × 39 pixels do atalho de sincronização no cabeçalho móvel.
      - **computador/**

        - [arquivo-todas.png](../../tests/suites/appearance/snapshots/computador/arquivo-todas.png) — Registra a seleção publicada de instituições sem filtro no catálogo de produção para computador.
        - [arquivo-afa.png](../../tests/suites/appearance/snapshots/computador/arquivo-afa.png) — Registra a seleção publicada de instituições com AFA no catálogo de produção para computador.
        - [arquivo-enem.png](../../tests/suites/appearance/snapshots/computador/arquivo-enem.png) — Registra a seleção publicada de instituições com Enem no catálogo de produção para computador.
        - [instituicoes-marcadas.png](../../tests/suites/appearance/snapshots/computador/instituicoes-marcadas.png) — Guarda a aparência publicada do filtro de instituições com mais de uma banca marcada no computador.
        - [instituicoes-muitas.png](../../tests/suites/appearance/snapshots/computador/instituicoes-muitas.png) — Guarda a aparência publicada do filtro de instituições com várias bancas e nomes longos no computador.
        - [instituicoes-nenhuma.png](../../tests/suites/appearance/snapshots/computador/instituicoes-nenhuma.png) — Guarda a aparência publicada do filtro de instituições quando o acervo está vazio no computador.
        - [instituicoes-uma.png](../../tests/suites/appearance/snapshots/computador/instituicoes-uma.png) — Guarda a aparência publicada do filtro de instituições quando há uma única banca no computador.
        - [sincronizar.png](../../tests/suites/appearance/snapshots/computador/sincronizar.png) — Guarda o recorte de referência de 209 × 44 pixels do botão de sincronização com ícone e texto no computador.
      - **treinos/**
        - [fracoes-1440-1.png](../../tests/suites/appearance/snapshots/treinos/fracoes-1440-1.png) — Guarda o recorte compacto de Aulas na etapa de Frações em computador.
        - [fracoes-1440-2.png](../../tests/suites/appearance/snapshots/treinos/fracoes-1440-2.png) — Guarda o recorte compacto de Exercícios do Atlas na etapa de Frações em computador.
        - [fracoes-1440-3.png](../../tests/suites/appearance/snapshots/treinos/fracoes-1440-3.png) — Guarda o recorte compacto de Questões de vestibular na etapa de Frações em computador.
        - [fracoes-390-1.png](../../tests/suites/appearance/snapshots/treinos/fracoes-390-1.png) — Guarda o recorte compacto de Aulas na etapa de Frações em celular.
        - [fracoes-390-2.png](../../tests/suites/appearance/snapshots/treinos/fracoes-390-2.png) — Guarda o recorte compacto de Exercícios do Atlas na etapa de Frações em celular.
        - [fracoes-390-3.png](../../tests/suites/appearance/snapshots/treinos/fracoes-390-3.png) — Guarda o recorte compacto de Questões de vestibular na etapa de Frações em celular.
        - [porcentagens-1440-1.png](../../tests/suites/appearance/snapshots/treinos/porcentagens-1440-1.png) — Guarda o recorte compacto de Aulas na etapa de Porcentagens em computador.
        - [porcentagens-1440-2.png](../../tests/suites/appearance/snapshots/treinos/porcentagens-1440-2.png) — Guarda o recorte compacto de Exercícios do Atlas na etapa de Porcentagens em computador.
        - [porcentagens-1440-3.png](../../tests/suites/appearance/snapshots/treinos/porcentagens-1440-3.png) — Guarda o recorte compacto de Questões de vestibular na etapa de Porcentagens em computador.
        - [porcentagens-390-1.png](../../tests/suites/appearance/snapshots/treinos/porcentagens-390-1.png) — Guarda o recorte compacto de Aulas na etapa de Porcentagens em celular.
        - [porcentagens-390-2.png](../../tests/suites/appearance/snapshots/treinos/porcentagens-390-2.png) — Guarda o recorte compacto de Exercícios do Atlas na etapa de Porcentagens em celular.
        - [porcentagens-390-3.png](../../tests/suites/appearance/snapshots/treinos/porcentagens-390-3.png) — Guarda o recorte compacto de Questões de vestibular na etapa de Porcentagens em celular.

    - **timeline/**

      - [index.ts](../../tests/suites/appearance/timeline/index.ts) — Expõe os instrumentos que o Playwright instala no documento observado.
      - [effects.ts](../../tests/suites/appearance/timeline/effects.ts) — Localiza os efeitos nativos e os posiciona no instante de cada medição.
      - [observations.ts](../../tests/suites/appearance/timeline/observations.ts) — Registra a trajetória das propriedades dos elementos e dos seus pseudo-elementos.
      - [probe.ts](../../tests/suites/appearance/timeline/probe.ts) — Observa mutações da página e acompanha a geometria dos controles durante a ação.
      - [index.ts](../../tests/suites/appearance/totals/index.ts) — Totaliza as verificações de produção e das réplicas e informa se todas as partes terminaram.
      - [count.test.ts](../../tests/suites/appearance/totals/count.test.ts) — Confere a contagem por verificação, a cobertura parcial e a rejeição de partes duplicadas.
    - **training/**
      - [index.ts](../../tests/suites/appearance/training/index.ts) — Expõe o recorte dos cards de atividades na comparação histórica do treino.
      - [scope.ts](../../tests/suites/appearance/training/scope.ts) — Confere o raster com uma versão compacta independente e restaura as listas após capturar o espaço externo.
      - [activity.ts](../../tests/suites/appearance/training/activity.ts) — Lê os grupos e a sequência das atividades em cada apresentação.
      - [row.ts](../../tests/suites/appearance/training/row.ts) — Confere texto, metadados, destinos e estado dos controles das atividades.
      - [scope.spec.ts](../../tests/suites/appearance/training/scope.spec.ts) — Rejeita mudanças em exercícios, mudanças de cor na lista e deslocamentos ou mudanças de um pixel fora dela.

    - **visual/**

      - [index.ts](../../tests/suites/appearance/visual/index.ts) — Compara duas origens fornecidas na linha de comando, salva capturas por tela e posição e escreve o relatório da execução.
      - **analysis/**

        - [index.ts](../../tests/suites/appearance/visual/analysis/index.ts) — Exporta a comparação de pixels e a análise das condições de captura para a inspeção visual de páginas inteiras.
        - [pixels.ts](../../tests/suites/appearance/visual/analysis/pixels.ts) — Calcula as diferenças RGB entre duas capturas de página e grava o mapa visual dos pixels alterados.
        - [review.ts](../../tests/suites/appearance/visual/analysis/review.ts) — Interpreta as telas e posições solicitadas e identifica erros de status, títulos, imagens, carregamento e largura.
      - **capture/**

        - [browser.ts](../../tests/suites/appearance/visual/capture/browser.ts) — Define o executável e a rasterização de fontes que as suítes e os comparadores usam ao abrir o Chromium.
        - [index.ts](../../tests/suites/appearance/visual/capture/index.ts) — Prepara sessões de leitura, aguarda o carregamento e fotografa a página na posição de rolagem solicitada.
        - [viewport.ts](../../tests/suites/appearance/visual/capture/viewport.ts) — Posiciona a rolagem e mede o conteúdo que o navegador exibe, incluindo imagens carregadas e transbordamento horizontal.
      - **cases/**

        - [index.ts](../../tests/suites/appearance/visual/cases/index.ts) — Expõe o conjunto de telas e as dimensões de janela compartilhadas pelos comparadores visuais.
        - [screens.ts](../../tests/suites/appearance/visual/cases/screens.ts) — Identifica as rotas de referência por nome e define as larguras de celular e computador.
  - **features/**

    - **documentation/**
      - [swagger.spec.ts](../../tests/suites/features/documentation/swagger.spec.ts) — Abre a documentação OpenAPI real, confere a leitura sem cookies ou tráfego externo e verifica os métodos HTTP aceitos pela página.
    - **enrollment/**

      - [access.spec.ts](../../tests/suites/features/enrollment/access.spec.ts) — Confere o cadastro fechado, o retorno à questão protegida e a abertura do cadastro pela administração com CSRF e entrada sem confirmação.

      - [confirmation.spec.ts](../../tests/suites/features/enrollment/confirmation.spec.ts) — Cadastra e confirma uma conta pela caixa local, testa o reenvio contextual e abre o link na mesma aba sem expor e-mail ou código.
      - [index.ts](../../tests/suites/features/enrollment/index.ts) — Preenche o cadastro público e confere o bloqueio de contas pendentes e a privacidade do endereço no navegador.
      - [manager.ts](../../tests/suites/features/enrollment/manager.ts) — Prepara um administrador no D1 da suíte e autentica sua sessão pela página inicial.
      - [roles.spec.ts](../../tests/suites/features/enrollment/roles.spec.ts) — Cria um editor pela interface, usa a mesma sessão no painel e verifica o bloqueio da gestão de contas.

    - **entry/**
      - [home.spec.ts](../../tests/suites/features/entry/home.spec.ts) — Abre a capa restrita como visitante, confere o conteúdo público e segue os caminhos voluntário e protegido de entrada.
      - [team.spec.ts](../../tests/suites/features/entry/team.spec.ts) — Verifica o acesso da equipe em instalação de leitura aberta, a rejeição da senha e a entrada no painel ao corrigi-la.

    - **exams/**
      - [archive.spec.ts](../../tests/suites/features/exams/archive.spec.ts) — Alterna zero, uma e oito bancas no D1, confere a navegação por instituição e por simulados e exercita filtros de ano e busca.
      - [selection.spec.ts](../../tests/suites/features/exams/selection.spec.ts) — Combina instituições e verifica resultados, histórico e animação com e sem preferência por movimento reduzido e envio sem JavaScript.
      - [layout.ts](../../tests/suites/features/exams/layout.ts) — Mede o painel de instituições no Chromium e verifica se todos os nomes e controles couberam nas linhas disponíveis.

    - **identity/**

      - [authenticator.ts](../../tests/suites/features/identity/authenticator.ts) — Instala um autenticador CTAP2 virtual no Chromium e gera códigos TOTP a partir da chave temporária do teste.
      - [fixture.ts](../../tests/suites/features/identity/fixture.ts) — Prepara estudantes sintéticos em um D1 isolado e facilita o login e o encerramento de sessão pela interface.
      - [index.ts](../../tests/suites/features/identity/index.ts) — Cadastra o aplicativo autenticador e a passkey pela interface e verifica os métodos efetivamente registrados.
      - [mfa.spec.ts](../../tests/suites/features/identity/mfa.spec.ts) — Confere as duas cerimônias de cadastro de passkey, a provisão TOTP, a rejeição de código reutilizado e a duração do cookie antes e depois da segunda etapa.
      - [privacy.spec.ts](../../tests/suites/features/identity/privacy.spec.ts) — Alterna dois estudantes no mesmo navegador e verifica a separação e recuperação das anotações pessoais.
    - **navigation/**

      - [controls.spec.ts](../../tests/suites/features/navigation/controls.spec.ts) — Verifica a imagem do atalho de sincronização, sua adaptação à largura, o foco e a navegação pela tecla Enter.
      - [credits.spec.ts](../../tests/suites/features/navigation/credits.spec.ts) — Confere o acesso sem JavaScript à autoria e às licenças pelo link da seção Sobre o Atlas.
      - [header.spec.ts](../../tests/suites/features/navigation/header.spec.ts) — Verifica navegação pelo teclado, capa do curso, enunciado disponível sem JavaScript e entrada animada da ilustração.
      - [motion.spec.ts](../../tests/suites/features/navigation/motion.spec.ts) — Confere a direção das transições entre seções e o comportamento quando o estudante prefere movimento reduzido.
    - **notebook/**

      - [collections.spec.ts](../../tests/suites/features/notebook/collections.spec.ts) — Exercita a persistência, a busca e a remoção de anotações, além da confirmação antes de excluir um cofre.
      - [offline.spec.ts](../../tests/suites/features/notebook/offline.spec.ts) — Verifica se um material preparado permanece acessível em uma nova aba sem conexão.
    - **practice/**

      - [bank.spec.ts](../../tests/suites/features/practice/bank.spec.ts) — Testa o filtro de fase e acompanha a revelação de pistas e a classificação de erros até o caderno.
      - [filters.spec.ts](../../tests/suites/features/practice/filters.spec.ts) — Confere a animação ao preencher, o foco, o espaço liberado e a limpeza nativa dos seis catálogos em movimento reduzido.
      - [simulation.spec.ts](../../tests/suites/features/practice/simulation.spec.ts) — Verifica limites e correção automática do modo cronometrado, retomada e entrega manual após seis horas no modo sem prazo.
      - [catalog.spec.ts](../../tests/suites/features/practice/catalog.spec.ts) — Verifica a busca global, o envio dos filtros e a abertura das opções adicionais pelo teclado com JavaScript desativado.
    - **results/**
      - [lists.spec.ts](../../tests/suites/features/results/lists.spec.ts) — Verifica entrada e saída de itens, resultados vazios e movimento reduzido em Provas, Questões e Redações.
      - [book.spec.ts](../../tests/suites/features/results/book.spec.ts) — Percorre as duas páginas de um caderno, confere o foco e conserva seu contexto ao abrir questões.
    - **profile/**

      - [username.spec.ts](../../tests/suites/features/profile/username.spec.ts) — Salva e remove o nome de usuário pelo perfil e confirma a persistência após recarregar.

    - **recovery/**
      - [email.spec.ts](../../tests/suites/features/recovery/email.spec.ts) — Redefine a senha por e-mail, valida a leitura dos fatores e as proteções do cookie persistente por HTTPS e encerra a sessão.
      - [factors.spec.ts](../../tests/suites/features/recovery/factors.spec.ts) — Redefine a senha com TOTP e passkey reais e confere a preservação da senha, da sessão e do link quando falta a comprovação.
      - [index.ts](../../tests/suites/features/recovery/index.ts) — Abre o link entregue por e-mail, lê os métodos exigidos e verifica no D1 o estado da conta após cada tentativa.
      - [availability.spec.ts](../../tests/suites/features/recovery/availability.spec.ts) — Verifica que, sem remetente, o login omite a recuperação, links diretos mostram indisponibilidade, e o Worker não cria tokens.
      - [presentation.spec.ts](../../tests/suites/features/recovery/presentation.spec.ts) — Distinge falha temporária de link vencido e verifica ações, estado do formulário e dica da senha.

    - **study/**

      - [activities.spec.ts](../../tests/suites/features/study/activities.spec.ts) — Verifica número, título e duração na mesma linha do treino, com abertura da aula por toque ou teclado e preservação do progresso.
      - [questions.spec.ts](../../tests/suites/features/study/questions.spec.ts) — Confere a leitura da referência da prova e do título da questão, a abertura por teclado e a conclusão reversível no treino.
      - [reader.spec.ts](../../tests/suites/features/study/reader.spec.ts) — Confere se concluir a leitura e passar na verificação libera a aula rápida no mesmo aparelho.
      - [stages.spec.ts](../../tests/suites/features/study/stages.spec.ts) — Testa a troca de etapa de treino com o teclado, a preservação do progresso e o seletor em cores forçadas.
  - **platform/**

    - **alerts/**

      - [destination.test.ts](../../tests/suites/platform/alerts/destination.test.ts) — Verifica cadastro e reutilização do destino de alertas, tratamento de conflitos e proteção de credenciais nas mensagens de erro.
      - [index.ts](../../tests/suites/platform/alerts/index.ts) — Fornece os identificadores de conta e Workers usados nas consultas e destinos simulados dos testes de alertas.
      - [plan.test.ts](../../tests/suites/platform/alerts/plan.test.ts) — Confere o escopo das consultas agregadas por host e Worker e a rejeição de valores inválidos antes de formar o SQL.
    - **database/**

      - [schema.ts](../../tests/suites/platform/database/schema.ts) — Aplica os arquivos de migração em ordem pelo binding D1 da fixture e registra cada arquivo no mesmo lote.
      - [index.ts](../../tests/suites/platform/database/index.ts) — Prepara uma base D1 sem contas com as migrações reais da API e remove a cópia de referência ao final da execução do navegador.
      - [copy.test.ts](../../tests/suites/platform/database/copy.test.ts) — Verifica a independência das cópias do D1 e preserva o estado de uma visita que já recebeu escritas.
      - [copy.ts](../../tests/suites/platform/database/copy.ts) — Cria uma cópia privada do esquema D1 para cada instância de teste.
      - [worker.ts](../../tests/suites/platform/database/worker.ts) — Inicia o Worker mínimo de armazenamento para preparar D1 e R2 pelo runtime real.
    - **fixtures/**

      - [catalog.ts](../../tests/suites/platform/fixtures/catalog.ts) — Define os registros de prova, questão e aula e prepara o catálogo e a conta editorial para os testes locais.
      - [index.ts](../../tests/suites/platform/fixtures/index.ts) — Expõe o conteúdo de teste e a operação de preparação usados pelos testes HTTP e de navegador.
      - [material.ts](../../tests/suites/platform/fixtures/material.ts) — Prepara atividades de leitura, treino e redação no D1 local e grava no R2 a figura usada nos testes.
      - [recovery.ts](../../tests/suites/platform/fixtures/recovery.ts) — Prepara hashes de códigos descartáveis, com expirações distintas, e uma segunda credencial sintética para testar recuperação e MFA.
      - [students.ts](../../tests/suites/platform/fixtures/students.ts) — Prepara estudantes, sessões e confirmações descartáveis no D1 temporário dos contratos de acesso.
    - **health/**

      - [index.ts](../../tests/suites/platform/health/index.ts) — Lê a prontidão e confere status, cache privado, identificador da requisição e o formato público.
      - [readiness.spec.ts](../../tests/suites/platform/health/readiness.spec.ts) — Usa Workers locais para conferir prontidão com acervo vazio, configuração D1 removida e ausência de R2.

    - **hosting/**

      - [browser.ts](../../tests/suites/platform/hosting/browser.ts) — Inicia os Workers do Playwright, sinaliza prontidão depois de aplicar as migrações e preparar o acervo e encerra os serviços ao receber um sinal.
      - [http.ts](../../tests/suites/platform/hosting/http.ts) — Controla pela entrada e saída padrão a instância local solicitada pelos testes de contrato HTTP em Rust.
      - [index.ts](../../tests/suites/platform/hosting/index.ts) — Prepara o D1 temporário e o acervo dos testes e fecha a página do navegador antes de liberar os Workers e o disco.
      - [local.ts](../../tests/suites/platform/hosting/local.ts) — Valida origens de loopback para suítes que gravam dados e define o sinal de prontidão aguardado pelo Playwright.
      - [site.ts](../../tests/suites/platform/hosting/site.ts) — Prepara e encerra o site isolado de cada teste com o catálogo e a política de acesso escolhidos pela jornada.
    - **mail/**
      - [site.ts](../../tests/suites/platform/mail/site.ts) — Prepara e encerra a instância HTTPS de cada jornada de cadastro ou recuperação antes e depois das ações de navegador.
      - [index.ts](../../tests/suites/platform/mail/index.ts) — Liga o envio de e-mail à caixa de saída de uma instância local e aguarda as requisições HTTPS antes de encerrar os Workers.
      - [inbox.ts](../../tests/suites/platform/mail/inbox.ts) — Lê mensagens novas na caixa local por HTTPS e confere destinatário, rota e origem dos links de cadastro e recuperação.
    - **partition/**

      - [index.ts](../../tests/suites/platform/partition/index.ts) — Distribui os arquivos descobertos pelo Playwright entre os executores de CI por área e quantidade de casos. Mantém juntos os cenários do mesmo arquivo.
    - **probe/**

      - [index.ts](../../tests/suites/platform/probe/index.ts) — Valida a origem, lê a configuração opcional de autenticação e traduz o resultado da sonda em um código de saída e JSON sem dados da sessão.
      - **availability/**

        - [index.ts](../../tests/suites/platform/probe/availability/index.ts) — Mede a prontidão com confirmação limitada de falhas transitórias.
        - [check.ts](../../tests/suites/platform/probe/availability/check.ts) — Verifica HTTP e dependências e registra duração e identificador de servidor.
        - [check.test.ts](../../tests/suites/platform/probe/availability/check.test.ts) — Exercita degradação, recuperação, timeout e respostas inválidas.

      - **checks/**

        - [identity.spec.ts](../../tests/suites/platform/probe/checks/identity.spec.ts) — Verifica as requisições permitidas no modo restrito, a rejeição de contas da equipe e de segundo fator e o encerramento da sessão temporária.
        - [index.ts](../../tests/suites/platform/probe/checks/index.ts) — Encaminha leituras dos testes de monitoramento aos Workers locais com a codificação de transporte resolvida.
        - [probe.spec.ts](../../tests/suites/platform/probe/checks/probe.spec.ts) — Testa o percurso público, registra falhas por etapa e verifica que o navegador não encaminha credenciais, outros destinos ou métodos.
      - **flow/**

        - [index.ts](../../tests/suites/platform/probe/flow/index.ts) — Expõe o executor da jornada e o formato resumido do resultado.
        - [journey.ts](../../tests/suites/platform/probe/flow/journey.ts) — Descobre a aula na biblioteca, confirma o texto de leitura, salva a anotação e procura seu vínculo no caderno recarregado.
        - [session.ts](../../tests/suites/platform/probe/flow/session.ts) — Controla a sessão efêmera do Chromium, o prazo e o resultado de cada etapa.
      - **network/**

        - [access.ts](../../tests/suites/platform/probe/network/access.ts) — Valida a origem e medeia leituras de aula, caderno e recursos com credenciais apenas para documentos e dados permitidos.
        - [identity.ts](../../tests/suites/platform/probe/network/identity.ts) — Detecta políticas de acesso, confirma o papel de estudante e guarda apenas em memória o cookie usado para ler o acervo restrito e encerrar a sessão.
        - [index.ts](../../tests/suites/platform/probe/network/index.ts) — Expõe a política de rede e a autenticação temporária ao executor.
        - [request.ts](../../tests/suites/platform/probe/network/request.ts) — Executa as requisições dedicadas para detectar a política, iniciar ou encerrar a sessão, mantendo qualquer redirecionamento fora do fluxo.
    - **recovery/**

      - [archive.test.ts](../../tests/suites/platform/recovery/archive.test.ts) — Exporta o acervo sintético pelos endpoints autenticados, restaura os volumes em D1 e R2 novos e confere as leituras públicas. Exercita rejeições de acesso, arquivo inválido, restauração incompleta e mídia adulterada.
      - [archive.ts](../../tests/suites/platform/recovery/archive.ts) — Baixa os volumes na ordem do plano e confere o manifesto, o tamanho, o conteúdo e as contagens declaradas de cada volume.
      - [index.ts](../../tests/suites/platform/recovery/index.ts) — Calcula os hashes SHA-256 dos registros, vínculos e mídias e identifica divergências entre os inventários.
      - [session.ts](../../tests/suites/platform/recovery/session.ts) — Abre sessões editoriais locais, envia volumes por formulário e restringe o transporte à origem de loopback.
    - **release/**

      - [admin.test.ts](../../tests/suites/platform/release/admin.test.ts) — Verifica credenciais independentes, arquivo privado e preservação de cadastros existentes ao aplicar o plano inicial.
      - [database.ts](../../tests/suites/platform/release/database.ts) — Aplica em memória as migrações utilizadas para conferir o provisionamento das identidades.
      - [identity.test.ts](../../tests/suites/platform/release/identity.test.ts) — Exercita a criação concorrente da chave local, permissões do arquivo e validação do remetente autorizado.
      - [workers.test.ts](../../tests/suites/platform/release/workers.test.ts) — Testa os parâmetros de migração e publicação, a ordem dos Workers, as opções de monitoramento e a limpeza da configuração temporária.
    - **tls/**
      - [drain.test.ts](../../tests/suites/platform/tls/drain.test.ts) — Inicia o encerramento com uma leitura em curso e confere a entrega inteira da resposta antes de liberar os Workers.
      - [index.ts](../../tests/suites/platform/tls/index.ts) — Limita a confiança do Chromium à chave pública efêmera do certificado de loopback usado no cenário.
      - [certificate.ts](../../tests/suites/platform/tls/certificate.ts) — Emite com OpenSSL uma identidade temporária para 127.0.0.1 e obtém a impressão digital da chave pública.
      - [listener.ts](../../tests/suites/platform/tls/listener.ts) — Encaminha HTTPS ao Worker real e, ao encerrar, aguarda as requisições em curso e verifica se ocorreu alguma falha de transporte.

    - **structure/**

      - [parity.test.ts](../../tests/suites/platform/structure/parity.test.ts) — Verifica a ordem das etapas e a interrupção da paridade ao ocorrer uma falha.
      - [layout.test.ts](../../tests/suites/platform/structure/layout.test.ts) — Confere profundidade, índices e agrupamento. Exercita a regra que mantém as suítes e suas referências visuais dentro de tests/suites/.
      - [origin.test.ts](../../tests/suites/platform/structure/origin.test.ts) — Verifica quais endereços podem ser usados como origem local nas suítes com operações de escrita.
