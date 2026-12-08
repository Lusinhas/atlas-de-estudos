# Recursos da plataforma

Este guia acompanha as ações do usuário desde a página ou o controle até a consulta, a gravação e o teste correspondente. Use a [especificação](../../SPEC.md) para conferir os contratos HTTP e os limites e a [arquitetura](../../ARCHITECTURE.md) para localizar as fronteiras entre Workers, armazenamento e navegador.

## Entrada, renderização e movimento

A página inicial apresenta a abertura com a pilha de livros em 3D, os caminhos de estudo, exemplos de uso do caderno e atalhos para as áreas do Atlas. Essas seções podem aparecer em uma instalação com catálogo vazio. O frontend resolve o endereço e, para páginas dependentes do acervo, consulta a API interna antes de renderizar o HTML. A passagem pelo binding deve conservar o contexto da solicitação sem expor ao navegador o ambiente do backend.

- [Módulo da página inicial](../../services/frontend/src/features/home/)
- [Worker do frontend](../../services/frontend/src/application/worker/)
- [Resolução da página](../../services/frontend/src/application/routing/request.ts)
- [Carregamento no servidor](../../services/frontend/src/application/server/load.ts)

A renderização no servidor torna o texto e os links disponíveis sem JavaScript. A hidratação conecta os controles de estudo e os estados interativos. O cliente usa transições nas trocas de seção e respeita a preferência por movimento reduzido. O botão **Pausar animações** da linha de estado marca a raiz com `data-motion="paused"` e guarda a escolha no aparelho. A faixa corrida e as demais animações em laço param onde estão, e as cenas 3D mostram um quadro parado, como no movimento reduzido. A tela do leitor offline tem composição própria.

- [Renderização de HTML no servidor](../../services/frontend/src/application/server/render.tsx)
- [Aplicação no navegador](../../services/frontend/src/application/client/app.tsx)
- [Transições entre seções](../../services/frontend/src/application/client/motion.ts)
- [Pausa das animações](../../services/frontend/src/ui/appearance/motion.ts)
- [Tema claro, escuro ou do sistema](../../services/frontend/src/ui/appearance/theme.ts)
- [Cenas 3D](../../services/frontend/src/ui/scene/)

Verificação direcionada. Os testes de navegador cobrem texto sem JavaScript, navegação por teclado e movimento reduzido. No Início, conferem a entrada da abertura sem deslocamento, o download do renderizador só quando uma cena aparece, as caixas vazias sem WebGL, a largura da faixa corrida e o botão de pausa depois de recarregar. O teste de privacidade do Worker verifica a fronteira das requisições da aplicação.

- [Teste de cabeçalho e renderização](../../tests/suites/features/navigation/frame/header.spec.ts)
- [Teste de movimento do Início](../../tests/suites/features/entry/home/motion.spec.ts)
- [Teste de movimento no navegador](../../tests/suites/features/navigation/motion/motion.spec.ts)
- [Teste de privacidade do Worker](../../services/frontend/tests/worker/privacy.test.ts)

## Navegação e busca

O cabeçalho reúne marca, busca e atalhos pessoais na faixa superior, acima das seções de estudo. Até 860 px, as seções e os atalhos ficam no painel do botão **Menu**. A marca de seleção desliza até a aba de destino assim que a navegação começa, continua o movimento na página nova pela View Transition e volta se o pedido for cancelado. As faixas de abas da área editorial e da oficina de redação usam o mesmo estilo de marca, recortado aba por aba, e o mesmo acompanhamento da navegação. Entre 861 e 1279 px, os atalhos aparecem só com o ícone e continuam acessíveis pelo teclado, com nome acessível e dica.

- [Cabeçalho](../../services/frontend/src/ui/header/view/header.tsx)
- [Abas e atalhos](../../services/frontend/src/ui/header/view/links.tsx)
- [Destinos das seções](../../services/frontend/src/ui/header/order/sections.ts)
- [Deslizamento da seleção](../../services/frontend/src/ui/marks/slide.ts)
- [Recorte das faixas de abas](../../services/frontend/src/ui/marks/clip.ts)
- [Menu das telas estreitas](../../services/frontend/src/ui/header/motion/menu.ts)
- [Estilo da marca](../../services/frontend/src/styles/ui/marks/mark.css)
- [Transições da marca](../../services/frontend/src/styles/ui/marks/slide.css)

A busca recebe um termo, solicita os grupos de resultados públicos e prepara cartões por tipo de registro. O backend consulta as projeções e os índices do acervo, e a apresentação recorta trechos com a marcação necessária à leitura. Uma busca sem correspondências mostra um resultado vazio. O catálogo pode estar vazio sem impedir o uso do cabeçalho.

- [Busca no frontend](../../services/frontend/src/features/search/)
- [Descoberta no backend](../../services/backend/src/features/library/discovery.rs)
- [Índices de busca](../../services/backend/migrations/0106_search.sql)

Verificação direcionada. Confira seleção, foco e atalhos no navegador e trechos, fórmulas e links no teste da busca.

- [Atalhos do cabeçalho](../../tests/suites/features/navigation/controls/shortcuts.spec.ts)
- [Resultados da busca](../../services/frontend/tests/search/query.test.ts)

## Biblioteca, cursos e leitor de aula

A biblioteca permite localizar aulas publicadas e entrar em um curso. O backend monta o curso com aulas dos módulos, vínculos editoriais e ordem de estudo. A grade distingue etapas e complementos. O leitor usa essa organização para os vizinhos da sequência. Evite derivar uma segunda sequência no navegador ao alterar os cartões ou os vínculos. O catálogo sem aulas publicadas pode mostrar os filtros e os estados vazios, e um endereço sem material retorna conteúdo ausente.

- [Catálogo de aulas](../../services/frontend/src/features/study/catalog/)
- [Grade e etapas](../../services/frontend/src/features/study/curriculum/)
- [Consulta de curso](../../services/backend/src/features/study/reading/courses.rs)
- [Detalhe de aula](../../services/backend/src/features/study/reading/lessons.rs)

O endereço do leitor conserva o modo por meio do parâmetro público `modo`. A tela compartilha os dados da aula publicada, abre com a caixa da aula, que traz as ferramentas de leitura e a sequência de modos, apresenta cada modo em caixas numeradas pela mesma lista do sumário (`contents/entries.ts` e `boxes/numbers.ts`) e troca de modo pelo histórico do navegador, sem recarregar a página. Todos os modos terminam nas caixas de fontes e de anotações e no bloco **Ao terminar**, que reúne o resumo da leitura e da verificação, a conclusão e um único próximo passo calculado em `completion/next.ts`. O progresso, as anotações e a aprovação só são lidos e gravados no caderno quando `~/ui/session` indica uma sessão; para o visitante, o leitor mostra as ações de entrar com retorno à página.

| Modo | Caminho e condições | Referências |
| --- | --- | --- |
| Teoria | Divide o conteúdo da aula em capítulos e monta explicações, conceitos, figuras e referências conforme os dados publicados. Algumas aulas podem ativar atividades próprias quando o endereço coincide com o material previsto. | [Teoria](../../services/frontend/src/features/reading/sections/theory.tsx) |
| Exemplos | Seleciona exemplos vinculados ou escritos para a aula e monta os cartões e as resoluções disponíveis. | [Exemplos](../../services/frontend/src/features/reading/content/examples.tsx) |
| Exercícios | Apresenta práticas e, quando presente, a aferição, com uma folha por questão no padrão da página de questão e o resumo da nota. A correção no servidor confere a versão, os IDs e as escolhas e devolve o resultado da atividade. | [Exercícios](../../services/frontend/src/features/reading/actions/exercises.tsx)<br>[Verificação](../../services/frontend/src/features/reading/verification/assessment.tsx)<br>[Folha da questão](../../services/frontend/src/features/study/questions/group.tsx)<br>[Aferição no backend](../../services/backend/src/features/practice/assessments/) |
| Aula rápida | Abre uma leitura resumida depois que a leitura foi concluída e a aferição foi aprovada; passar na aferição registra a leitura pendente. O progresso fica no caderno da conta e aparece na própria sequência de modos; o visitante libera a aula rápida só durante a visita. | [Aula rápida](../../services/frontend/src/features/reading/quick/lesson.tsx)<br>[Estado de progresso](../../services/frontend/src/features/reading/progress/state.ts)<br>[Sequência com o estado](../../services/frontend/src/features/reading/modes/index.tsx)<br>[Bloco Ao terminar](../../services/frontend/src/features/reading/completion/closing.tsx) |

Verificação direcionada. Confira ordem de etapas, vizinhos e desbloqueio da leitura rápida.

- [Navegação Rust](../../services/backend/tests/catalog/navigation.rs)
- [Jornadas do leitor](../../tests/suites/features/study/reader/)
- [Fim da aula, notas de margem e tamanho do texto](../../tests/suites/features/study/reading/)
- [Sumário que acompanha a leitura](../../tests/suites/features/study/outline/)
- [Folhas da verificação](../../tests/suites/features/study/quiz/)
- [Visitante e estudante conectado](../../tests/suites/features/study/visitor/notebook.spec.ts)

## Estratégias, treinos e treino surpresa

As estratégias têm catálogo e endereços próprios. Reutilizam a leitura de conteúdo publicado, com navegação adequada à sequência das estratégias. Um treino organiza aulas-base e atividades persistidas por etapa. A contagem apresentada para a etapa deve corresponder aos itens disponíveis para estudo. Uma trilha sem material oferece somente os itens que o acervo possui. Na página da trilha, **Etapas do treino** tem um link por etapa e marca a etapa aberta como página atual; a troca de etapa só acontece ao seguir um desses links. A ação principal da abertura vem de `stages/next.ts`, e a conclusão de cada atividade só aparece para quem entrou na conta. O caminho das páginas de estudo usa os passos de `features/study/routing/trail.ts`, para que cada nível tenha o título da página de destino.

- [Seleção de estratégias](../../services/backend/src/features/study/reading/cards.rs)
- [Diretório de treinos](../../services/frontend/src/features/training/directory/)
- [Etapas no frontend](../../services/frontend/src/features/training/stages/)
- [Página da trilha e lista de etapas](../../services/frontend/src/features/training/track/)
- [Passos do caminho](../../services/frontend/src/features/study/routing/trail.ts)
- [Composição no backend](../../services/backend/src/features/study/training/)

O treino surpresa usa itens publicados da disciplina. O sorteio só acontece quando o estudante chega a uma aula diretamente de outra aula do mesmo curso, na mesma aba; a trilha compara o curso do endereço de saída com o da aula de chegada. Como o site envia `Referrer-Policy: no-referrer`, o navegador compara a entrada de origem da Navigation API com a saída registrada pela página anterior e, sem essa API, aceita a saída gravada desde o início da navegação atual. O navegador registra a atividade em curso e controla a continuidade ou a pausa com o estado local. A preparação offline consulta esse estado quando precisa preservar a sequência de um treino surpresa.

- [Sorteio e sessão do treino](../../services/frontend/src/features/training/attempt/)
- [Apresentação do desafio](../../services/frontend/src/features/training/challenge/)
- [Estado e chegada entre aulas](../../services/frontend/src/features/training/surprise/)
- [Restrição de download](../../services/frontend/src/features/offline/download/restriction.ts)

Verificação direcionada. Confira a retomada, a pausa e o agrupamento por etapa com o acervo local de teste.

- [Estado de treino](../../services/frontend/tests/study/training/state.test.ts)
- [Sorteio na troca de aulas](../../tests/suites/features/study/surprise/draws.spec.ts)
- [Desafio e pausa do treino surpresa](../../tests/suites/features/study/surprise/challenge.spec.ts)
- [Agrupamento curricular](../../services/backend/tests/catalog/stages.rs)

## Provas, cadernos e banco de questões

A lista de provas permite consultar bancas e edições e abrir um caderno com suas questões. A mesma questão pode ter número e gabarito diferentes conforme a ocorrência. A leitura em contexto conserva o caderno e calcula a próxima questão dentro dele. O banco usa filtros públicos e só lista questões com transcrição verificada. Um detalhe ainda em conferência apresenta o aviso correspondente e omite o enunciado. Em um acervo vazio, listas e resultados de filtros podem vir vazios.

- [Acervo de provas](../../services/frontend/src/features/exams/)
- [Banco de questões](../../services/frontend/src/features/questions/bank/)
- [Listagem e leitura no backend](../../services/backend/src/features/bank/)
- [Ocorrências em cadernos](../../services/backend/migrations/0104_membership.sql)

Verificação direcionada. Confira o gabarito e a numeração por caderno, a escolha de fase e o contexto ao seguir os links do inventário.

- [Teste de ocorrências em cadernos de prova](../../services/backend/tests/database/catalog/members.rs)
- [Navegação por caderno](../../services/frontend/tests/practice/bank/booklet.test.ts)
- [Filtro no navegador](../../tests/suites/features/practice/catalog/bank.spec.ts)
- [Limpeza e largura dos filtros](../../tests/suites/features/practice/catalog/filters.spec.ts)

## Respostas, pistas e simulados

O leitor de questões permite registrar uma tentativa, abrir a resolução quando disponível e revelar até duas pistas editoriais em sequência. As pistas vêm do material publicado. O registro da tentativa e do motivo de erro pertence ao caderno. Gabaritos contestados ou anulados exigem o tratamento previsto pelas regras de correção da questão.

- [Leitor e dados da questão](../../services/frontend/src/features/questions/reader/)
- [Exibição das pistas editoriais](../../services/frontend/src/features/questions/solution/guidance.tsx)
- [Correção e registro](../../services/frontend/src/features/questions/answer/)
- [Projeção pública](../../services/backend/src/features/bank/metadata/projection.rs)

O simulado sorteia questões elegíveis e associa cada item à revisão do gabarito. O navegador preserva as escolhas durante a sessão. Na correção, o backend mantém a ordem enviada e identifica itens alterados desde o sorteio. O sorteio só usa o conjunto existente no acervo, então pode retornar menos questões do que o solicitado.

- [Sessão do simulado](../../services/frontend/src/features/simulations/session/)
- [Interface do simulado](../../services/frontend/src/features/simulations/runner/)
- [Sorteio e correção](../../services/backend/src/features/practice/simulations/)

Verificação direcionada. O navegador cobre a sequência de pistas, o motivo do erro salvo e a retomada de um simulado. Os testes Rust cobrem revisão e gabaritos inelegíveis.

- [Pistas e motivo do erro](../../tests/suites/features/practice/question/hints.spec.ts)
- [Foco durante a gravação](../../tests/suites/features/practice/question/saving.spec.ts)
- [Retomada do simulado](../../tests/suites/features/practice/simulation/resume.spec.ts)
- [Teste de pontuação](../../services/backend/tests/catalog/scoring.rs)
- [Revisão de gabarito](../../services/backend/tests/database/storage/grading.rs)

## Redação, modelos, repertórios e oficina

A biblioteca de redações reúne propostas, modelos e repertórios. Propostas verificadas podem trazer textos de apoio e mídia. Modelos exibem o texto e os comentários do acervo e podem estar vinculados à proposta. Os recursos listáveis ficam vazios sem registros, enquanto a atividade própria da oficina usa seu conteúdo empacotado. A tela de atividade e a biblioteca têm papéis distintos na navegação.

- [Biblioteca de redações](../../services/frontend/src/features/writing/library/)
- [Leitor de propostas](../../services/frontend/src/features/writing/reader/)
- [Modelos comentados](../../services/frontend/src/features/writing/model/)
- [Repertórios](../../services/frontend/src/features/writing/reference/)
- [Atividade da oficina de redação](../../services/frontend/src/features/writing/activity/)
- [Coleções no backend](../../services/backend/src/features/writing/works.rs)

Verificação direcionada. Confira os filtros de eixos, temas e anos, a leitura de propostas e redações com o acervo local e o rascunho salvo na atividade da oficina.

- [Filtros de redação](../../services/backend/tests/catalog/boundaries.rs)
- [Oficina no navegador](../../tests/suites/features/practice/writing/workshop.spec.ts)
- [Linhas da oficina](../../tests/suites/features/practice/writing/library.spec.ts)
- [Seleção das abas da oficina](../../tests/suites/features/practice/writing/tabs.spec.ts)

## Caderno, revisões e caderno de erros

O caderno reúne anotações, tentativas, progresso e planejamento de quem entrou na conta. Sem sessão, as páginas do caderno mostram a entrada renderizada no servidor e nada é lido nem gravado. Cada conta tem o próprio banco IndexedDB, as coleções permitem localizar registros e confirmar sua remoção, e as abas sob o cabeçalho levam às ferramentas com contadores. Na primeira entrada, o caderno oferece adicionar as anotações guardadas antes no aparelho.

- [Moldura e painéis do caderno](../../services/frontend/src/features/notebook/layout/)
- [Coleções do caderno](../../services/frontend/src/features/notebook/collection/)
- [Registros locais](../../services/frontend/src/features/notebook/local/)
- [Conta ativa e importação](../../services/frontend/src/features/notebook/profile/)
- [Páginas e entrada do visitante](../../services/frontend/src/features/notebook/screens/)
- [Banco do navegador](../../services/frontend/src/features/notebook/database/)

O calendário de revisões e o caderno de erros usam o histórico da conta. Os motivos de erro são salvos junto à tentativa e ajudam a localizar registros. Quando uma revisão precisa de outra questão, o serviço público oferece candidatos publicados e elegíveis nos assuntos com suporte. A ausência de candidatos ou de histórico limita as sugestões exibidas.

- [Calendário de revisões e motivos de erro](../../services/frontend/src/features/notebook/review/)
- [Questões elegíveis](../../services/backend/src/features/notebook/public/reviews.rs)

Verificação direcionada. Cubra a separação entre contas, a entrada do visitante, a importação, a reabertura de notas e a remoção confirmada.

- [Teste de separação entre contas](../../services/frontend/tests/notebook/local/ownership.test.ts)
- [Entrada do visitante](../../tests/suites/features/notebook/account/guest.spec.ts)
- [Oferta de importação](../../tests/suites/features/notebook/account/imports.spec.ts)
- [Coleções no navegador](../../tests/suites/features/notebook/records/collections.spec.ts)
- [Confirmação após duas teclas Escape](../../tests/suites/features/notebook/records/dialog.spec.ts)
- [Menu de configurações, sincronização e linhas com link](../../tests/suites/features/notebook/layout/menu.spec.ts)
- [Exclusão do caderno](../../services/frontend/tests/notebook/local/erase.test.ts)
- [Tentativa e motivo](../../tests/suites/features/practice/question/hints.spec.ts)
- [Trecho, prova e número no caderno de erros](../../services/frontend/tests/notebook/local/answers.test.ts)

## Leitura sem rede

A biblioteca offline lista conjuntos que o acervo pode fornecer. O usuário prepara o pacote antes de ficar sem conexão, e o navegador grava a versão disponível no aparelho. A preparação reúne a aula, as atividades elegíveis e os recursos que o leitor precisa abrir. O Service Worker atende o caminho de leitura sem rede, e o leitor consulta o conjunto local. Sem conjunto preparado, a leitura depende do catálogo e da conexão. O leitor guardado nunca traz dados de conta: a sessão vem da API ou, sem rede, da última conta confirmada no aparelho, e a saída ou a troca de conta apaga o leitor, seus caches e as aulas baixadas pela conta anterior. Os exemplos resolvidos usam as janelas do leitor de aulas, e a folha do leitor sem rede acrescenta o tamanho de leitura e a resolução expansível que o leitor online aplica à própria página.

- [Biblioteca de downloads](../../services/frontend/src/features/offline/library/)
- [Preparação de conjuntos para download](../../services/frontend/src/features/offline/download/)
- [Armazenamento local dos conjuntos offline](../../services/frontend/src/features/offline/storage/)
- [Leitor offline](../../services/frontend/src/features/offline/reader/)
- [Dono das leituras do aparelho](../../services/frontend/src/features/notebook/owner/)
- [Exemplos no leitor sem rede](../../services/frontend/src/styles/notebook/reader/examples.css)
- [Pacotes na API](../../services/backend/src/features/notebook/public/packages.rs)

Verificação direcionada. Abra o leitor em uma nova aba já sem rede para confirmar que a leitura e seus módulos foram preparados. Abra também os exemplos de um conjunto salvo e confira a janela e a resolução. Os testes menores cobrem política de origem e pacotes anteriores.

- [Jornada offline](../../tests/suites/features/notebook/offline/reader.spec.ts)
- [Privacidade entre contas sem rede](../../tests/suites/features/notebook/offline/privacy.spec.ts)
- [Dono e limpeza das leituras](../../services/frontend/tests/notebook/offline/owner.test.ts)
- [Política do Service Worker](../../services/frontend/tests/notebook/offline/policy.test.ts)
- [Compatibilidade dos pacotes](../../services/frontend/tests/notebook/offline/legacy.test.ts)

## Caderno na conta e tempo real

O caderno pertence à conta de estudante e só funciona com uma sessão completa, nos dois modos de instalação. O navegador guarda a cópia local e troca as mudanças com `/api/notebook/changes` usando versões e o cursor da conta. O backend valida cada registro, cifra o conteúdo com a chave do servidor e grava o lote com controle otimista de versão, conferindo a cota no mesmo lote D1. Um conflito devolve a cópia do servidor para a regra de mesclagem do aparelho.

- [Rotas do caderno da conta](../../services/backend/src/features/notebook/sync/)
- [Validação, cifra e SQL dos registros](../../services/backend/src/features/notebook/records/)
- [Esquema D1 do caderno](../../services/backend/migrations/0125_notebook.sql)
- [Remoção dos cofres](../../services/backend/migrations/0126_vault_removal.sql)

Depois de gravar, o Worker avisa a sala da conta, um Durable Object que mantém os WebSockets de `/api/notebook/live` pela API de hibernação. A sala envia às outras abas somente o novo cursor e a aba de origem, e cada aparelho lê as mudanças no D1. A saída da conta fecha as conexões daquela sessão, e um alarme fecha as conexões de sessões vencidas.

- [Sala em tempo real](../../services/backend/src/features/notebook/live/)
- [Troca com a API no navegador](../../services/frontend/src/features/notebook/sync/)
- [Socket, consulta e fila no navegador](../../services/frontend/src/features/notebook/live/)

Verificação direcionada. Cubra a recusa sem sessão nos dois modos, o isolamento entre contas, os conflitos, os limites, a exclusão do caderno e o aviso entre duas abas da mesma conta.

- [Contratos HTTP do caderno](../../services/backend/tests/http/notebook/)
- [Regras internas, cifra e SQL](../../services/backend/tests/notebook/)
- [Migração dos cofres](../../services/backend/tests/database/notebook/migration.rs)
- [Avisos em tempo real](../../tests/suites/features/notebook/live/rooms.test.ts)
- [Dois aparelhos no navegador](../../tests/suites/features/notebook/live/devices.spec.ts)
- [Mesclagem e envio](../../services/frontend/tests/notebook/sync/merge.test.ts)

## Área editorial, transferência e mídia

O painel exige autenticação editorial. O backend valida cookies de sessão e expiração nas consultas privadas, além de origem e CSRF em operações de escrita. Na troca de senha, o lote do D1 confere se a sessão continua ativa antes de registrar a ação, revogar as sessões anteriores e emitir a nova. O editor trabalha com um inventário separado do catálogo público e pode cadastrar conteúdo mesmo em uma instalação vazia.

- [Sessão editorial no frontend](../../services/frontend/src/features/editor/session/)
- [Conta editorial no backend](../../services/backend/src/features/account/)
- [Gestão de registros](../../services/frontend/src/features/editor/records/)

O formulário mantém a revisão do registro durante a edição. O backend valida campos e vínculos e rejeita concorrência quando a revisão mudou. Transcrição, publicação e campos avançados ficam na fronteira editorial. Projeções públicas mostram os dados necessários à leitura e filtram metadados editoriais.

- [Formulário de registro no frontend](../../services/frontend/src/features/editor/detail/)
- [Revisão no frontend](../../services/frontend/src/features/editor/revision/)
- [Gravações editoriais no backend](../../services/backend/src/features/editor/mutation/)
- [Controle de revisões editoriais](../../services/backend/src/features/editor/records/review.rs)

A exportação autenticada planeja volumes de uma mesma revisão e os apresenta na ordem de restauração. A importação valida o arquivo e aplica os registros permitidos. A mídia passa por estágio no R2 e é publicada pela vinculação do catálogo no D1. Uma chave registrada já pode ser aberta pela rota de mídia, inclusive se o arquivo estiver associado a um rascunho. O caminho interno de origem fica restrito à transferência editorial.

- [Transferência no frontend](../../services/frontend/src/features/editor/transfer/)
- [Importação e exportação](../../services/backend/src/features/archive/)
- [Estágio e publicação](../../services/backend/src/features/editor/media/)
- [Entrega de mídia](../../services/backend/src/features/media/serve.rs)

Verificação direcionada. Confira bloqueio sem sessão, troca de senha, cookies, edição concorrente e separação entre resposta editorial e pública. Os testes de arquivos cobrem preparação da importação e preservação dos bytes.

- [Sessão na gravação](../../services/backend/tests/account/rotation.rs)
- [Contratos HTTP](../../services/backend/tests/http/contracts/)
- [Formulários e gravações](../../services/frontend/tests/editor/records.test.ts)
- [Teste de importação de volumes](../../services/frontend/tests/editor/import.test.ts)
- [Teste de preservação de arquivos binários](../../services/backend/tests/editorial/archives.rs)

## Categorias, disciplinas, etapas e ícones

A equipe editorial cadastra as categorias de disciplina, as disciplinas e suas etapas pelas mesmas rotas genéricas das outras coleções. A gravação valida as colunas, combina a alteração com o registro anterior e confere antes do lote o ícone, o identificador e o vínculo com a categoria ou a disciplina. O lote repete as guardas de existência e revisão. A exclusão de um registro com dependentes recebe uma mensagem que indica o que mover. O ícone é uma chave do catálogo 3D ou uma imagem enviada pelo upload editorial, e a mídia em uso como ícone não pode ser excluída.

- [Seções editoriais](../../services/backend/src/features/editor/fields/catalog.rs)
- [Regras curriculares](../../services/backend/src/features/editor/curriculum/)
- [Regras de ícone](../../services/backend/src/features/editor/icon/rules.rs)
- [Dependentes e guardas de vínculo](../../services/backend/src/features/editor/relations/)

As leituras públicas recebem o ícone e o resumo da categoria pelas visões do D1, então o curso, as facetas da biblioteca, as aulas, as trilhas e os totais por área usam a mesma projeção. A migração cria as categorias a partir das áreas já usadas. A transferência exporta as categorias antes dos assuntos e das disciplinas, e a importação valida os ícones e cria categorias provisórias para áreas sem cadastro.

- [Migração das categorias](../../services/backend/migrations/0123_categories.sql)
- [Filtros da biblioteca](../../services/backend/src/features/study/facets/totals.rs)
- [Contrato público de ícone e categoria](../../services/backend/src/contracts/types/category.rs)
- [Execução da importação](../../services/backend/src/features/archive/intake/)

No painel, as coleções **Categorias**, **Disciplinas** e **Etapas** usam o formulário genérico do editor. A categoria da disciplina e a disciplina da etapa são listas carregadas com o registro, e a aula mostra o nome da disciplina de cada etapa sugerida. O seletor de ícone grava `iconPreset` ou `iconAssetId` e anula o outro campo na troca. A imagem própria passa pelo upload editorial antes de salvar o registro. As mensagens de recusa da API voltam para o campo correspondente ou para a ação de exclusão. No site, o mesmo componente desenha o ícone da disciplina, o da categoria ou o ícone neutro na faixa de áreas, nas linhas de cursos e trilhas e nas aberturas. Como a biblioteca é uma listagem sem raiz React, o navegador hidrata uma ilha para cada ícone 3D.

- [Seletor de ícone](../../services/frontend/src/features/editor/icons/)
- [Campos, erros e exclusão no formulário](../../services/frontend/src/features/editor/detail/)
- [Esquema dos campos editoriais](../../services/frontend/src/features/editor/fields/schema.ts)
- [Ícone de categorias e disciplinas](../../services/frontend/src/ui/emblem/)
- [Faixa de áreas e linhas de cursos](../../services/frontend/src/features/study/catalog/)
- [Ilhas das listagens estáticas](../../services/frontend/src/ui/catalog/hydrate.ts)

Verificação direcionada. Os testes de unidade cobrem as regras de campo, a lista de chaves, a ida e volta do arquivo e os pacotes anteriores. Os testes de banco cobrem a migração em um banco populado e as visões públicas. A suíte HTTP percorre a gravação, as recusas, a imagem enviada e os campos públicos validados contra o OpenAPI. No frontend, os testes de unidade cobrem o estado e a conversão do seletor e a ordem dos ícones, e as jornadas de navegador criam categoria, disciplina e etapa, enviam uma imagem própria, escolhem ícones pelo teclado e conferem os erros junto ao campo no computador e no celular.

- [Regras e chaves](../../services/backend/tests/curriculum/)
- [Migração e visões](../../services/backend/tests/database/curriculum/)
- [Contratos HTTP](../../services/backend/tests/http/curriculum/)
- [Seletor, ícone e formulário no frontend](../../services/frontend/tests/disciplines/)
- [Jornadas editoriais no navegador](../../tests/suites/features/disciplines/editor/)

## Seções ocultas

O administrador escolhe quais seções do site ficam visíveis aos estudantes: aulas, questões, provas, simulados, redações e treinos. A gravação usa a mesma autorização das políticas de acesso, confere no lote que a seção ainda está no estado lido e registra `hide` ou `show` no histórico. Depois da política de acesso, uma única camada associa cada leitura pública à sua seção pelo caminho e responde `404 SECTION_HIDDEN` a estudantes e visitantes. A busca, o inventário e o painel recebem a visibilidade de quem pede, devolvem listas vazias e zeram os totais das seções ocultas. Uma sessão completa de estudante com cargo de editor ou administrador vê todas as seções. O conteúdo de uma seção oculta continua funcionando dentro de uma seção visível, como as questões do simulado e as aferições usadas pelos treinos.

- [Chaves e caminhos das seções](../../services/backend/src/features/sections/section.rs)
- [Camada de verificação](../../services/backend/src/features/sections/guard.rs)
- [Consulta pública e gestão administrativa](../../services/backend/src/features/sections/http.rs)
- [Visibilidade persistida e regras de acesso](../../services/backend/src/features/sections/visibility.rs)
- [Reconhecimento da equipe](../../services/backend/src/features/account/access/delegated.rs)
- [Tabela das seções](../../services/backend/migrations/0124_sections.sql)
- [Busca sem os tipos ocultos](../../services/backend/src/features/library/discovery.rs)

`GET /api/sections` responde sem sessão para que a navegação conheça as seções disponíveis antes do login. A gestão fica em `GET` e `PATCH /api/admin/sections`, fora do documento OpenAPI distribuído.

Verificação direcionada. Os testes internos cobrem a validação da alteração, as seções donas de cada caminho, a abertura para a equipe, a aferição compartilhada, a migração e o 404 documentado no OpenAPI. A suíte HTTP oculta e reabre seções como estudante, editor e administrador, nos modos restrito e aberto, e confere a busca, os totais, o painel e o histórico.

- [Testes internos das seções](../../services/backend/tests/sections/)
- [Regra de cargo da equipe](../../services/backend/tests/account/staff.rs)
- [Contratos HTTP das seções](../../services/backend/tests/http/sections/)

## Saúde e observabilidade opcional

A rota de saúde auxilia a inicialização do ambiente local e as verificações do serviço. O Worker do backend atribui um identificador à requisição para correlação. Com monitoramento ativado na instalação, a aplicação registra falhas internas por categoria e status. Para falhas HTTP, o evento inclui também o identificador da requisição. Erros da tarefa agendada de manutenção usam a categoria correspondente. O evento de aplicação omite corpos, cookies, URLs e detalhes brutos do provedor.

- [Rota de saúde](../../services/backend/src/features/library/discovery.rs)
- [Eventos do Worker](../../services/backend/src/application/events.rs)
- [Monitoramento](../../services/backend/src/platform/monitoring/)
- [Operação e configuração de monitoramento](../guides/operations.md)

Verificação direcionada. Confira a identificação nas respostas e a forma dos eventos quando a emissão está habilitada.

- [Identidade HTTP](../../services/backend/tests/http/contracts/identity.rs)
- [Campos de monitoramento](../../services/backend/tests/monitoring/incidents.rs)
