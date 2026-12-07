# Especificação do Atlas de Estudos

O Atlas reúne aulas, exercícios, treinos, provas, redações e ferramentas de estudo. As páginas e os textos da interface usam português. As rotas HTTP da API e as chaves dos objetos JSON usam inglês. Uma instalação local começa com o catálogo vazio e recebe conteúdo por cadastro editorial ou importação.

Os avisos transitórios das ações aparecem no canto superior direito, com um fundo que identifica o tipo de mensagem. Eles fecham após seis segundos. A contagem recomeça quando o ponteiro sai do cartão ou o botão de fechar perde o foco, desde que o aviso não esteja mais sob interação. A entrada e a saída respeitam a preferência por movimento reduzido. A pessoa pode fechar o aviso e continuar a ação pelo teclado. Uma linha na base do aviso mostra o tempo restante e recomeça junto com a contagem.

## Interface e navegação

- Todas as páginas usam o tema escuro azul-carvão do sistema visual, com IBM Plex Sans no texto, Instrument Sans na navegação, nos rótulos e nos metadados e Jersey 15 nos títulos. O topo de cada página traz uma linha de estado com a conexão do aparelho. As ilustrações das obras licenciadas aparecem como arte pixelada, e os créditos continuam no rodapé e nas perguntas frequentes.
- O cabeçalho tem duas faixas. A seção atual e o atalho pessoal atual aparecem em vídeo invertido; os simulados destacam Provas. Ao escolher outra seção, a marca desliza até o destino assim que a navegação começa, continua o movimento na página nova e volta à posição anterior se o pedido for cancelado. Entre 861 e 1279 px, os atalhos pessoais aparecem só com o ícone e mantêm o nome acessível e a dica.
- Até 860 px de largura, as seções e os atalhos pessoais ficam no painel do botão **Menu**, que funciona sem JavaScript, troca o rótulo para **Fechar** quando aberto e fecha com Escape, com um toque fora do cabeçalho ou ao voltar pelo histórico. O atalho do caderno continua na barra, assim como **Entrar** para o visitante de uma instalação protegida.
- Em telas estreitas e com ponteiro de toque, botões, campos e seletores têm pelo menos 44 px de altura.
- As páginas de conteúdo ausente e de acervo indisponível mostram uma ilustração na faixa do título e reúnem em **Como continuar** os caminhos para tentar novamente, buscar e voltar ao início.
- Na abertura do Início, o estudante desce em quatro passos, o cursor depois do título pisca quatro vezes e uma faixa corrida repete os nomes das seções. Os caminhos de estudo e o caderno aparecem em faixas alternadas, escuras e claras, cada uma com um objeto 3D pixelado da área que gira enquanto está visível. Com movimento reduzido, o estudante, o cursor, a faixa corrida e os objetos ficam parados.

## Estudo e prática

- A biblioteca reúne aulas e estratégias. A faixa de áreas informa quantos cursos e aulas estão publicados em todas as áreas e em cada uma, e a área escolhida troca a arte e o rótulo da abertura. A busca da biblioteca conserva a área escolhida. A coluna lateral da página do curso resume etapas, aulas e minutos e oferece **Abrir treino guiado** quando o curso tem uma trilha. Em `/aulas`, o filtro de formato aceita `formato` e o nome antigo `tipos`. Se ambos estiverem no endereço, `formato` prevalece, inclusive quando estiver vazio. O curso organiza as aulas publicadas por etapa e exibe o material complementar separadamente. O leitor apresenta a sequência do curso, referências, exemplos e atividades quando o acervo oferece esses dados. Nas páginas de aulas, cursos, treinos e estratégias, o caminho segue os níveis do endereço, nomeia cada nível pelo título da página de destino e termina no título da página aberta, inclusive no treino surpresa e na pausa.
- Na busca do cabeçalho, as setas percorrem as sugestões em ciclo. Escape fecha a lista e volta ao campo quando usado dentro da busca. Uma resposta atrasada não substitui os resultados do termo atual, e o campo conserva o texto digitado antes de carregar o JavaScript. Sem termo ou sem resultados, a página de busca oferece atalhos para a biblioteca de aulas, o banco de questões e a oficina de redação.
- “Limpar filtros” aparece ao editar uma busca ou seleção nos catálogos de aulas, questões, provas e redações, e no caderno ao filtrar registros. O controle tem a mesma animação de entrada nessas telas e aparece imediatamente quando o movimento está reduzido. Os filtros de catálogo também podem ser limpos por navegação nativa com JavaScript desativado. Nos catálogos de questões, provas e redações, limpar os filtros leva o foco ao campo de busca.
- No arquivo de provas, é possível combinar várias instituições. Os resultados incluem os cadernos de qualquer instituição marcada. A opção “Todas” limpa a seleção e conserva a busca e o ano. O endereço permite compartilhar os filtros.
- Ao filtrar ou paginar cadernos de provas, questões e redações, a faixa no topo indica o carregamento e os itens que saem e entram têm transições curtas. Os resultados em comum conservam sua posição relativa na nova ordenação e seus detalhes abertos. Com movimento reduzido, a faixa fica estática e a troca é imediata. Quando a lista de provas, de questões ou de um caderno ocupa mais de uma página, a barra de título informa o intervalo exibido.
- O banco permite buscar e filtrar questões por banca, ano, fase, assunto, área, dificuldade e tipo. A leitura de uma prova usa as questões do caderno selecionado. Ao abrir uma questão no contexto de um caderno, a navegação conserva esse contexto. Nas páginas de questão, caderno, simulado, proposta, modelo e repertório, a coluna lateral acompanha a rolagem no computador e aparece depois do conteúdo em telas estreitas.
- Em páginas de falha do acervo, o caminho indica a seção disponível. Se o acervo estiver temporariamente indisponível, **Tentar novamente** conserva o endereço e os filtros em uso.
- Na página da questão, a alternativa selecionada recebe destaque com uma transição. Ao corrigir, a alternativa errada registrada e as alternativas do gabarito recebem cores próprias. O resultado e a opção **Por que você errou?** expandem o conteúdo quando aparecem. Todo o cabeçalho de **Material de apoio** abre e fecha o texto com uma transição na questão, no simulado e no leitor offline. Enquanto a resposta e o motivo do erro são gravados, os botões continuam com o foco, ficam indisponíveis e ignoram novos acionamentos. **Revisar depois** fica verde quando marcado e anima o ícone somente depois de um clique. A preferência por movimento reduzido torna essas mudanças imediatas.
- A paginação da biblioteca de aulas apresenta todas as páginas até sete. Em acervos maiores, oferece a primeira, a última e as vizinhas da página atual, preservando os filtros.
- O leitor oferece o atalho à abertura da unidade quando a primeira aula tem endereço. Os parágrafos acompanham a largura da coluna sem área de rolagem interna. No computador, as abas de modo e a coluna lateral, com o sumário, o progresso da leitura, da verificação e da aula rápida e a sequência, acompanham a rolagem. Em telas estreitas, a coluna lateral aparece depois do conteúdo. O tempo de leitura é omitido quando vale zero. Nas estratégias de prova, o sumário da coluna lateral se chama **Nesta estratégia**. A questão de origem de um exemplo só é um link quando existe a questão no banco ou o PDF da prova; sem fonte, aparece como texto. Ao iniciar a verificação, o foco vai para a primeira questão e permanece no botão se a abertura falhar; a correção leva o foco à pontuação.
- O simulado permite escolher de 1 a 60 questões e, por padrão, dura 30 minutos. Uma duração de 1 a 300 minutos encerra a tentativa ao vencer. Com **Sem limite de tempo**, a entrega é manual. Recarregar a aba conserva o modo, as respostas e o tempo por questão. A correção e o registro no caderno seguem o mesmo fluxo nos dois modos.
- Os treinos apresentam etapas e atividades de acordo com o catálogo publicado. As etapas da página do curso expandem e recolhem com uma transição. Na trilha, o painel **Etapas do treino** lista as etapas como links e marca a etapa aberta; a troca de etapa só acontece ao seguir um link. Ao marcar ou reabrir uma atividade, o botão de conclusão ajusta sua largura ao texto, e seu nome acessível começa pelo rótulo visível, **Concluir** ou **Concluída**, seguido da atividade. As mudanças são imediatas quando o movimento está reduzido. O treino surpresa só é sorteado quando o estudante passa diretamente de uma aula a outra do mesmo curso, na mesma aba. Uma tentativa sem sucesso mostra o acerto de cada questão com as cores de estado, sem revelar o gabarito. Na verificação da aula, cada resultado e as opções escolhida e correta recebem as cores de acerto e de erro. A oficina de redação reúne propostas, modelos, repertórios e materiais para praticar.
- O caderno guarda anotações e registros de estudo no navegador. As páginas do caderno, da revisão espaçada, do caderno de erros, da biblioteca offline e da sincronização terminam a coluna lateral com a navegação entre essas ferramentas, que marca a página aberta; no celular, essa coluna vem depois do conteúdo. Um registro com destino abre o conteúdo por toda a linha, e **Remover registro** continua um botão próprio. **Nova anotação** abre o formulário de anotação livre, inclusive com o caderno vazio, e o foco volta ao botão ao salvar ou cancelar. A tela de revisões oferece atividades a partir dos registros do estudante. No caderno de erros, **Editar classificação** abre o motivo logo abaixo das ações da questão, e o foco vai para **Questões classificadas** quando a última classificação sai da lista. Ao remover um registro, a confirmação anima a saída, a linha removida recolhe antes de sair da lista e o foco vai para **Seus registros**. Quando o navegador fecha a confirmação por conta própria, como ao pressionar Escape duas vezes seguidas, a janela sai da página, o foco volta ao botão que a abriu e a remoção pode ser pedida de novo. A biblioteca offline permite preparar conjuntos antes de perder a conexão e abrir o material baixado no leitor independente. Depois de uma nova publicação, o leitor atualiza os conjuntos guardados na próxima vez que o aparelho abrir o leitor conectado, e os conjuntos antigos continuam abrindo sem rede enquanto isso.
- A sincronização usa um cofre vinculado à frase do estudante. A interface permite conectar ou remover aparelhos e excluir o cofre. Quando a frase é recusada, o foco vai para o campo da frase. Enquanto o cofre é criado ou conectado, o botão acionado continua focável, fica indicado como indisponível e ignora novos acionamentos. Quando o vínculo muda e o foco fica sem destino, o título da seção recebe o foco: **Aparelhos conectados** depois de criar ou conectar o cofre e **Conectar seu caderno** depois de excluí-lo ou desconectar o aparelho. Os painéis de sincronização abrem e fecham com uma transição. As janelas de confirmação do caderno animam a entrada e o cancelamento. Com movimento reduzido, essas mudanças são imediatas. A sincronização envia registros cifrados e recebe os registros alterados por páginas. A frase de sincronização só fica na página depois de **Mostrar frase de sincronização**, pode ser copiada e sai da página ao ocultar. No leitor sem rede, a alternativa errada registrada e o gabarito recebem cores próprias depois do registro.
- Na página inicial, a seção “Sobre o Atlas” reúne os créditos em uma pergunta das dúvidas frequentes. A resposta identifica as ilustrações e as fontes e dá acesso às obras e às licenças.
- O rodapé abre os créditos das ilustrações em um painel junto ao botão. Escape e o botão de fechar recolhem o painel e devolvem o foco ao controle quando ele estava nos créditos. Com movimento reduzido, a mudança é imediata.

## Contas de estudantes

Os botões principais dos fluxos de entrada, cadastro, confirmação e recuperação de conta usam o mesmo efeito de pressão do botão **Conhecer o Atlas**. Com movimento reduzido, a sombra indica a pressão sem deslocar o botão. Enquanto uma ação de conta aguarda, o botão continua focável e ignora novos envios. Se ela falhar, o primeiro campo recebe o foco e uma mensagem persistente abaixo do botão, ligada aos campos, acompanha o aviso.

A navegação de retorno fica no topo das telas de conta. A tela de entrada volta ao Início. As telas de cadastro, confirmação e recuperação voltam à entrada quando oferecem esse retorno.

Uma instalação nova exige conta de estudante para ler o acervo. Com o controle ligado, somente o Início abre para visitantes. A abertura de `/` exibe a página inicial completa, com as seções, artes e perguntas frequentes. O login aparece quando a pessoa escolhe **Entrar** ou tenta abrir um recurso protegido. No cabeçalho do visitante, a busca oferece entrada com retorno à página de pesquisa. Links diretos e consultas à API respeitam a exigência de sessão, inclusive ao pedir uma mídia ou o Swagger. O administrador pode abrir a leitura anônima, liberar o cadastro público e exigir a confirmação do endereço de e-mail. O cadastro público e a confirmação começam desligados. Enquanto o cadastro estiver fechado, o painel editorial continua podendo criar contas. Se a política exigir confirmação de e-mail e o envio estiver indisponível, o servidor bloqueia a criação da conta. A conta que aguarda confirmação só pode entrar depois de validar o endereço.

O Worker do backend abre o cadastro público com `ATLAS_STUDENT_REGISTRATION_OPEN=1` e fecha com `0`. A exigência de confirmação de e-mail e o controle de acesso ao acervo são independentes dessa variável.

`ATLAS_STUDENT_ACCESS_REQUIRED=0` permite leitura anônima do acervo. O valor `1` exige login. Ferramentas editoriais e dados privados continuam sujeitos aos controles de acesso do modo selecionado.

`ATLAS_STUDENT_EMAIL_VERIFICATION_REQUIRED=1` exige confirmação do endereço de e-mail. O valor `0` dispensa a confirmação. Quando a confirmação é exigida, a criação de conta depende do envio de e-mail configurado.

Cada variável preenchida bloqueia a alteração da opção correspondente no painel e na API administrativa. A preferência salva volta a valer quando a variável estiver vazia ou ausente. Valores preenchidos fora de `0` e `1` mantêm a opção bloqueada e adotam o modo restritivo.

Quando o cadastro exige confirmação, o site abre **Confira seu e-mail**. Quem acabou de se cadastrar pode solicitar outro envio nessa tela. O endereço fica apenas na memória da aba até sair desse fluxo ou recarregar a página.

Em **Minha conta**, a pessoa pode escolher, alterar ou remover um nome de usuário para identificar sua conta. O nome aceita de 3 a 32 letras ASCII, números, pontos, hífens ou sublinhados. A grafia escolhida aparece na conta e a unicidade ignora diferenças entre maiúsculas e minúsculas. Contas novas e contas existentes começam com o campo vazio. O acesso continua por e-mail e senha.

O estudante entra com e-mail e senha e pode habilitar pessoalmente a segunda etapa. Uma conta pode ter passkey e TOTP ativos ao mesmo tempo. Depois da senha, qualquer um dos métodos cadastrados conclui o login. Enquanto essa etapa estiver pendente, a sessão não concede acesso ao acervo protegido. A desativação da conta interrompe o acesso. O vínculo de aparelhos com um cofre de sincronização tem credenciais próprias.

Os diálogos de configuração e remoção de passkey e do aplicativo autenticador têm animações breves de abertura e fechamento. A entrada das etapas de cadastro, confirmação de e-mail e verificação em duas etapas é animada. Em **Minha conta**, as linhas de nome de usuário e senha expandem e recolhem com uma transição. Com movimento reduzido, essas mudanças são imediatas.

No cadastro, na criação pelo painel, na troca e na recuperação, a nova senha precisa ter pelo menos 15 pontos de código Unicode, desconsiderando espaços nas extremidades na contagem, e ocupar no máximo 512 bytes em UTF-8. O Atlas aceita frases longas, letras acentuadas e outros caracteres Unicode, preserva a senha digitada e permite colar e usar gerenciadores. O backend verifica localmente senhas comuns e variantes previsíveis, repetições, sequências simples e senhas iguais ao identificador da conta ou à parte do e-mail anterior a `@`. As rotas que recebem uma nova senha retornam `400 PASSWORD_POLICY` quando o valor viola essas regras. As senhas já cadastradas continuam válidas para entrar.

A tela de entrada oferece **Esqueci minha senha** quando o envio de e-mail está configurado. A sessão informa essa capacidade pelo booleano `passwordRecoveryAvailable`. Sem configuração, a API retorna `503 RECOVERY_UNAVAILABLE` antes de consultar a conta ou o token, e a página mostra como voltar ao login. Links já emitidos ficam suspensos e podem voltar a funcionar se a configuração for restaurada antes do vencimento. Com o envio configurado, a solicitação devolve a mesma confirmação para endereços cadastrados e desconhecidos, inclusive quando o provedor falha temporariamente. O link expira em 15 minutos e funciona uma vez. Antes de trocar a senha, uma conta com TOTP deve confirmar um código atual do autenticador, inclusive quando também tem passkey. Quem cadastrou somente passkey confirma com ela. Para contas sem segunda etapa, o link basta. A troca encerra as sessões, preserva os fatores cadastrados e exige uma nova entrada.

Em modo restrito, a mesma sessão dá acesso segundo o cargo. O estudante usa o acervo, o editor também edita materiais e o administrador gerencia contas e políticas. O sistema exige pelo menos um administrador apto a entrar.

- [Guia de contas](docs/guides/accounts.md)

No login por e-mail, a opção **Lembrar de mim** permite preservar a sessão após fechar o navegador, dentro do limite de oito horas. Na ausência dessa opção, o navegador recebe um cookie de sessão, que pode ser mantido pela restauração de abas. O cookie da segunda etapa é sempre de sessão e sua credencial pendente continua a vencer após cinco minutos.

Ao entrar ou sair da conta, as demais abas da mesma instalação recarregam a sessão. Ao voltar pelo histórico, o caderno usa o perfil atual do navegador.

## Interface HTTP

O contrato OpenAPI do acervo está em `/api/openapi.json` e pode ser consultado pelo Swagger em `/api/docs`. A especificação distribuída contém somente operações de integração aprovadas e os esquemas a que elas se referem.

- [Referência da API](docs/guides/api.md)

`GET /api/health` verifica a configuração mínima do banco e tenta consultar metadados no armazenamento de mídia. O acervo vazio pode estar pronto. A rota responde sem autenticação e sem cache, com `200` para `ok` ou `503` para `degraded`. A resposta informa somente estados genéricos dos componentes.

Com o monitoramento habilitado, o Worker do frontend registra categoria, status, identificador de requisição e duração até a falha. A resposta inclui o identificador gerado pelo serviço que detectou o erro. Os eventos de prontidão da API identificam a dependência indisponível. Esses eventos omitem URLs, termos de busca, credenciais e conteúdo das contas.

As listagens paginadas devolvem `items`, `page`, `pageSize` e `total`. Cada recurso tem filtros próprios. As consultas públicas de catálogo que usam a paginação comum aceitam `page` de 1 a 10.000 e `pageSize` de 1 a 100, com padrão de 24 itens. A API identifica a requisição pelo cabeçalho `X-Request-Id`. As respostas de erro em JSON trazem `error.code`, `error.message` e `error.requestId`.

| Operação | Contrato |
| --- | --- |
| Consultar o catálogo ou buscar | `GET /api/catalog`, `GET /api/search?search=fracoes` |
| Abrir um curso ou uma aula | `GET /api/courses/{slug}`, `GET /api/lessons/{course}/{slug}` |
| Buscar questões de uma banca | `GET /api/questions?institutions=fuvest&pageSize=10` |
| Abrir uma prova ou um treino | `GET /api/exams/{id}`, `GET /api/training/{id}` |
| Sortear e corrigir um simulado | `GET /api/simulations?count=10`, `POST /api/simulations` |
| Ler ou corrigir uma aferição | `GET /api/assessments/{id}`, `POST /api/assessments/{id}` |
| Listar ou abrir conjuntos offline | `GET /api/offline`, `GET /api/offline/{id}` |
| Entrar no painel ou consultar a sessão | `POST /api/admin/login`, `GET /api/admin/me` |
| Transferir o acervo | `GET /api/admin/export/plan`, `GET /api/admin/export/{name}`, `POST /api/admin/import` |
| Sincronizar registros cifrados | `POST /api/sync/push`, `GET /api/sync/pull` |

O sorteio de simulado aceita até 60 questões. A resposta traz o identificador e a revisão de cada questão. Na correção, cada item de `answers` traz `id`, `revision` e `choice`. Uma questão alterada depois do sorteio recebe um resultado próprio. A aferição usa a versão da atividade para conferir se o formulário ainda é válido. O corpo da correção está limitado a 20.000 bytes no simulado e 4.096 bytes na aferição.

## Sincronização

A leitura de atualizações exige `vaultId` e aceita um `cursor`. A resposta tem `records`, `nextCursor` e `hasMore`. O serviço devolve até 100 registros por página e pode encurtá-la em função do tamanho dos dados. Ao enviar atualizações, o cliente usa versões para detectar conflitos com registros já alterados no cofre.

Remover um aparelho desfaz seu vínculo no cadastro. Quem conserva a frase de sincronização ainda pode acessar o mesmo cofre e cadastrar um aparelho. A exclusão do cofre remoto encerra o acesso a esse cofre.

Se a conexão cair depois da exclusão, repetir a confirmação conclui a desconexão local. Se uma restauração do servidor deixar de fora uma anotação que ainda tem uma edição pendente no aparelho, a sincronização reenvia a versão local como novo registro.

## Área editorial e transferência

Uma questão admite uma resolução. Clientes editoriais podem enviá-la como `solution` ou como uma lista `solutions` com até um item. Ao reenviar o detalhe completo, editar apenas uma dessas representações atualiza a resolução. Se as duas edições forem incompatíveis, a API responde com HTTP 400 e conserva o registro anterior.

O painel editorial reúne coleções, ferramentas e uma busca paginada de registros. Nas quatro coleções principais, a busca mostra os registros mais recentes primeiro e desempata pelo identificador. A listagem de aulas identifica o curso e a unidade. A de questões identifica a instituição, o ano e o enunciado. A administração também pode consultar o histórico paginado de alterações do acervo e de entradas e saídas da equipe. A exclusão de um registro pede confirmação em uma janela da própria página, com o foco inicial em **Cancelar**. Escape cancela e devolve o foco a **Excluir registro**. As coleções aceitam links de edição com o identificador no caminho ou no parâmetro histórico `id`. A área editorial exige uma sessão válida. Operações de escrita no navegador verificam origem e CSRF. Quando um registro usa revisão editorial, envie a revisão recebida no detalhe para atualizar o registro. Se outra edição já mudou a revisão, a API rejeita a alteração.

A troca da senha editorial exige a senha atual e uma sessão ativa até a gravação. Quando a troca é concluída, a API encerra as sessões anteriores e devolve uma nova sessão.

O login admite até 12 tentativas por janela de dez minutos, com contadores separados por endereço de rede e nome de usuário. Os identificadores dos contadores mudam a cada janela, e uma tarefa agendada remove os contadores vencidos em lotes, preservando o limite em vigor.

Ao exportar, o plano informa os nomes e a ordem dos volumes. Baixe os volumes a partir desse plano e conserve a ordem na importação. O formato é TAR.GZ. O leitor de importação aceita até 32 MiB descompactados e até 8.192 arquivos por volume.

- [Preparação de instalações e recuperação de dados](docs/guides/operations.md)

A mídia registrada no acervo fica disponível pela sua chave em `/api/assets/{key}` assim que o envio ou a importação é concluído, inclusive quando vinculada a um rascunho. A API pública devolve os dados necessários para exibir a mídia e reserva o caminho de origem do arquivo para a transferência editorial autenticada.

## Verificação

Os testes de sistema executam Workers com D1 e R2 locais e exercitam a interface em Chromium.

- [Guia de verificação](docs/guides/verification.md)
- [Arquitetura dos serviços e da persistência](ARCHITECTURE.md) — Fluxo entre serviços, persistência e organização dos módulos.
