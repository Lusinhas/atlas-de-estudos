# Recursos da plataforma

Este guia acompanha as ações do usuário desde a página ou o controle até a consulta, a gravação e o teste correspondente. Use a [especificação](../../SPEC.md) para conferir os contratos HTTP e os limites e a [arquitetura](../../ARCHITECTURE.md) para localizar as fronteiras entre Workers, armazenamento e navegador.

## Entrada, renderização e movimento

A página inicial apresenta a abertura com a pilha de livros em 3D, os caminhos de estudo, exemplos de uso do caderno e atalhos para as áreas do Atlas. Essas seções podem aparecer em uma instalação com catálogo vazio. O frontend resolve o endereço e, para páginas dependentes do acervo, consulta a API interna antes de renderizar o HTML. A passagem pelo binding deve conservar o contexto da solicitação sem expor ao navegador o ambiente do backend.

- [Módulo da página inicial](../../services/frontend/src/features/home/)
- [Worker do frontend](../../services/frontend/src/application/worker/)
- [Resolução da página](../../services/frontend/src/application/routing/request.ts)
- [Carregamento no servidor](../../services/frontend/src/application/server/load.ts)

A renderização no servidor torna o texto e os links disponíveis sem JavaScript. A hidratação conecta os controles de estudo e os estados interativos. O cliente usa transições nas trocas de seção e respeita a preferência por movimento reduzido. O botão **Pausar animações**, no menu da conta para quem entrou e no painel **Aparência** da barra para quem visita, marca a raiz com `data-motion="paused"` e guarda a escolha no aparelho. As animações em laço e de carregamento param onde estão, e as cenas 3D mostram um quadro parado, como no movimento reduzido. No Início público, **Como funciona**, **Perguntas frequentes** e **Conhecer o Atlas** deslizam até a caixa de destino e a destacam na chegada, ou saltam direto com o movimento reduzido ou pausado. A tela do leitor offline tem composição própria.

- [Renderização de HTML no servidor](../../services/frontend/src/application/document/render.tsx)
- [Aplicação no navegador](../../services/frontend/src/application/client/app.tsx)
- [Transições entre páginas](../../services/frontend/src/application/client/motion.ts)
- [Deslizamento até as caixas da página](../../services/frontend/src/ui/scroll/glide.ts)
- [Pausa das animações](../../services/frontend/src/ui/appearance/motion.ts)
- [Tema claro, escuro ou do sistema](../../services/frontend/src/ui/appearance/theme.ts)
- [Cenas 3D](../../services/frontend/src/ui/scene/)

Verificação direcionada. Os testes de navegador cobrem texto sem JavaScript, navegação por teclado e movimento reduzido. No Início, conferem a entrada da abertura sem deslocamento, o download do renderizador só quando uma cena aparece, as cenas que só desenham depois da troca de página, as caixas vazias sem WebGL e o botão de pausa depois de recarregar. O teste de privacidade do Worker verifica a fronteira das requisições da aplicação.

- [Teste de cabeçalho e renderização](../../tests/suites/features/navigation/header/access.spec.ts)
- [Teste de movimento do Início](../../tests/suites/features/entry/scenes/opening.spec.ts)
- [Teste do deslizamento dos atalhos do Início](../../tests/suites/features/entry/home/glide.spec.ts)
- [Teste de movimento no navegador](../../tests/suites/features/navigation/pages/fade.spec.ts)
- [Teste do movimento dos menus e painéis](../../tests/suites/features/navigation/motion/layer.spec.ts)
- [Teste de privacidade do Worker](../../services/frontend/tests/worker/delivery/privacy.test.ts)

## Navegação e busca

Se os filtros escondem todos os resultados, a [página de busca](../../services/frontend/src/features/search/query/results.tsx) mantém o termo e oferece um atalho para remover os filtros. O [teste dos estados vazios](../../tests/suites/features/search/results/empty.spec.ts) verifica a volta aos resultados.

A barra superior fixa reúne a marca, a busca e **Meu caderno** para quem entrou, ou **Aparência** e **Entrar** para quem visita. O menu lateral, da altura da tela sob a barra, reúne as seções de estudo com suas subseções e, no pé, a linha da conta. **Recolher menu** troca o menu por um trilho de ícones, e abaixo de 1024 px ele vira uma gaveta. A marca de seleção desliza até a seção de destino assim que a navegação começa, continua o movimento na página nova pela View Transition e volta se o pedido for cancelado. A faixa de abas da oficina de redação usa o mesmo estilo de marca, recortado aba por aba, e o mesmo acompanhamento da navegação, e a página nova retoma de onde parou o deslizamento que a troca interrompeu: a faixa já sai pintada no ponto medido na saída, antes da primeira pintura, e é pintada ao vivo durante a View Transition, enquanto as cenas 3D da página nova esperam a troca terminar para desenhar. As subseções de Provas e Treinos abrem pela seta ou pela seção, nunca ao passar o ponteiro, e na chegada os grupos partem do estado da página anterior para se dobrar ou desdobrar. Um menu aberto, como o da conta, **Mais**, **Aparência** ou a gaveta, se recolhe com a animação antes de a página trocar; a área editorial troca as seções pelo menu de configurações e não tem faixa de abas própria. Abaixo de 1600 px, os atalhos aparecem só com o ícone e continuam acessíveis pelo teclado, com nome acessível e dica.

- [Cabeçalho](../../services/frontend/src/ui/header/view/header.tsx)
- [Navegação pública e menu Estudar](../../services/frontend/src/ui/header/view/public.tsx)
- [Abas e atalhos](../../services/frontend/src/ui/header/view/links.tsx)
- [Destinos das seções](../../services/frontend/src/ui/header/order/sections.ts)
- [Deslizamento da seleção](../../services/frontend/src/ui/marks/header/slide.ts)
- [Recorte das faixas de abas](../../services/frontend/src/ui/marks/tabs/clip.ts)
- [Continuação do deslizamento das abas na página nova](../../services/frontend/src/ui/marks/tabs/carry.ts)
- [Gaveta e busca das telas estreitas](../../services/frontend/src/ui/header/motion/menu.ts)
- [Recolhimento dos menus antes da navegação](../../services/frontend/src/ui/header/motion/leave.ts)
- [Dobra dos grupos do menu lateral na chegada](../../services/frontend/src/ui/header/motion/fold.ts)
- [Estilo da marca](../../services/frontend/src/styles/ui/marks/mark.css)
- [Transições da marca](../../services/frontend/src/styles/ui/marks/slide.css)

A página **Busca no acervo** (`/busca`) recebe o termo pela busca do cabeçalho e não repete o campo no conteúdo. O carregador consulta os grupos de resultados públicos, converte cada item em título, tipo, contexto em partes separadas e área e troca o identificador da área pelo nome da categoria, consultando o catálogo só quando falta esse nome. O cabeçalho informa em texto quantos resultados a consulta encontrou. A página agrupa os resultados por tipo, com a contagem no título de cada caixa, e mostra o tipo e as partes do contexto na linha de metadados, separados por pontos. A `FilterBar` compartilhada aparece sem o campo de busca (`search={false}`), conserva o termo por `keep` e refina por tipo (`tipo`) e área (`area`), com a contagem de cada opção e sem o filtro que teria uma só opção; o termo não conta como filtro, então **Limpar filtros** só aparece com tipo e área escolhidos juntos e o conserva; com um só deles, o × do filtro basta. Sem termo, a página convida a usar a busca do topo, e **Buscar no Atlas** leva o foco ao campo do cabeçalho, abrindo antes a folha da busca no celular. Sem resultados, ela mostra dicas para ajustar o termo, e os dois estados oferecem atalhos para as seções do acervo. O backend consulta as projeções e os índices do acervo, e a apresentação recorta trechos com a marcação necessária à leitura. O catálogo pode estar vazio sem impedir o uso do cabeçalho.

- [Consulta, tipos e áreas da busca](../../services/frontend/src/features/search/data/)
- [Página de resultados](../../services/frontend/src/features/search/query/results.tsx)
- [Filtros por tipo e área](../../services/frontend/src/features/search/query/filters.tsx)
- [Estados sem termo e sem resultados](../../services/frontend/src/features/search/query/empty.tsx)
- [Busca do cabeçalho](../../services/frontend/src/features/search/finder/)
- [Descoberta no backend](../../services/backend/crates/functionality/src/services/library/discovery.rs)
- [Índices de busca](../../services/backend/migrations/0106_search.sql)

Verificação direcionada. Confira seleção, foco e atalhos no navegador, os grupos, os filtros e os estados da página de busca, a barra de filtros sem campo de busca, que preserva o termo, e trechos, fórmulas e links no teste da busca.

- [Atalhos do cabeçalho](../../tests/suites/features/navigation/controls/shortcuts.spec.ts)
- [Busca do cabeçalho no navegador](../../tests/suites/features/search/finder/keyboard.spec.ts)
- [Página de resultados no navegador](../../tests/suites/features/search/results/groups.spec.ts)
- [Resultados da busca](../../services/frontend/tests/search/results.test.ts)
- [Barra de filtros sem campo de busca](../../services/frontend/tests/filters/layout.test.ts)

## Biblioteca, cursos e leitor de aula

A biblioteca permite localizar aulas publicadas e entrar em um curso. O backend monta o curso com aulas dos módulos, vínculos editoriais e ordem de estudo. A grade distingue etapas e complementos. O leitor usa essa organização para os vizinhos da sequência. Evite derivar uma segunda sequência no navegador ao alterar os cartões ou os vínculos. O catálogo sem aulas publicadas pode mostrar os filtros e os estados vazios, e um endereço sem material retorna conteúdo ausente.

- [Catálogo de aulas](../../services/frontend/src/features/study/catalog/)
- [Progresso dos resultados e das unidades](../../services/frontend/src/features/study/progress/records.ts)
- [Conclusões ao filtrar aulas](../../tests/suites/features/results/lessons.spec.ts)
- [Grade e etapas](../../services/frontend/src/features/study/curriculum/)
- [Consulta de curso](../../services/backend/crates/functionality/src/queries/catalog/study/courses.rs)
- [Detalhe de aula](../../services/backend/crates/functionality/src/services/catalog/study/lessons.rs)

Os cursos das facetas da biblioteca e o detalhe do curso trazem `readingMinutes`, a soma dos minutos das aulas publicadas. As facetas somam na mesma agregação que conta as aulas, e o detalhe soma as aulas que já carregou para as etapas e os complementos. O cartão da biblioteca e as etiquetas do cabeçalho do curso mostram esse total sem somar de novo no navegador e o escondem quando vale zero. A função `duration`, em `course/outline.ts`, escreve “45 min” ou “1h20” sem quebra de linha.

- [Filtros e minutos da biblioteca](../../services/backend/crates/functionality/src/queries/catalog/facets/lessons.rs)
- [Minutos no SQL da biblioteca](../../services/backend/crates/functionality/src/queries/catalog/facets/lessons.rs)
- [Tempo no cartão e no cabeçalho](../../services/frontend/tests/study/catalog/time/time.test.ts)
- [Tempo do curso no navegador](../../tests/suites/features/study/course/time.spec.ts)

O documento de estudo da aula pode trazer a pergunta rápida em `check`, que o leitor recebe em `study.check` e corrige no aparelho, fora da verificação. O editor lê e grava a pergunta pelo detalhe da aula, e a importação confere o mesmo formato.

- [Regras da pergunta rápida](../../services/backend/crates/functionality/src/services/editor/content/check.rs)
- [Documento de estudo no editor](../../services/backend/crates/functionality/src/services/editor/records/lesson.rs)
- [Pergunta rápida no OpenAPI](../../services/backend/crates/interface/src/contracts/reading/supplement/check.rs)
- [Regras, importação e SQL da pergunta rápida](../../services/backend/crates/functionality/src/queries/editor/content/lesson.rs)
- [Pergunta rápida no editor](../../services/backend/crates/application/tests/roles/lessons/review.rs)

O endereço do leitor conserva a etapa por meio do parâmetro público `modo`. A tela compartilha os dados da aula publicada, abre com o cabeçalho da página e mostra uma etapa por vez num painel (`stage/panel.tsx`), ao lado da trilha **Etapas da aula** (`trail/`), que calcula a situação de cada etapa em `trail/stages.ts` e lista as partes de `contents/entries.ts`. A troca de etapa usa o histórico do navegador, sem recarregar a página, e o rodapé do painel tem um único próximo passo calculado em `completion/next.ts`. A teoria termina com a pergunta rápida (`check/`), as fontes e o bloco **Ao terminar a leitura**; as anotações abrem pelo botão **Anotações** do painel. O progresso, as anotações e a aprovação só são lidos e gravados no caderno quando `~/ui/session` indica uma sessão; para o visitante, o leitor mostra as ações de entrar com retorno à página.

| Modo | Caminho e condições | Referências |
| --- | --- | --- |
| Teoria | Divide o conteúdo da aula em capítulos e monta explicações, conceitos, figuras e referências conforme os dados publicados, termina com a pergunta rápida opcional, corrigida no aparelho, e com **Ao terminar a leitura**; logo abaixo do painel, fora dele, a seção **Fontes da aula** lista cada obra citada uma vez. Algumas aulas podem ativar atividades próprias quando o endereço coincide com o material previsto. | [Teoria](../../services/frontend/src/features/lesson/sections/theory.tsx)<br>[Fontes da aula](../../services/frontend/src/features/reader/sources/list.tsx)<br>[Pergunta rápida](../../services/frontend/src/features/exercises/check/card.tsx)<br>[Pergunta rápida no editor](../../services/frontend/src/features/editor/check/field.tsx) |
| Exemplos | Seleciona exemplos vinculados ou escritos para a aula e monta os cartões e as resoluções disponíveis. | [Exemplos](../../services/frontend/src/features/lesson/content/examples.tsx) |
| Exercícios | Apresenta práticas e, quando presente, a aferição, com uma folha por questão no padrão da página de questão e o resumo da nota. A correção no servidor confere a versão, os IDs e as escolhas e devolve o resultado da atividade. | [Exercícios](../../services/frontend/src/features/exercises/actions/exercises.tsx)<br>[Verificação](../../services/frontend/src/features/exercises/verification/assessment.tsx)<br>[Folha da questão](../../services/frontend/src/ui/question/group.tsx)<br>[Aferição no backend](../../services/backend/crates/functionality/src/services/catalog/practice/) |
| Aula rápida | Abre uma leitura resumida depois que a leitura foi concluída e a aferição foi aprovada; passar na aferição registra a leitura pendente. O progresso fica no caderno da conta e aparece na trilha de etapas; o visitante libera a aula rápida só durante a visita. | [Aula rápida](../../services/frontend/src/features/reader/quick/lesson.tsx)<br>[Estado de progresso](../../services/frontend/src/features/reader/progress/state.ts)<br>[Trilha com o estado](../../services/frontend/src/features/reader/trail/stages.ts)<br>[Bloco Ao terminar a leitura](../../services/frontend/src/features/reader/completion/ending.tsx) |

Os blocos visuais interativos (`chart`, `model`, `scene`, `mindmap`, `diagram`, `canvas`, `circuit`, `molecule` e `graph`) são despachados por `RichText` pelo componente `Visual`, tanto no leitor de aulas quanto nas questões, na oficina de redação e no leitor sem rede, com legenda formatada como prosa. Em `chart`, além de funções, linhas e barras, há suporte a marcadores abertos (`hollow`), séries de dispersão (`scatter`) e regiões sombreadas (`shaded`); em `diagram`, além de fluxos, ciclos, grades, vetores e escalas, há suporte a quadros de sinais em retas reais (`intervals`) e quadros comparativos lado a lado (`compare`). Na teoria, `staticBlock` exclui esses tipos da otimização de prosa estática para que o servidor não apague o payload JSON de `ProseScope` e o navegador os hidrate com controles interativos. Figuras SVG estáticas (`img[src$=".svg"]`) recebem fundo adaptado por `light-dark()` e inversão de luminosidade no tema escuro no conteúdo rico e no leitor sem rede, enquanto o editor de textos de apoio nomeia os blocos visuais em português pelo título ou pela legenda.

Verificação direcionada. Confira ordem de etapas, vizinhos, desbloqueio da leitura rápida, preservação dos blocos visuais na hidratação e renderização dos componentes visuais.

- [Navegação Rust](../../services/backend/crates/functionality/tests/navigation.rs)
- [Jornadas do leitor](../../tests/suites/features/study/reader/)
- [Fim da aula, fontes da aula e tamanho do texto](../../tests/suites/features/study/reading/)
- [Trilha que acompanha a leitura](../../tests/suites/features/study/outline/)
- [Folhas da verificação e pergunta rápida](../../tests/suites/features/study/quiz/)
- [Pergunta rápida no editor](../../tests/suites/features/entry/editor/check.spec.ts)
- [Visitante no leitor](../../tests/suites/features/study/visitor/pages.spec.ts)
- [Estudante conectado no leitor](../../tests/suites/features/study/visitor/signed.spec.ts)
- [Componentes visuais e blocos ricos](../../services/frontend/src/ui/visuals/)
- [Preservação de prosa e blocos visuais](../../services/frontend/tests/study/prose/rules.test.ts)
- [Testes unitários dos recursos visuais](../../services/frontend/tests/visuals/)
- [Testes unitários das figuras técnicas e científicas](../../services/frontend/tests/figures/)

## Estratégias, treinos e treino surpresa

As estratégias têm catálogo e endereços próprios. Reutilizam a leitura de conteúdo publicado, com navegação adequada à sequência das estratégias. Um treino organiza aulas-base e atividades persistidas por etapa. A contagem apresentada para a etapa deve corresponder aos itens disponíveis para estudo. Uma trilha sem material oferece somente os itens que o acervo possui. Na página da trilha com mais de uma etapa, **Etapas do treino** tem um link por etapa e marca a etapa aberta como página atual; a troca de etapa só acontece ao seguir um desses links. Com uma etapa só, a lista some e a contagem fica no cabeçalho da caixa da etapa. O curso, a trilha e os cartões do catálogo esperam a primeira troca do caderno com `followRecords`, como o leitor e a questão, e mostram “Carregando o progresso…” em vez de um avanço zerado. A ação principal do cabeçalho da trilha vem de `stages/next.ts`, a barra **Seu progresso** fica sob ela para quem entrou, a introdução e o ícone ficam na caixa **Sobre o treino** da coluna lateral, e a conclusão de cada atividade só aparece para quem entrou na conta. O caminho das páginas de estudo usa os passos de `features/study/routing/trail.ts`, para que cada nível tenha o título da página de destino.

- [Seleção de estratégias](../../services/backend/crates/functionality/src/queries/catalog/study/cards.rs)
- [Diretório de treinos](../../services/frontend/src/features/training/directory/)
- [Etapas no frontend](../../services/frontend/src/features/training/stages/)
- [Página da trilha e lista de etapas](../../services/frontend/src/features/training/track/)
- [Passos do caminho](../../services/frontend/src/features/study/routing/trail.ts)
- [Composição no backend](../../services/backend/crates/functionality/src/services/catalog/study/)

O treino surpresa usa itens publicados da disciplina. O sorteio só acontece quando o estudante chega a uma aula diretamente de outra aula do mesmo curso, na mesma aba; a trilha compara o curso do endereço de saída com o da aula de chegada. Como o site envia `Referrer-Policy: no-referrer`, o navegador compara a entrada de origem da Navigation API com a saída registrada pela página anterior e, sem essa API, aceita a saída gravada desde o início da navegação atual. O navegador registra a atividade em curso e controla a continuidade ou a pausa com o estado local. A preparação offline consulta esse estado quando precisa preservar a sequência de um treino surpresa.

- [Sorteio e sessão do treino](../../services/frontend/src/features/training/attempt/)
- [Apresentação do desafio](../../services/frontend/src/features/training/challenge/)
- [Estado e chegada entre aulas](../../services/frontend/src/features/training/surprise/)
- [Restrição de download](../../services/frontend/src/features/offline/download/restriction.ts)

Verificação direcionada. Confira a retomada, a pausa e o agrupamento por etapa com o acervo local de teste.

- [Estado de treino](../../services/frontend/tests/study/training/state.test.ts)
- [Progresso do curso e do treino num navegador novo](../../tests/suites/features/study/sync/course.spec.ts)
- [Sorteio na troca de aulas](../../tests/suites/features/study/surprise/draws.spec.ts)
- [Desafio e pausa do treino surpresa](../../tests/suites/features/study/surprise/challenge.spec.ts)
- [Agrupamento curricular](../../services/backend/crates/functionality/tests/stages.rs)

## Provas, cadernos e banco de questões

A lista de provas permite consultar bancas e edições e abrir um caderno com suas questões. A mesma questão pode ter número e gabarito diferentes conforme a ocorrência. A leitura em contexto conserva o caderno e calcula a próxima questão dentro dele. O banco usa filtros públicos e só lista questões com transcrição verificada. Um detalhe ainda em conferência apresenta o aviso correspondente e omite o enunciado. Em um acervo vazio, listas e resultados de filtros podem vir vazios.

- [Acervo de provas](../../services/frontend/src/features/exams/)
- [Banco de questões](../../services/frontend/src/features/questions/bank/)
- [Listagem e leitura no backend](../../services/backend/crates/functionality/src/services/catalog/questions/)
- [Ocorrências em cadernos](../../services/backend/migrations/0104_membership.sql)

A listagem de provas devolve `facets` com instituições, anos, fases e tipos contados sobre todo o acervo listado, sem os cadernos complementares ocultos e sem depender dos filtros da página. Ela também aceita `sort=oldest`. O site monta os filtros de `/provas` com esses grupos, sem amostras da listagem, e leva `ordem=antigas` a `sort=oldest` pelo **Ordenar** do fim da barra, que só aparece quando o arquivo tem mais de um ano ou o endereço já traz `ordem`. Os índices de `0127_listing.sql` mantêm a contagem e as duas ordens fora de varreduras completas.

- [Facetas de provas](../../services/backend/crates/functionality/src/queries/catalog/facets/exams.rs)
- [Ordem e listagem de provas](../../services/backend/crates/functionality/src/queries/catalog/exams/listing.rs)
- [Índices das listagens](../../services/backend/migrations/0127_listing.sql)
- [Filtros do arquivo no site](../../services/frontend/src/features/exams/archive/facets.ts)
- [Ordem e contagens no navegador](../../tests/suites/features/practice/order/archive.spec.ts)

Verificação direcionada. Confira o gabarito e a numeração por caderno, a escolha de fase e o contexto ao seguir os links do inventário.

- [Teste de ocorrências em cadernos de prova](../../services/backend/crates/infrastructure/tests/catalog/exams/members.rs)
- [Facetas e ordem das provas em SQLite](../../services/backend/crates/functionality/src/queries/catalog/facets/exams.rs)
- [Planos de consulta das listagens](../../services/backend/crates/functionality/src/queries/catalog/facets/questions.rs)
- [Facetas e ordem contra o OpenAPI](../../services/backend/crates/application/tests/openapi/samples/facets.rs)
- [Navegação por caderno](../../services/frontend/tests/practice/bank/booklet.test.ts)
- [Filtro no navegador](../../tests/suites/features/practice/catalog/bank.spec.ts)
- [Limpeza e largura dos filtros](../../tests/suites/features/practice/catalog/filters.spec.ts)
- [Posição do painel e seleção pelo teclado](../../tests/suites/features/practice/catalog/panel.spec.ts)

## Respostas, pistas e simulados

O leitor de questões permite registrar uma tentativa, abrir a resolução quando disponível e revelar até duas pistas editoriais em sequência. As pistas vêm do material publicado. O registro da tentativa e do motivo de erro pertence ao caderno, e ao reabrir a questão o motivo gravado volta marcado a partir da tentativa do caderno local. Para quem entrou, a resposta, o motivo, a marca de revisão e a anotação esperam a primeira troca do caderno com a conta por `followRecords` (`features/notebook/records/pull.ts`), como o leitor de aulas: até lá, a questão diz “Consultando o seu caderno…”, e o registro, a marcação e a anotação ficam indisponíveis, para que um campo vazio não grave sobre o que ainda não chegou. Gabaritos contestados ou anulados exigem o tratamento previsto pelas regras de correção da questão.

- [Leitor e dados da questão](../../services/frontend/src/features/questions/reader/)
- [Anotações da questão](../../services/frontend/src/features/questions/notes/)
- [Tentativa e espera pelo caderno](../../services/frontend/src/features/questions/record/history.ts)
- [Exibição das pistas editoriais](../../services/frontend/src/features/questions/solution/guidance.tsx)
- [Formulário e correção](../../services/frontend/src/features/questions/answer/)
- [Dica da escolha, registro e marca de revisão](../../services/frontend/src/features/questions/footer/)
- [Projeção pública](../../services/backend/crates/functionality/src/services/catalog/questions/metadata.rs)

Na preparação, o [tempo por questão](../../services/frontend/src/features/simulations/setup/pace.tsx) usa a mesma validação do formulário. O simulado sorteia questões elegíveis e associa cada item à revisão do gabarito. O navegador preserva as escolhas durante a sessão. Na correção, o backend mantém a ordem enviada e identifica itens alterados desde o sorteio. O sorteio só usa o conjunto existente no acervo, então pode retornar menos questões do que o solicitado.

- [Sessão do simulado](../../services/frontend/src/features/simulations/session/)
- [Interface do simulado](../../services/frontend/src/features/simulations/runner/)
- [Sorteio e correção](../../services/backend/crates/functionality/src/services/catalog/practice/)

Verificação direcionada. O navegador cobre a sequência de pistas, o motivo do erro salvo e a retomada de um simulado. Os testes Rust cobrem revisão e gabaritos inelegíveis.

- [Pistas e motivo do erro](../../tests/suites/features/practice/question/hints.spec.ts)
- [Foco durante a gravação](../../tests/suites/features/practice/question/saving.spec.ts)
- [Questão num navegador novo da conta](../../tests/suites/features/practice/sync/question.spec.ts)
- [Retomada do simulado](../../tests/suites/features/practice/simulation/resume.spec.ts)
- [Teste de pontuação](../../services/backend/crates/functionality/tests/scoring.rs)
- [Revisão de gabarito](../../services/backend/crates/infrastructure/tests/storage/grading.rs)

## Redação, modelos, repertórios e oficina

A biblioteca de redações reúne propostas, modelos e repertórios. Propostas verificadas podem trazer textos de apoio e mídia. Modelos exibem o texto e os comentários do acervo e podem estar vinculados à proposta. Os recursos listáveis ficam vazios sem registros, enquanto a atividade própria da oficina usa seu conteúdo empacotado. A tela de atividade e a biblioteca têm papéis distintos na navegação.

- [Biblioteca de redações](../../services/frontend/src/features/writing/library/)
- [Leitor de propostas](../../services/frontend/src/features/writing/reader/)
- [Modelos comentados](../../services/frontend/src/features/writing/model/)
- [Repertórios](../../services/frontend/src/features/writing/reference/)
- [Atividade da oficina de redação](../../services/frontend/src/features/writing/activity/)
- [Coleções no backend](../../services/backend/crates/functionality/src/handlers/catalog/writing/works.rs)

As listagens de propostas e modelos devolvem `facets`: instituições e anos das propostas verificadas e bancas escritas, instituições e anos dos modelos, sempre sobre toda a coleção. As duas aceitam `sort=oldest`, e os repertórios mantêm a ordem pelo nome. A barra da oficina usa essas facetas nas propostas e nos modelos e acrescenta **Ordenar** pela mesma regra do arquivo de provas.

- [Facetas da oficina](../../services/backend/crates/functionality/src/queries/catalog/writing/facets.rs)
- [Ordem e facetas por coleção](../../services/backend/crates/functionality/src/queries/catalog/writing/collection.rs)
- [Filtros da oficina no site](../../services/frontend/src/features/writing/library/filters.tsx)
- [Ordem da oficina no navegador](../../tests/suites/features/practice/order/writing.spec.ts)

Verificação direcionada. Confira os filtros de eixos, temas e anos, a leitura de propostas e redações com o acervo local e o rascunho salvo na atividade da oficina.

- [Filtros de redação](../../services/backend/crates/functionality/tests/boundaries.rs)
- [Facetas e ordem da oficina em SQLite](../../services/backend/crates/functionality/src/queries/catalog/writing/facets.rs)
- [Oficina no navegador](../../tests/suites/features/practice/workshop/frame.spec.ts)
- [Linhas da oficina](../../tests/suites/features/practice/writing/library.spec.ts)
- [Seleção das abas da oficina](../../tests/suites/features/practice/writing/tabs.spec.ts)

## Caderno, revisões e caderno de erros

O caderno reúne anotações, tentativas, progresso e planejamento de quem entrou na conta. Sem sessão, as páginas do caderno mostram a entrada renderizada no servidor e nada é lido nem gravado. Cada conta tem o próprio banco IndexedDB, as coleções permitem localizar registros e confirmar sua remoção, e as abas sob o cabeçalho levam às ferramentas com contadores. Na primeira entrada, o caderno oferece adicionar as anotações guardadas antes no aparelho. A lista das coleções junta à aula concluída a atividade de treino concluída da mesma aula, e **Continuar estudando**, no Início, usa a mesma lista depois de esperar a primeira troca do caderno com a conta, como o leitor.

- [Moldura e painéis do caderno](../../services/frontend/src/features/notebook/layout/)
- [Coleções do caderno](../../services/frontend/src/features/notebook/collection/)
- [Registros locais](../../services/frontend/src/features/sync/local/)
- [Conta ativa](../../services/frontend/src/features/sync/profile/)
- [Páginas e entrada do visitante](../../services/frontend/src/features/notebook/screens/)
- [Banco do navegador](../../services/frontend/src/features/sync/database/)

O calendário de revisões e o caderno de erros usam o histórico da conta. Os motivos de erro são salvos junto à tentativa e ajudam a localizar registros. Quando uma revisão precisa de outra questão, o serviço público oferece candidatos publicados e elegíveis nos assuntos com suporte. A ausência de candidatos ou de histórico limita as sugestões exibidas.

- [Calendário de revisões e motivos de erro](../../services/frontend/src/features/notebook/review/)
- [Questões elegíveis](../../services/backend/crates/functionality/src/handlers/notebook/offline/reviews.rs)

Verificação direcionada. Cubra a separação entre contas, a entrada do visitante, a reabertura de notas e a remoção confirmada.

- [Teste de separação entre contas](../../services/frontend/tests/sync/owners/accounts.test.ts)
- [Entrada do visitante](../../tests/suites/features/notebook/account/guest.spec.ts)
- [Coleções no navegador](../../tests/suites/features/notebook/records/collections.spec.ts)
- [Início à espera do caderno e aula juntada ao treino](../../tests/suites/features/notebook/resume/home.spec.ts)
- [Primeira visita ao Início medida quadro a quadro](../../tests/suites/features/notebook/resume/first.spec.ts)
- [Confirmação após duas teclas Escape](../../tests/suites/features/notebook/removal/dialog.spec.ts)
- [Menu de configurações, sincronização e linhas com link](../../tests/suites/features/notebook/layout/menu.spec.ts)
- [Exclusão do caderno](../../services/frontend/tests/sync/local/erase.test.ts)
- [Tentativa e motivo](../../tests/suites/features/practice/question/hints.spec.ts)
- [Trecho, prova e número no caderno de erros](../../services/frontend/tests/sync/local/answers.test.ts)

## Leitura sem rede

A biblioteca offline lista conjuntos que o acervo pode fornecer. O usuário prepara o pacote antes de ficar sem conexão, e o navegador grava a versão disponível no aparelho. A preparação reúne a aula, as atividades elegíveis e os recursos que o leitor precisa abrir. O Service Worker atende o caminho de leitura sem rede, e o leitor consulta o conjunto local. Sem conjunto preparado, a leitura depende do catálogo e da conexão. O leitor guardado nunca traz dados de conta: a sessão vem da API ou, sem rede, da última conta confirmada no aparelho, e a saída ou a troca de conta apaga o leitor, seus caches e as aulas baixadas pela conta anterior. Os exemplos resolvidos usam as janelas do leitor de aulas, e a folha do leitor sem rede acrescenta o tamanho de leitura e a resolução expansível que o leitor online aplica à própria página.

- [Biblioteca de downloads](../../services/frontend/src/features/offline/library/)
- [Preparação de conjuntos para download](../../services/frontend/src/features/offline/download/)
- [Armazenamento local dos conjuntos offline](../../services/frontend/src/features/offline/storage/)
- [Leitor offline](../../services/frontend/src/features/offline/reader/)
- [Dono das leituras do aparelho](../../services/frontend/src/features/sync/owner/)
- [Exemplos no leitor sem rede](../../services/frontend/src/styles/notebook/reader/examples.css)
- [Pacotes na API](../../services/backend/crates/functionality/src/handlers/notebook/offline/packages.rs)

Verificação direcionada. Abra o leitor em uma nova aba já sem rede para confirmar que a leitura e seus módulos foram preparados. Abra também os exemplos de um conjunto salvo e confira a janela e a resolução. Os testes menores cobrem política de origem e pacotes anteriores.

- [Jornada offline](../../tests/suites/features/notebook/offline/reader.spec.ts)
- [Privacidade entre contas sem rede](../../tests/suites/features/notebook/privacy/others.spec.ts)
- [Dono e limpeza das leituras](../../services/frontend/tests/sync/worker/owner/leave.test.ts)
- [Política do Service Worker](../../services/frontend/tests/sync/worker/policy/assets.test.ts)
- [Compatibilidade dos pacotes](../../services/frontend/tests/notebook/offline/legacy.test.ts)

## Caderno na conta e tempo real

O caderno pertence à conta de estudante e só funciona com uma sessão completa, nos dois modos de instalação. O navegador guarda a cópia local e troca as mudanças com `/api/notebook/changes` usando versões e o cursor da conta. O backend valida cada registro, cifra o conteúdo com a chave do servidor e grava o lote com controle otimista de versão, conferindo a cota no mesmo lote D1. Um conflito devolve a cópia do servidor para a regra de mesclagem do aparelho.

- [Rotas do caderno da conta](../../services/backend/crates/functionality/src/services/notebook/sync/)
- [Validação, cifra e SQL dos registros](../../services/backend/crates/functionality/src/services/notebook/records/)
- [Esquema D1 do caderno](../../services/backend/migrations/0125_notebook.sql)
- [Remoção dos cofres](../../services/backend/migrations/0126_vault_removal.sql)

Depois de gravar, o Worker avisa a sala da conta, um Durable Object que mantém os WebSockets de `/api/notebook/live` pela API de hibernação. A sala envia às outras abas somente o novo cursor e a aba de origem, e cada aparelho lê as mudanças no D1. A saída da conta fecha as conexões daquela sessão, e um alarme fecha as conexões de sessões vencidas.

- [Sala em tempo real](../../services/backend/crates/functionality/src/services/notebook/live/)
- [Troca com a API no navegador](../../services/frontend/src/features/sync/exchange/)
- [Socket, consulta e fila no navegador](../../services/frontend/src/features/sync/live/)

Para fechar a janela de uma troca de conta, a aba envia em `X-Atlas-Student` o `id` da sessão que conhece, e a conexão em tempo real envia o mesmo valor no parâmetro `student`, porque o navegador não põe cabeçalhos próprios no WebSocket. O backend compara o valor com a sessão e responde `409 OWNER_MISMATCH` antes de ler, gravar ou chamar a sala. A recusa do WebSocket chega ao navegador como uma conexão que não abriu, então a aba consulta a sessão de novo antes de reconectar. No site, o cliente do caderno envia a conta da página nas trocas e nas duas exclusões, e o socket a leva em `student`. Uma recusa `OWNER_MISMATCH` ou uma sessão de outra conta encerra a sincronização, fecha o socket e recarrega a aba, pelo mesmo caminho da troca de conta entre abas. As rotas, o cabeçalho e o parâmetro ficam fora do OpenAPI distribuído.

- [Conferência da conta esperada](../../services/backend/crates/functionality/src/services/notebook/sync/access.rs)
- [Abertura da conexão em tempo real](../../services/backend/crates/functionality/src/handlers/notebook/live/socket.rs)
- [Conta esperada no navegador](../../services/frontend/src/features/sync/live/)
- [Cabeçalho e endereço no cliente](../../services/frontend/tests/sync/remote/socket/connection.test.ts)
- [Aba com a conta anterior](../../tests/suites/features/notebook/account/session.spec.ts)

Verificação direcionada. Cubra a recusa sem sessão nos dois modos, o isolamento entre contas, os conflitos, os limites, a exclusão do caderno e o aviso entre duas abas da mesma conta.

- [Contratos HTTP do caderno](../../services/backend/crates/application/tests/notebook/)
- [Regras internas, cifra e SQL](../../services/backend/crates/functionality/src/services/notebook/records/)
- [Migração dos cofres](../../services/backend/crates/infrastructure/tests/notebook/migration.rs)
- [Avisos em tempo real](../../tests/suites/features/notebook/live/rooms.test.ts)
- [Dois aparelhos no navegador](../../tests/suites/features/notebook/live/devices.spec.ts)
- [Mesclagem e envio](../../services/frontend/tests/sync/merge/edits.test.ts)
- [Conta esperada na conexão em tempo real](../../tests/suites/features/notebook/live/owner.test.ts)

## Conta do estudante

A entrada, o cadastro, a confirmação do cadastro, a recuperação de senha e o acesso da equipe abrem numa janela sobre a página atual. Para quem não entrou, `features/identity/access/browser.ts` liga o observador da janela, que intercepta os links de entrada da moldura e do Início, inclusive os endereços antigos `/entrar`, `/cadastro` e `/?conta=`, e o **Acesso da equipe** do menu **Mais**, grava o passo em `?acesso=entrar|cadastro|confirmacao|recuperar|equipe` e carrega a janela sob demanda. Os links entre os passos trocam o conteúdo sem fechar a janela, que fecha com **Voltar** do navegador e, exceto durante um envio, com Escape, **Fechar** ou um clique no fundo, devolvendo o foco a quem a abriu. Com login obrigatório, o Worker leva um caminho protegido sem sessão para `/?acesso=entrar`, com `next` nos caminhos de estudo. Os convites para entrar do caderno, das aulas, dos treinos e da prática apontam direto para `/?acesso=entrar&next=<página>`, ou `acesso=cadastro` no **Criar conta** do caderno, sem passar pelos endereços antigos. Depois de entrar, a pessoa segue para `next`, que só aceita caminhos relativos da mesma origem; sem ele, continua na mesma página, já com a sessão, numa instalação aberta, ou vai ao painel quando o login é obrigatório. Sem JavaScript, os endereços antigos mostram a página completa, e a confirmação do e-mail e a redefinição de senha, que chegam por link, continuam em página própria. Sem envio de e-mail configurado, a recuperação explica que a instalação não envia e-mails de recuperação, lista os próximos passos e oferece **Voltar para a entrada**.

- [Janela de acesso](../../services/frontend/src/features/identity/dialog/)
- [Passos, endereço e destino seguro](../../services/frontend/src/features/identity/links/)
- [Ligação da janela para quem não entrou](../../services/frontend/src/features/identity/access/browser.ts)
- [Cartão de conta na página e na janela](../../services/frontend/src/features/identity/layout/status.tsx)
- [Redirecionamento das rotas protegidas](../../services/frontend/src/features/identity/session/navigation.ts)
- [Recuperação indisponível](../../services/frontend/src/features/factors/verification/status.tsx)
- [Acesso da equipe](../../services/frontend/src/features/identity/staff/login.tsx)
- [Estilos da janela de acesso](../../services/frontend/src/styles/identity/dialog/access.css)

**Minha conta** usa o modo de configurações da moldura. O menu lateral troca as seções pelo menu **Configurações da conta**, registrado para `/conta`, e o conteúdo fica numa coluna com seções separadas por fios e linhas de configuração. As páginas são **Perfil** (`/conta`), com o e-mail, o nome de usuário, o cargo e **Sair da conta**; **Segurança** (`/conta/seguranca`), com a troca de senha, a verificação em duas etapas e a recuperação por e-mail; **Aparência** (`/conta/aparencia`), com o tema e a pausa das animações; e **Caderno** (`/conta/caderno`), com o acesso ao caderno e **Apagar meu caderno**. Sem sessão, essas rotas levam à entrada. Para editores e administradores, o menu acrescenta os grupos da área editorial. Essa composição fica no registro dos menus da aplicação, para que a identidade não dependa do editor.

- [Páginas da conta](../../services/frontend/src/features/identity/account/)
- [Segurança](../../services/frontend/src/features/factors/security/)
- [Aparência e caderno](../../services/frontend/src/features/identity/preferences/)
- [Moldura, seções e menu da conta](../../services/frontend/src/features/identity/settings/)
- [Registro dos menus de configurações](../../services/frontend/src/application/routing/settings.ts)
- [Menu e páginas do modo de configurações](../../services/frontend/src/ui/settings/)
- [Sessão, perfil e senha no backend](../../services/backend/crates/functionality/src/handlers/accounts/student/)

A troca de senha encerra as sessões e leva à entrada com o aviso de senha alterada. **Apagar meu caderno** pede confirmação numa janela que começa em **Cancelar** e envia `DELETE /api/notebook`. Enquanto o pedido aguarda, Escape não fecha a janela, e uma recusa aparece na própria janela; ao concluir, a janela fecha com a animação de saída e a página anuncia a exclusão.

Verificação direcionada. Na janela de acesso, confira a troca de passo, o fechamento com a devolução do foco, a chegada na mesma página ou em `next`, a recusa de um destino de outra origem e os endereços antigos, no computador e no celular. Confira também a persistência do nome de usuário, a expansão das linhas pelo teclado, os métodos de verificação em **Segurança**, o tema e a pausa das animações, a confirmação e a recusa de **Apagar meu caderno** e os menus de cada cargo.

- [Janela de acesso na instalação aberta](../../tests/suites/features/access/dialog/window.spec.ts)
- [Janela de acesso com login obrigatório](../../tests/suites/features/access/dialog/landing.spec.ts)
- [Passos e destino da janela](../../services/frontend/tests/identity/forms/dialog.test.ts)
- [Perfil e formulários da conta](../../tests/suites/features/profile/account/name.spec.ts)
- [Métodos de verificação em Segurança](../../tests/suites/features/identity/factors/enroll.spec.ts)
- [Aparência da conta](../../tests/suites/features/profile/appearance/appearance.spec.ts)
- [Exclusão do caderno](../../tests/suites/features/profile/notebook/erase.spec.ts)
- [Menus da conta e da área editorial](../../services/frontend/tests/admin/navigation/account.test.ts)

## Área editorial, transferência e mídia

A área editorial (`/admin`) exige autenticação editorial e usa o modo de configurações da moldura. Sem sessão editorial, a página mostra o acesso da equipe, que o link **Acesso da equipe** do menu **Mais** também abre na janela de acesso. Com a sessão, o menu **Área editorial** reúne **Conta**, **Administração**, **Coleções**, **Ferramentas** e **Acesso**; a **Auditoria** e o grupo **Acesso** pertencem aos administradores, e o servidor recusa essas páginas aos editores. A **Visão geral** mostra o total de cada coleção, o menu **Criar registro** e os atalhos de transferência e, para administradores, as alterações recentes. As coleções aparecem em tabelas densas, com a busca da barra de filtros, a contagem no título da caixa, ações em cada linha e paginação. Os formulários de **Contas**, **Políticas de acesso** e **Seções do site** trazem o envio no rodapé da caixa. O backend valida cookies de sessão e expiração nas consultas privadas, além de origem e CSRF em operações de escrita. Na troca de senha, o lote do D1 confere se a sessão continua ativa antes de registrar a ação, revogar as sessões anteriores e emitir a nova. O editor trabalha com um inventário separado do catálogo público e pode cadastrar conteúdo mesmo em uma instalação vazia. Fora da área editorial, a sessão editorial própria continua com a linha da conta: o SSR consulta `/api/admin/me` só quando o pedido traz o cookie dessa sessão e não há sessão de estudante, o menu da conta acrescenta **Área editorial**, e a página sai com `Cache-Control: private, no-store`.

- [Escolha e moldura das páginas editoriais](../../services/frontend/src/features/editor/layout/)
- [Menu e grupos da área editorial](../../services/frontend/src/features/editor/navigation/groups.ts)
- [Registro dos menus de configurações](../../services/frontend/src/application/routing/settings.ts)
- [Visão geral](../../services/frontend/src/features/editor/overview/)
- [Sessão editorial no frontend](../../services/frontend/src/features/editor/session/)
- [Tabelas das coleções](../../services/frontend/src/features/editor/records/)
- [Contas e políticas de acesso](../../services/frontend/src/features/admin/students/)
- [Conta editorial no backend](../../services/backend/crates/functionality/src/services/accounts/access/)
- [Consulta da equipe no SSR](../../services/frontend/src/application/access/session.ts)
- [Conta da equipe no menu](../../services/frontend/src/ui/settings/nav/menu.ts)

O formulário organiza os campos rotulados em seções e reúne a situação e as ações numa coluna lateral; no celular, **Salvar registro** fica fixo ao pé da tela. Ele mantém a revisão do registro durante a edição. Nas questões, cada alternativa traz o rádio **Correta**, que marca o gabarito na própria linha, com **Sem gabarito** abaixo da lista e, para um gabarito importado fora das letras, **Manter o gabarito importado**; o campo `answer` gravado não muda. O backend valida campos e vínculos e rejeita concorrência quando a revisão mudou, e a página mostra a versão atual para que a pessoa a adote como base. A exclusão pede confirmação numa janela que começa em **Cancelar**. Na lista de cada coleção do acervo, sem busca e com registros, **Excluir todas as aulas**, ou o nome da coleção, abre uma janela que conta os registros, diz o que sai junto e só libera a exclusão com o nome da coleção digitado; o backend confere `?confirm=` com a coleção do caminho e apaga a coleção e o que depende dela num só lote, com uma entrada `purge` no histórico. Transcrição, publicação e campos avançados ficam na fronteira editorial. Projeções públicas mostram os dados necessários à leitura e filtram metadados editoriais.

- [Formulário de registro no frontend](../../services/frontend/src/features/editor/detail/)
- [Alternativas e gabarito na mesma linha](../../services/frontend/src/features/editor/controls/choices.tsx)
- [Revisão no frontend](../../services/frontend/src/features/editor/revision/)
- [Exclusão em massa no frontend](../../services/frontend/src/features/editor/purge/)
- [Exclusão em massa no backend](../../services/backend/crates/functionality/src/handlers/editor/mutation/purge.rs)
- [Cascata da exclusão em massa](../../services/backend/crates/functionality/src/queries/editor/purge/)
- [Gravações editoriais no backend](../../services/backend/crates/functionality/src/handlers/editor/mutation/)
- [Controle de revisões editoriais](../../services/backend/crates/functionality/src/services/editor/records/transcription.rs)

**Importar e exportar** (`/admin/transferir`) reúne as duas operações numa página. A exportação autenticada planeja volumes de uma mesma revisão e os apresenta na ordem de restauração. A importação envia os volumes em ordem, retoma o envio no primeiro volume pendente e soma os recibos, com links para dar nome a cada categoria provisória e revisar as disciplinas, as etapas e as aulas criadas. O backend valida o arquivo, confere o volume com o acervo e aplica os registros permitidos. Uma aula nova que chega sem etapa entra como rascunho na etapa **Aulas importadas** da disciplina da sua ordem de estudo, e uma etapa citada que falta no site recebe um registro provisório com o mesmo ID. Um volume que atualiza registros ausentes, aponta para registros que não existem ou repete o endereço de outro registro recebe `409 PACKAGE_CONFLICT` com uma mensagem que nomeia o caso, e a página mostra o nome do volume antes dela. A mídia passa por estágio no R2 e é publicada pela vinculação do catálogo no D1. Uma chave registrada já pode ser aberta pela rota de mídia, inclusive se o arquivo estiver associado a um rascunho. O caminho interno de origem fica restrito à transferência editorial.

- [Importação e recibo no frontend](../../services/frontend/src/features/admin/transfer/)
- [Exportação no frontend](../../services/frontend/src/features/admin/exports/)
- [Importar e exportar](../../services/backend/crates/functionality/src/services/editor/archive/)
- [Conferência da importação](../../services/backend/crates/functionality/src/services/editor/integrity/)
- [Colocação das aulas importadas](../../services/backend/crates/functionality/src/services/editor/placement/)
- [Estágio e publicação](../../services/backend/crates/functionality/src/services/editor/media/)
- [Entrega de mídia](../../services/backend/crates/functionality/src/services/library/delivery.rs)

Verificação direcionada. Confira bloqueio sem sessão, troca de senha, cookies, edição concorrente e separação entre resposta editorial e pública. Os testes de arquivos cobrem preparação da importação, o recibo e a preservação dos bytes. No navegador, as jornadas da equipe percorrem o acesso, a **Visão geral**, as tabelas, a auditoria, a exclusão confirmada e o botão em espera, e outra jornada marca e grava o gabarito pela linha da alternativa no editor de questões.

- [Sessão na gravação](../../services/backend/crates/functionality/src/services/accounts/access/identity.rs)
- [Contratos HTTP](../../services/backend/crates/application/tests/contracts/)
- [Formulários e gravações](../../services/frontend/tests/editor/records/values.test.ts)
- [HTML e rotas editoriais](../../services/frontend/tests/editor/request/pages.test.ts)
- [Conta da equipe fora da área editorial](../../services/frontend/tests/header/team.test.ts)
- [Menus da área editorial](../../services/frontend/tests/admin/navigation/editorial.test.ts)
- [Teste de importação de volumes](../../services/frontend/tests/editor/transfer/import.test.ts)
- [Recibo da importação](../../services/frontend/tests/admin/transfer/receipt.test.ts)
- [Aulas criadas pela importação](../../tests/suites/platform/recovery/placement.test.ts)
- [Teste de preservação de arquivos binários](../../services/backend/crates/functionality/src/services/editor/archive/package.rs)
- [Jornadas da equipe no navegador](../../tests/suites/features/entry/team/)
- [Gabarito na linha da alternativa](../../tests/suites/features/entry/editor/choices.spec.ts)
- [Exclusão em massa no navegador](../../tests/suites/features/entry/records/purge.spec.ts)
- [Exclusão em massa por HTTP](../../services/backend/crates/application/tests/purge/section.rs)

## Categorias, disciplinas, etapas e ícones

A equipe editorial cadastra as categorias de disciplina, as disciplinas e suas etapas pelas mesmas rotas genéricas das outras coleções. A gravação valida as colunas, combina a alteração com o registro anterior e confere antes do lote o ícone, o identificador e o vínculo com a categoria ou a disciplina. O lote repete as guardas de existência e revisão. A exclusão de um registro com dependentes recebe uma mensagem que indica o que mover. O ícone é uma chave do catálogo 3D ou uma imagem enviada pelo upload editorial, e a mídia em uso como ícone não pode ser excluída.

- [Seções editoriais](../../services/backend/crates/functionality/src/models/editor/records/section.rs)
- [Regras curriculares](../../services/backend/crates/functionality/src/services/editor/curriculum/)
- [Regras de ícone](../../services/backend/crates/functionality/src/services/editor/content/icon.rs)
- [Dependentes e guardas de vínculo](../../services/backend/crates/functionality/src/queries/editor/relations/)

As leituras públicas recebem o ícone e o resumo da categoria pelas visões do D1, então o curso, as facetas da biblioteca, as aulas, as trilhas e os totais por área usam a mesma projeção. A migração cria as categorias a partir das áreas já usadas. A transferência exporta as categorias antes dos assuntos e das disciplinas, e a importação valida os ícones e cria categorias provisórias para áreas sem cadastro.

- [Migração das categorias](../../services/backend/migrations/0123_categories.sql)
- [Filtros da biblioteca](../../services/backend/crates/functionality/src/queries/catalog/facets/lessons.rs)
- [Contrato público de ícone e categoria](../../services/backend/crates/interface/src/contracts/types/category.rs)
- [Execução da importação](../../services/backend/crates/functionality/src/services/editor/intake/)

Na área editorial, as coleções **Categorias**, **Disciplinas** e **Etapas** usam o formulário genérico do editor. A categoria da disciplina e a disciplina da etapa são listas carregadas com o registro, e a aula mostra o nome da disciplina de cada etapa sugerida. Nas tabelas, as contagens de disciplinas e de etapas levam à família no registro, e cada linha oferece **Nova disciplina** ou **Nova etapa**. O registro de uma categoria lista as suas disciplinas e o de uma disciplina lista as etapas, com **Nova disciplina nesta categoria** e **Nova etapa nesta disciplina**. Esses atalhos abrem o formulário com o pai preenchido por `?categoria=` ou `?disciplina=`, que o carregador converte no valor inicial do campo. O seletor de ícone grava `iconPreset` ou `iconAssetId` e anula o outro campo na troca. A imagem própria passa pelo upload editorial antes de salvar o registro. As mensagens de recusa da API voltam para o campo correspondente ou para a ação de exclusão. No site, o mesmo componente desenha o ícone da disciplina, o da categoria ou o ícone neutro na faixa de áreas, nas linhas de cursos e trilhas e nas aberturas. Como a biblioteca é uma listagem sem raiz React, o navegador hidrata uma ilha para cada ícone 3D.

- [Seletor de ícone](../../services/frontend/src/features/editor/icons/)
- [Campos, erros e exclusão no formulário](../../services/frontend/src/features/editor/detail/)
- [Família e atalhos de criação no registro](../../services/frontend/src/features/editor/detail/family.tsx)
- [Colunas e ações das tabelas](../../services/frontend/src/features/editor/records/columns.ts)
- [Vínculo pré-preenchido no carregador](../../services/frontend/src/features/editor/session/model.ts)
- [Esquema dos campos editoriais](../../services/frontend/src/features/editor/fields/schema.ts)
- [Ícone de categorias e disciplinas](../../services/frontend/src/ui/emblem/)
- [Faixa de áreas e linhas de cursos](../../services/frontend/src/features/study/catalog/)
- [Ilhas das listagens estáticas](../../services/frontend/src/ui/catalog/hydrate.ts)

Verificação direcionada. Os testes de unidade cobrem as regras de campo, a lista de chaves, a ida e volta do arquivo e os pacotes anteriores. Os testes de banco cobrem a migração em um banco populado e as visões públicas. A suíte HTTP percorre a gravação, as recusas, a imagem enviada e os campos públicos validados contra o OpenAPI. No frontend, os testes de unidade cobrem o estado e a conversão do seletor, a ordem dos ícones e as colunas e ações das tabelas. As jornadas de navegador criam categoria, disciplina e etapa, enviam uma imagem própria, escolhem ícones pelo teclado, conferem os erros junto ao campo no computador e no celular e seguem a família da categoria até a disciplina e a etapa criadas com o vínculo preenchido.

- [Regras e chaves](../../services/backend/crates/functionality/src/services/editor/content/)
- [Migração e visões](../../services/backend/crates/infrastructure/tests/curriculum/)
- [Contratos HTTP](../../services/backend/crates/application/tests/curriculum/)
- [Seletor, ícone e formulário no frontend](../../services/frontend/tests/disciplines/)
- [Jornadas editoriais no navegador](../../tests/suites/features/disciplines/editor/)
- [Família e vínculo pré-preenchido no navegador](../../tests/suites/features/disciplines/curriculum/family.spec.ts)

## Seções ocultas

O administrador escolhe quais seções do site ficam visíveis aos estudantes: aulas, questões, provas, simulados, redações e treinos. A gravação usa a mesma autorização das políticas de acesso, confere no lote que a seção ainda está no estado lido e registra `hide` ou `show` no histórico. Depois da política de acesso, uma única camada associa cada leitura pública à sua seção pelo caminho e responde `404 SECTION_HIDDEN` a estudantes e visitantes. A busca, o inventário e o painel recebem a visibilidade de quem pede, devolvem listas vazias e zeram os totais das seções ocultas. Uma sessão completa de estudante com cargo de editor ou administrador vê todas as seções. O conteúdo de uma seção oculta continua funcionando dentro de uma seção visível, como as questões do simulado e as aferições usadas pelos treinos.

- [Chaves e caminhos das seções](../../services/backend/crates/functionality/src/models/library/section.rs)
- [Camada de verificação](../../services/backend/crates/functionality/src/handlers/library/sections.rs)
- [Consulta pública e gestão administrativa](../../services/backend/crates/functionality/src/services/library/sections.rs)
- [Visibilidade persistida e regras de acesso](../../services/backend/crates/functionality/src/models/library/visibility.rs)
- [Reconhecimento da equipe](../../services/backend/crates/functionality/src/services/accounts/access/delegated.rs)
- [Tabela das seções](../../services/backend/migrations/0124_sections.sql)
- [Busca sem os tipos ocultos](../../services/backend/crates/functionality/src/services/library/discovery.rs)

`GET /api/sections` responde sem sessão para que a navegação conheça as seções disponíveis antes do login. A gestão fica em `GET` e `PATCH /api/admin/sections`, fora do documento OpenAPI distribuído.

Na área editorial, **Seções do site** (`/admin/secoes`) mostra uma chave por seção, na ordem das chaves, com o nome e o que a seção reúne. No rodapé da caixa, **Salvar seções** envia só as seções alteradas, **Desfazer alterações** volta ao estado salvo e a nota conta as seções visíveis. Quando a gravação recebe `409 CONFLICT`, a página recarrega o estado atual e avisa que outra pessoa mudou as seções. No histórico, as entradas aparecem como **Ocultação** e **Exibição** do tipo **Seção do site**, com o nome da seção.

- [Página das seções do site](../../services/frontend/src/features/admin/visibility/panel.tsx)
- [Leitura e gravação das seções no frontend](../../services/frontend/src/features/admin/visibility/model.ts)
- [Rótulos do histórico](../../services/frontend/src/features/admin/history/terms.ts)

Verificação direcionada. Os testes internos cobrem a validação da alteração, as seções donas de cada caminho, a abertura para a equipe, a aferição compartilhada, a migração e o 404 documentado no OpenAPI. A suíte HTTP oculta e reabre seções como estudante, editor e administrador, nos modos restrito e aberto, e confere a busca, os totais, o painel e o histórico. No frontend, o teste de unidade confere o envio só das chaves alteradas e a leitura sem valores inválidos, e a jornada da equipe oculta uma seção, confere o histórico e recarrega as chaves num conflito.

- [Testes internos das seções](../../services/backend/crates/functionality/src/models/library/)
- [Regra de cargo da equipe](../../services/backend/crates/functionality/src/services/accounts/access/delegated.rs)
- [Contratos HTTP das seções](../../services/backend/crates/application/tests/sections/)
- [Gravação parcial das seções no frontend](../../services/frontend/tests/admin/navigation/sections.test.ts)
- [Seções do site no navegador](../../tests/suites/features/entry/sections/hide.spec.ts)

## Identidade do site

O administrador troca o nome completo, o nome curto e o ícone do site, e `icon: null` volta ao símbolo distribuído com o site. `GET /api/site` responde sem sessão, inclusive com login obrigatório, e sai com cache compartilhado de 60 segundos e a versão na ETag, para que o frontend renderize a marca sem uma leitura do D1 por página. A gestão em `GET` e `PATCH /api/admin/site` exige administrador, origem, CSRF e JSON. O ícone chega em base64 ou data URL no próprio `PATCH`, é reconhecido pelos bytes como PNG, WebP ou JPEG quadrado de 192 a 1024 pixels e até 512 KB, vai para o R2 com a chave do SHA-256 e passa a ser servido sem sessão, com cache imutável, por `/api/site/icon/{key}`. A rota só entrega ícones registrados pela administração, os substituídos continuam no endereço antigo e a chave estrangeira impede excluir o ícone em uso. Cada campo alterado grava `update` ou `restore` no histórico, com o tipo `site_identity`, e um pedido repetido não grava nada. Os e-mails de confirmação e recuperação usam o nome curto no assunto.

- [Rotas da identidade](../../services/backend/crates/functionality/src/handlers/accounts/site/identity.rs)
- [Lote de gravação e guarda de concorrência](../../services/backend/crates/functionality/src/queries/accounts/site/write.rs)
- [Validação do pedido](../../services/backend/crates/functionality/src/services/accounts/site/fields.rs)
- [Arquivo enviado e dimensões](../../services/backend/crates/functionality/src/services/accounts/site/image.rs)
- [Rota pública do ícone](../../services/backend/crates/functionality/src/handlers/accounts/site/icon.rs)
- [Tabelas da identidade e dos ícones](../../services/backend/migrations/0128_identity.sql)
- [Contrato público](../../services/backend/crates/interface/src/contracts/site/)
- [Leituras abertas na política de acesso](../../services/backend/crates/functionality/src/handlers/accounts/policy/gate.rs)

No console editorial, a página **Identidade do site** (`/admin/identidade`), no grupo **Acesso**, lê a identidade em `GET /api/admin/site`, prepara o ícone no navegador, recortando o centro e reduzindo para um PNG de até 512 px e 512 KB, mostra a prévia na marca da barra, no favicon da aba e no ícone do celular e envia só os campos alterados em `PATCH /api/admin/site`, com `icon: null` para voltar ao símbolo padrão. Depois de salvar, a própria página adota a identidade nova na marca, no título e no favicon; num `409 CONFLICT`, recarrega a identidade atual e avisa que outra pessoa a mudou.

- [Página da identidade do site](../../services/frontend/src/features/admin/brand/panel.tsx)
- [Campos do nome e do ícone](../../services/frontend/src/features/admin/brand/fields.tsx)
- [Prévia da marca, da aba e do celular](../../services/frontend/src/features/admin/brand/preview.tsx)
- [Rascunho, validação e gravação](../../services/frontend/src/features/admin/brand/model.ts)
- [Preparo do ícone quadrado](../../services/frontend/src/ui/media/square.ts)

O SSR lê a identidade pública em `GET /api/site` pelo cache do Worker do frontend, com 10 segundos na memória do isolado e 60 segundos no cache da borda, e a coloca no estado da página. `SiteProvider` a distribui à marca, aos títulos e aos textos que nomeiam o site, e o navegador a adota para as raízes React separadas. O cabeçalho do documento leva o nome da aplicação, o favicon, o ícone de toque e o manifesto versionado, que o Worker serve em `/manifest.webmanifest`. Um `PATCH /api/admin/site` aceito descarta a cópia guardada. O service worker do leitor sem rede guarda o ícone personalizado citado no leitor.

- [Identidade, padrão e validação](../../services/frontend/src/ui/brand/site.ts)
- [Contexto da identidade](../../services/frontend/src/ui/brand/context.tsx)
- [Marca das barras](../../services/frontend/src/ui/brand/brand.tsx)
- [Etiquetas do cabeçalho do documento](../../services/frontend/src/ui/brand/head.tsx)
- [Cache da identidade no Worker](../../services/frontend/src/application/site/cache.ts)
- [Manifesto web](../../services/frontend/src/application/site/manifest.ts)
- [Ícones padrão gerados no build](../../services/frontend/scripts/assets/output/brand.ts)
- [Ícone guardado com o leitor sem rede](../../services/frontend/src/features/sync/worker/policy.ts)

Verificação direcionada. Os testes internos cobrem a validação dos nomes e do corpo, o plano de mudanças, os formatos e limites do ícone, a migração, a proteção do ícone em uso e a guarda de concorrência. A suíte HTTP percorre as recusas por cargo, CSRF, origem e tipo do corpo, a renomeação, o envio e a troca do ícone, o cache e o `304` das duas leituras públicas, a validação contra o OpenAPI, a restauração do padrão e o histórico, nos modos restrito e aberto. No frontend, os testes de unidade validam a identidade recebida, o cache da memória e da borda, a troca depois de uma gravação, o manifesto, o HTML sem JavaScript de várias páginas com uma identidade personalizada e o painel, e as jornadas de navegador trocam o nome e o ícone, conferem cada lugar onde a marca aparece, restauram o padrão e recusam o painel a quem não é administrador, no computador e no celular.

- [Testes internos da identidade](../../services/backend/crates/functionality/src/services/accounts/site/)
- [Contratos HTTP da identidade](../../services/backend/crates/application/tests/site/)
- [Identidade e marca no frontend](../../services/frontend/tests/brand/)
- [Painel da identidade no frontend](../../services/frontend/tests/admin/brand/panel.test.ts)
- [Ícone do leitor sem rede](../../services/frontend/tests/sync/worker/policy/assets.test.ts)
- [Identidade do site no navegador](../../tests/suites/features/brand/)

## Saúde e observabilidade opcional

A rota de saúde auxilia a inicialização do ambiente local e as verificações do serviço. O Worker do backend atribui um identificador à requisição para correlação. Com monitoramento ativado na instalação, a aplicação registra falhas internas por categoria e status. Para falhas HTTP, o evento inclui também o identificador da requisição. Erros da tarefa agendada de manutenção usam a categoria correspondente. O evento de aplicação omite corpos, cookies, URLs e detalhes brutos do provedor.

- [Rota de saúde](../../services/backend/crates/functionality/src/services/library/health.rs)
- [Eventos do Worker](../../services/backend/crates/application/src/handlers/fetch.rs)
- [Monitoramento](../../services/backend/crates/infrastructure/src/services/monitoring/)
- [Operação e configuração de monitoramento](../guides/operations.md)

Verificação direcionada. Confira a identificação nas respostas e a forma dos eventos quando a emissão está habilitada.

- [Identidade HTTP](../../services/backend/crates/application/tests/contracts/catalog/requests.rs)
- [Campos de monitoramento](../../services/backend/crates/infrastructure/src/services/monitoring/incident.rs)
