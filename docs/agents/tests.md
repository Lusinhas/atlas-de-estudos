# Testes de sistema

A suíte exercita as jornadas de estudo e verifica a infraestrutura dos Workers. Para executar uma área específica, consulte o [guia de verificação](../guides/verification.md).

## tests/

- [biome.json](../../tests/biome.json) — Define as regras de formatação, análise estática e organização dos imports aplicadas à suíte.
- [bun.lock](../../tests/bun.lock) — Fixa as versões e a integridade das dependências que o Bun instala para os testes.
- [package.json](../../tests/package.json) — Declara Playwright, TypeScript e as dependências dos testes. Expõe os comandos de instalação do Chromium e execução dos testes de navegador.
- [playwright.config.ts](../../tests/playwright.config.ts) — Configura os projetos de celular e computador, o servidor local, os rastros de falha e as imagens de referência.
- [tsconfig.json](../../tests/tsconfig.json) — Habilita a checagem estrita da suíte e resolve os atalhos de importação para os testes e os scripts do projeto.
- **suites/**

  - **features/**

    - **access/**
      - [dialog.spec.ts](../../tests/suites/features/access/dialog.spec.ts) — Na instalação aberta, no computador e no celular, abre a janela pelo **Entrar** do menu lateral e confere `?acesso=entrar` no endereço, o foco no e-mail, a ausência do ícone e a animação, troca para **Criar conta** e volta ao login sem fechar a janela e a fecha com Escape, devolvendo o foco a quem abriu, com **Fechar**, com um clique no fundo e com **Voltar** do navegador. Confere também a chegada com a sessão na mesma página, o acesso da equipe pelo menu **Mais** até a área editorial e os endereços antigos, que abrem a janela sem animação com movimento reduzido e mostram a página completa sem JavaScript.
      - [landing.spec.ts](../../tests/suites/features/access/landing.spec.ts) — Com login obrigatório, confere que **Entrar** abre a janela sobre a apresentação do início público e devolve o foco ao fechar, que um caminho protegido e o cartão de um caminho levam o destino em `next` e voltam a ele depois da entrada e que um destino de outra origem termina no início.
      - [password.spec.ts](../../tests/suites/features/access/password.spec.ts) — No cadastro, confere que a regra da senha nova fica oculta antes da digitação, com a descrição acessível já ligada ao campo, aparece no primeiro caractere, anuncia o comprimento adequado e se recolhe ao apagar o campo; que um envio vazio e uma senha recusada pela API mostram a regra junto do erro; que, no celular, a folha do cadastro e o campo ficam parados quando a regra se desenrola e a recusa da API aparece inteira na tela; que ela aparece sem transição com movimento reduzido ou com as animações pausadas; e que **Criar conta** e **Conta editorial**, na área editorial, usam a mesma regra.
      - [support.ts](../../tests/suites/features/access/support.ts) — Localiza a janela de acesso pelo nome, abre **Entrar** no pé do menu lateral, passando pela gaveta no celular, preenche e envia as credenciais e confere a janela fechada sem `acesso` no endereço e a duração da animação de abertura conforme o movimento reduzido.
    - **brand/**
      - [access.spec.ts](../../tests/suites/features/brand/access.spec.ts) — Na instalação com login obrigatório, confere que o editor recebe 403 em **Identidade do site**, não vê o item no menu e recebe 403 na leitura e na gravação da API, que o visitante vai à janela de acesso e que o estudante recebe 403, sem mudar o nome público.
      - [editor.spec.ts](../../tests/suites/features/brand/editor.spec.ts) — Troca o nome, o nome curto e o ícone pela página, confere a prévia, o corpo do `PATCH` e a marca, o título e o favicon da própria página e percorre cada lugar da identidade: o menu de configurações, o Início, o trilho ou a gaveta, o manifesto, o ícone servido, a documentação da API com o título do contrato, o leitor sem rede sem link para si mesmo e com o estado vazio, o HTML sem JavaScript, a barra pública e a janela de acesso.
      - [restore.spec.ts](../../tests/suites/features/brand/restore.spec.ts) — Restaura o padrão de uma identidade personalizada e confere o envio, a marca, o Início e o manifesto, e que **Restaurar padrão** indisponível fica sem borda nem fundo; confere que **Desfazer alterações**, **Usar o ícone padrão** e a recusa de um nome vazio não enviam nada e que o foco vai a **Escolher imagem** e a **Salvar identidade** quando esses botões saem; e, num conflito 409, recarrega a identidade e explica que outra pessoa a mudou.
      - [support.ts](../../tests/suites/features/brand/support.ts) — Reúne a identidade de exemplo, localiza a marca da barra, desenha no navegador um PNG retangular para o envio, grava a identidade pela API com o token CSRF, espera o `PATCH` da página e entra com uma conta de cargo escolhido.
    - **disciplines/**

      - **curriculum/**
        - [family.spec.ts](../../tests/suites/features/disciplines/curriculum/family.spec.ts) — Segue da tabela de categorias, pelo botão **1 disciplina**, para **Disciplinas desta categoria**, cria pelo registro uma disciplina com a categoria preenchida por `?categoria=` e, na disciplina ainda sem etapas, abre **Nova etapa nesta disciplina** com a disciplina preenchida.
      - **editor/**
        - [catalog.spec.ts](../../tests/suites/features/disciplines/editor/catalog.spec.ts) — Cria pela área editorial uma categoria e uma disciplina com ícones 3D diferentes e uma etapa, confere a sugestão da etapa com o nome da disciplina no vínculo da aula, os ícones desenhados no título da prateleira da área, no cartão do curso e na caixa **Sobre o curso**, a etiqueta da área no cabeçalho do curso, a área marcada no filtro da biblioteca e leva o nome de uma categoria editada ao filtro e à prateleira da biblioteca e ao filtro de áreas do banco de questões.
        - [errors.spec.ts](../../tests/suites/features/disciplines/editor/errors.spec.ts) — Mostra o identificador inválido junto ao campo, com foco e descrição acessível, sem perder o ícone escolhido, e a exclusão recusada de uma categoria com disciplinas junto da ação, com a categoria mantida na tabela da coleção.
        - [keyboard.spec.ts](../../tests/suites/features/disciplines/editor/keyboard.spec.ts) — Percorre o seletor de ícone com as setas, confere o contorno de foco com o token `--focus` e a escolhida com o fundo `--choice`, grava a escolha pelo teclado e mede alvos de 44 px e a grade de duas colunas sem rolagem lateral a 320 px.
        - [upload.spec.ts](../../tests/suites/features/disciplines/editor/upload.spec.ts) — Exige a descrição e recusa o SVG antes do envio, envia um PNG como ícone próprio, grava a disciplina e confere a imagem no cartão da biblioteca e na caixa **Sobre o curso**.
      - **support/**
        - [editor.ts](../../tests/suites/features/disciplines/support/editor.ts) — Entra na área editorial pela API, abre páginas hidratadas, cria registros com CSRF, localiza as opções do seletor de ícone e a exclusão, espera o endereço do registro salvo para ler o identificador e espera o desenho dos ícones 3D.
    - **documentation/**
      - [swagger.spec.ts](../../tests/suites/features/documentation/swagger.spec.ts) — Abre a documentação OpenAPI real, confere a leitura sem cookies ou tráfego externo, o título do contrato em `h2` sob o único `h1` da página, os rótulos do Swagger em português e os métodos HTTP aceitos pela página.
      - [viewer.spec.ts](../../tests/suites/features/documentation/viewer.spec.ts) — Confere que as setas e os seletores do Swagger usam os desenhos e a superfície dos campos do Atlas, com a seta de 16 px, inclusive em cores forçadas, o método numa etiqueta neutra, a aba aberta no tom de seleção e o exemplo em texto simples, e que o menu da documentação fecha com Escape, toque fora e retorno pelo histórico no celular.
    - **enrollment/**

      - [access.spec.ts](../../tests/suites/features/enrollment/access.spec.ts) — Confere o cadastro fechado, com **Entrar** sem o retorno repetido no topo, o retorno à questão protegida e as políticas de acervo, cadastro e confirmação definidas pelo ambiente, nas chaves de **Políticas de acesso**, sem alterar as preferências salvas.
      - [confirmation.spec.ts](../../tests/suites/features/enrollment/confirmation.spec.ts) — Cadastra e confirma uma conta pela caixa local, testa o retorno ao login, os passos de **Como confirmar** e **Voltar para o login** como único retorno na verificação aberta sem o link, o reenvio contextual e abre o link na mesma aba sem expor e-mail ou código.
      - [index.ts](../../tests/suites/features/enrollment/index.ts) — Abre o cadastro pelo link **Criar conta** da janela de acesso, entra e confere a marca de sessão `data-session="student"` e os métodos vazios em **Segurança**, o bloqueio de contas pendentes e a privacidade do endereço no navegador.
      - [roles.spec.ts](../../tests/suites/features/enrollment/roles.spec.ts) — Cria um editor pela tabela de contas, entra com a mesma sessão de estudante na área editorial e confere a **Visão geral**, o bloqueio das contas, da auditoria e das seções do site, a documentação da API sem as rotas administrativas e o menu **Área editorial** sem os links de contas, seções do site e auditoria. No celular, a 320 px, confere que a situação **Verificação pendente** cabe na coluna do cartão da conta.

    - **entry/**
      - **editor/**
        - [check.spec.ts](../../tests/suites/features/entry/editor/check.spec.ts) — Abre a aula na área editorial, confere a pergunta rápida salva, recusa a alternativa com letra pulada, marca outra correta, confirma o gabarito gravado na API e vê as três alternativas no leitor.
        - [choices.spec.ts](../../tests/suites/features/entry/editor/choices.spec.ts) — Abre uma questão na área editorial, confere que **Prova vinculada** mostra o nome do caderno com o identificador na dica e confere as alternativas com o campo **Opcional**, sem a lista **Gabarito** e com B marcada como correta, marca C pelo **Correta** da própria linha e verifica que **Salvar registro** grava `C` no gabarito lido pela API.
      - [relation.spec.ts](../../tests/suites/features/entry/editor/relation.spec.ts) — Confere que, com mais de cem provas, o campo **Prova vinculada** busca no servidor uma prova fora da primeira página e grava o identificador dela.
        - [transfer.spec.ts](../../tests/suites/features/entry/editor/transfer.spec.ts) — Confere a área de importação vazia com os formatos e **Escolher arquivo**, o destaque e **Solte para enviar** enquanto um arquivo passa por cima, o nome, o tamanho e **Trocar arquivo** depois da escolha, com **Importar acervo** liberado, e o mesmo recuo dos dois lados em **Preparar exportação**.
      - **home/**
        - [home.spec.ts](../../tests/suites/features/entry/home/home.spec.ts) — Abre a capa restrita como visitante, confere o conteúdo público sem dados do acervo; a janela de entrada e o destino dos caminhos ficam em `access/landing.spec.ts`. Confere também que os caminhos formam uma só lista na caixa, sem buraco, em várias larguras, que a linha responde ao ponteiro e que os links das perguntas frequentes não quebram no meio do nome.
        - [motion.spec.ts](../../tests/suites/features/entry/home/motion.spec.ts) — Confere a entrada da apresentação em uma duração de página sem deslocar o conteúdo, o download do renderizador só quando uma cena aparece, a apresentação e as cenas paradas com movimento reduzido, as caixas vazias e do mesmo tamanho sem WebGL e o botão **Pausar animações** do painel de aparência, que para as cenas e continua valendo depois de recarregar. O movimento das cenas é lido em `data-moving`, a falta de WebGL em `data-failed` e o deslocamento do layout pelas entradas já registradas, sem esperas fixas.
      - **links/**
        - [links.spec.ts](../../tests/suites/features/entry/links/links.spec.ts) — Compara os efeitos de ponteiro e pressão dos atalhos da capa e do botão Entrar com o botão Conhecer o Atlas. Exercita navegação e envio do formulário por teclado ou toque.
      - **staff/**
        - [account.spec.ts](../../tests/suites/features/entry/staff/account.spec.ts) — Com a sessão editorial própria e o cadastro aberto, confere na área editorial a linha da conta com o usuário, sem **Entrar**, **Criar conta**, **Meu caderno** nem **Acesso da equipe**, no menu aberto e no trilho do computador e na gaveta do celular, o menu da conta com **Conta editorial** e **Sair da área editorial** e a volta ao cartão **Acesso da equipe** depois da saída. Fora da área editorial, em `/aulas`, confere a mesma linha da conta com **Conta editorial**, **Área editorial** e **Sair da área editorial**, sem **Entrar**, **Criar conta** nem **Meu caderno**, a resposta `private, no-store` com `Vary: Cookie`, no menu aberto e no trilho do computador e na gaveta do celular.
      - **team/**
        - [busy.spec.ts](../../tests/suites/features/entry/team/busy.spec.ts) — Confere que **Entrar na área editorial** troca o rótulo por **Aguarde…** sem mudar de largura e mostra a linha de espera, que para com as animações pausadas, e que o botão volta ao normal depois da recusa.
        - [sections.spec.ts](../../tests/suites/features/entry/team/sections.spec.ts) — Oculta **Questões** em **Seções do site**, confere o envio só da mudança, a visibilidade pública e a entrada **Ocultação** no histórico e, num conflito 409, recarrega as chaves e explica que outra pessoa mudou as seções.
        - [team.spec.ts](../../tests/suites/features/entry/team/team.spec.ts) — Verifica o cartão de acesso da equipe na instalação de leitura aberta, a recusa da senha com uma única tentativa e a chegada à **Visão geral** ao corrigi-la, com a **Conta editorial**. Busca uma aula na tabela da coleção, cadastra uma instituição, filtra a auditoria e confirma ou cancela a exclusão de um registro pela janela modal.

    - **exams/**
      - [archive.spec.ts](../../tests/suites/features/exams/archive.spec.ts) — Confere o arquivo sem provas só com a busca e o estado vazio de arquivo sem provas publicadas, a instituição escolhida que conserva a busca digitada e o ano, a opção **Todas**, muitas instituições no menu, com busca própria e nomes longos que cabem no computador e na folha do celular, e os anos do mais recente ao mais antigo e as fases nos menus.
      - [booklet.spec.ts](../../tests/suites/features/exams/booklet.spec.ts) — Confere no Worker a sequência de questões distribuídas entre um caderno e seu complemento.
      - [selection.spec.ts](../../tests/suites/features/exams/selection.spec.ts) — Combina instituições pelo menu ou pela folha, verifica a lista atualizada no lugar, o total anunciado, o histórico e a opção **Todas**, e envia o conjunto sem JavaScript por links e pelo formulário GET.
      - [layout.ts](../../tests/suites/features/exams/layout.ts) — Cadastra instituições com uma prova, abre as instituições no menu do computador ou na folha **Filtros** do celular, aplica a escolha da folha e mede se as opções couberam no menu, na folha e na tela.
    - **identity/**

      - [authenticator.ts](../../tests/suites/features/identity/authenticator.ts) — Instala um autenticador CTAP2 virtual no Chromium e gera códigos TOTP a partir da chave temporária do teste.
      - [index.ts](../../tests/suites/features/identity/index.ts) — Abre a página **Segurança** depois da entrada, cadastra o aplicativo autenticador e a passkey pela interface e verifica os métodos efetivamente registrados.
      - [mfa.spec.ts](../../tests/suites/features/identity/mfa.spec.ts) — Confere a abertura, o fechamento e a devolução do foco nos diálogos de segurança, o cadastro de passkey e TOTP, o login com segunda etapa e a remoção confirmada do último fator, que deixa a seção **Desativada** sem aviso repetido.
      - [privacy.spec.ts](../../tests/suites/features/identity/privacy.spec.ts) — Alterna dois estudantes, verifica a separação das anotações e acompanha a atualização do caderno em outra aba sem BroadcastChannel.
    - **navigation/**

      - **controls/**
        - [feedback.spec.ts](../../tests/suites/features/navigation/controls/feedback.spec.ts) — Confere que o botão de busca e os links do menu lateral reagem ao ponteiro e à pressão sem deslocamento, com e sem movimento reduzido, e que a alternativa marcada continua distinguível em cores forçadas.
        - [shortcuts.spec.ts](../../tests/suites/features/navigation/controls/shortcuts.spec.ts) — Verifica a entrada na barra ou no pé do menu para quem visita, o foco e a seção atual na navegação pessoal, a imagem do atalho de sincronização, sua adaptação à largura e a navegação pela tecla Enter.
        - [targets.spec.ts](../../tests/suites/features/navigation/controls/targets.spec.ts) — Confere que cada chave das políticas de acesso, em `/admin/politicas`, reúne o controle e o texto num alvo de pelo menos 40 px, ou 44 px no celular, acionado pelo texto, e que as chaves e as caixas marcadas, inclusive a caixa da escolha múltipla da folha de filtros no celular, usam o cinza de seleção.
        - **snapshots/**
          - **celular/**
            - [caderno.png](../../tests/suites/features/navigation/controls/snapshots/celular/caderno.png) — Registra o atalho do caderno no celular.
          - **computador/**
            - [caderno.png](../../tests/suites/features/navigation/controls/snapshots/computador/caderno.png) — Registra o atalho do caderno no computador.
      - **frame/**
        - [credits.spec.ts](../../tests/suites/features/navigation/frame/credits.spec.ts) — Confere que a página não tem rodapé, que o menu **Mais** abre e fecha sem JavaScript com a documentação da API e leva aos créditos, e o acesso sem JavaScript à autoria e às licenças pelo link da seção Sobre o Atlas: as ilustrações do próprio Atlas, as licenças das fontes e dos ícones e **Ver todas as licenças**, que abre `/licenses.txt`, sem a antiga ficha `/art/credits.txt`.
        - [header.spec.ts](../../tests/suites/features/navigation/frame/header.spec.ts) — Verifica navegação pelo teclado, enunciado disponível sem JavaScript e a busca do cabeçalho livre dos atalhos em qualquer largura, a marca com alvo de 44 px no celular e o título da página que ocupa a coluna antes de quebrar a linha, no cabeçalho comum e no da aula.
        - [settings.spec.ts](../../tests/suites/features/navigation/frame/settings.spec.ts) — Com a sessão editorial, confere que a busca do menu de configurações tem 40 px no computador e 44 px com toque, começa na coluna dos rótulos dos grupos com o mesmo recuo nos dois lados, não tem borda em repouso e põe o texto na coluna dos nomes, e que todas as linhas têm a mesma marca de seleção, sem nome cortado, inclusive **Importar e exportar**.
      - **motion/**
        - [areas.spec.ts](../../tests/suites/features/navigation/motion/areas.spec.ts) — Confere, na faixa de seções dos treinos, que a seleção desliza só na página de origem, não se repete na chegada e muda sem deslizar com movimento reduzido.
        - [motion.spec.ts](../../tests/suites/features/navigation/motion/motion.spec.ts) — Confere que as páginas esmaecem e sobem com a barra parada, a subida alternativa sem View Transition, as camadas da troca de documento no histórico, a página nova que espera a antiga sair, o comportamento com movimento reduzido e, no celular, a gaveta que desliza para fora antes da troca de página.
        - [layer.spec.ts](../../tests/suites/features/navigation/motion/layer.spec.ts) — Confere a movimentação nos componentes reais: o menu da conta anima a entrada e continua visível enquanto sai, um painel expansível de **Minha conta** anima a abertura, tudo muda de imediato com movimento reduzido e, depois de **Pausar animações**, o menu fecha sem animar.
        - [rows.spec.ts](../../tests/suites/features/navigation/motion/rows.spec.ts) — Confere que um registro do caderno tirado pela busca tem uma animação em curso ao começar a sair e só depois deixa a lista, e que com movimento reduzido sai sem animação.
    - **notebook/**

      - **account/**
        - [guest.spec.ts](../../tests/suites/features/notebook/account/guest.spec.ts) — Confere a entrada renderizada no servidor para o visitante nas páginas do caderno, com o título da página e a caixa **Entre para usar seu caderno** com o quadro do ícone, o retorno de Entrar, a página antiga de sincronização levando ao caderno com aviso e Estudar sem rede aberto ao visitante com o download primeiro.
        - [session.spec.ts](../../tests/suites/features/notebook/account/session.spec.ts) — Leva o visitante à entrada com retorno quando a conta é exigida, esconde o caderno ao sair da conta, devolvendo-o ao entrar de novo, e recarrega com a nova conta a aba que guardou sem rede uma anotação da conta anterior, sem enviar nem receber registros pela sessão nova e com a conta esperada no socket.
        - [site.ts](../../tests/suites/features/notebook/account/site.ts) — Sobe uma instalação com catálogo para o caderno e grava registros no IndexedDB da conta ou do visitante; as contas vêm de `platform/accounts`.
      - **layout/**
        - [menu.spec.ts](../../tests/suites/features/notebook/layout/menu.spec.ts) — Confere o menu de configurações do caderno em cada área, com Voltar ao Atlas e a página aberta, o estado e a exclusão do caderno em Sincronização e a abertura do conteúdo por toda a linha com Remover separado.
      - **live/**
        - [devices.spec.ts](../../tests/suites/features/notebook/live/devices.spec.ts) — Abre dois aparelhos da mesma conta e confere que a anotação criada num e a remoção feita no outro chegam sem recarregar, e que a mudança feita sem conexão sai quando a rede volta.
        - [owner.test.ts](../../tests/suites/features/notebook/live/owner.test.ts) — Recusa com `409 OWNER_MISMATCH` a abertura do WebSocket quando o cabeçalho `X-Atlas-Student` ou o parâmetro `student` traz outra conta ou vem vazio e aceita a conexão sem conta esperada ou com a conta da sessão.
        - [peers.ts](../../tests/suites/features/notebook/live/peers.ts) — Abre WebSockets com o cookie de uma conta de `platform/accounts` e a origem, grava registros e espera os avisos de cada conexão.
        - [rooms.test.ts](../../tests/suites/features/notebook/live/rooms.test.ts) — Confere que só as outras abas da mesma conta recebem o aviso, o batimento, a recusa sem sessão, de outra origem ou acima de 10 conexões e o fechamento ao sair da conta.
      - **offline/**
        - [privacy.spec.ts](../../tests/suites/features/notebook/offline/privacy.spec.ts) — Baixa uma aula com a conta A e lê sem rede, confere o leitor guardado sem dados da conta, sai e vê o leitor apagado e a outra aba escondida, abre o leitor de visitante sem mostrar nem gravar nada de A e entra como B sem encontrar as leituras de A. Cada cenário prepara o próprio site, a conta A e a aula baixada, sem depender da ordem.
        - [reader.spec.ts](../../tests/suites/features/notebook/offline/reader.spec.ts) — Verifica se um material preparado permanece acessível em uma nova aba sem conexão, o espaço do aviso no leitor e a janela e a resolução dos exemplos de um conjunto salvo.
        - [shelf.ts](../../tests/suites/features/notebook/offline/shelf.ts) — Monta os pacotes da aula e do visitante, grava a biblioteca, prepara o leitor pelo Service Worker e lê o leitor guardado, os rastros sem rede e os registros de uma conta.
      - **records/**
        - [collections.spec.ts](../../tests/suites/features/notebook/records/collections.spec.ts) — Leva uma anotação da questão ao caderno, filtra pela coleção no menu ou na folha Filtros, abre o filtro pelo endereço, limpa com o foco de volta e marca o trecho encontrado; a remoção com confirmação fica em `dialog.spec.ts`.
        - [compose.spec.ts](../../tests/suites/features/notebook/records/compose.spec.ts) — Escreve e cancela uma anotação livre, confere o foco, o campo sem pautas e o desdobrar da anotação nova.
        - [dialog.spec.ts](../../tests/suites/features/notebook/records/dialog.spec.ts) — Fecha a confirmação de remoção com duas teclas Escape, a segunda ainda com a janela na página, reabre o diálogo e conclui a remoção pela saída animada, com o foco no título dos registros. Um `MutationObserver` instalado antes da confirmação registra o fechamento confirmado da janela e a saída da linha, que são breves, sem depender de quando a verificação acontece.
        - [empty.spec.ts](../../tests/suites/features/notebook/records/empty.spec.ts) — Confere que o estado pendente, já com o esqueleto sobreposto estilizado e as fontes carregadas, tem a altura do estado vazio e que os estados vazios padrão do caderno de erros e da revisão separam título e texto pelo espaço da grade.
      - **resume/**
        - [home.spec.ts](../../tests/suites/features/notebook/resume/home.spec.ts) — Num navegador novo da mesma conta, segura a primeira troca do caderno e confere que **Continuar estudando** espera com o esqueleto, sem o estado vazio, e que **Para hoje** mostra a espera dentro da caixa; quando a troca chega, confere as linhas com o ladrilho e os erros para revisar, também com o ladrilho, todos na mesma coluna. Confere também que a aula concluída e a atividade do treino da mesma aula ocupam uma só linha do caderno e que remover a linha apaga as duas.
        - [expired.spec.ts](../../tests/suites/features/notebook/resume/expired.spec.ts) — Responde uma vez `409 CURSOR_EXPIRED` à leitura com cursor e confere que o caderno lê a conta desde o início, mostra a mensagem do servidor no aviso de sincronização e mantém os registros.
        - [pages.spec.ts](../../tests/suites/features/notebook/resume/pages.spec.ts) — Num navegador novo da mesma conta, segura a primeira troca e confere que **Meu caderno** fica no estado pendente, sem **Nenhum registro no caderno**, e que o caderno de erros fica em **Abrindo o caderno de erros…**, sem **Nenhuma questão classificada**, até a troca trazer os registros.
        - [records.ts](../../tests/suites/features/notebook/resume/records.ts) — Reúne os registros da aula, da atividade do treino e do erro classificado, grava esses registros no aparelho, espera até 15 s que cheguem ao caderno da conta, qualquer que seja o carregamento que os envie, e abre um navegador novo com a mesma sessão e a primeira troca segura.
    - **practice/**

      - **catalog/**
        - [bank.spec.ts](../../tests/suites/features/practice/catalog/bank.spec.ts) — Mantém no formulário do banco a fase recebida por link, marcada em **Mais filtros** ou na folha, depois de uma busca enviada pelo Enter, mostra a faixa de carregamento até a chegada de uma busca demorada e o estado vazio **Nenhuma questão encontrada**.
        - [clear.spec.ts](../../tests/suites/features/practice/catalog/clear.spec.ts) — Confere a animação ao preencher, o foco, o espaço liberado e a limpeza nativa dos seis catálogos em movimento reduzido e, no celular, o **Limpar filtros** da linha de filtros aplicados, que também aparece só com a busca, com e sem JavaScript.
        - [filters.spec.ts](../../tests/suites/features/practice/catalog/filters.spec.ts) — Leva o foco ao campo de busca ao limpar os filtros pelo teclado, no link da barra ou na etiqueta do celular, confere no celular a busca e o botão **Filtros** na mesma linha e a folha que fecha com Escape, e no computador o tipo em **Mais filtros**, sobre a lista, e a contagem no botão.
        - [search.spec.ts](../../tests/suites/features/practice/catalog/search.spec.ts) — Verifica a busca global (pela lupa no celular), o envio da busca pelo Enter, o estado vazio de cada coleção sem resultados, com título e sugestão, o encaminhamento à oficina e a abertura e o fechamento dos filtros adicionais pelo teclado sem JavaScript.
      - **context/**
        - [address.ts](../../tests/suites/features/practice/context/address.ts) — Monta o endereço absoluto de uma página no site de teste da prática.
        - [list.spec.ts](../../tests/suites/features/practice/context/list.spec.ts) — Percorre a lista filtrada do banco a partir de uma questão, com posição, **Questão anterior**, **Próxima questão** e **Voltar à lista** com os filtros e a âncora, e grava a resposta sem o contexto no endereço, com a prova, o número e o trecho do enunciado.
        - [mistake.ts](../../tests/suites/features/practice/context/mistake.ts) — Responde a questão com a alternativa errada, escolhe o motivo **Cálculo** e espera o aviso **Motivo salvo.**, para os cenários de pistas e de sincronização.
        - [visitor.spec.ts](../../tests/suites/features/practice/context/visitor.spec.ts) — Mostra ao visitante **Entrar para salvar**, **Entre para anotar**, o aviso de guardar o progresso e o rascunho sem gravação, e ao estudante conectado as ações do caderno.
      - **order/**
        - [archive.spec.ts](../../tests/suites/features/practice/order/archive.spec.ts) — Confere no arquivo de provas as contagens de **Ano** sobre todo o acervo mesmo com um ano escolhido e a troca para **Mais antigas** pelo menu no fim da barra ou pela folha do celular, que reordena a lista sem contar como filtro.
        - [sort.ts](../../tests/suites/features/practice/order/sort.ts) — Escolhe a ordem pelo menu **Ordenar** ou pela folha **Filtros**, abre a folha uma vez só e localiza a opção de um filtro com a contagem no nome.
        - [writing.spec.ts](../../tests/suites/features/practice/order/writing.spec.ts) — Mostra **Ordenar** nas propostas só quando a oficina passa a ter mais de um ano, conta as instituições e as bancas sobre a coleção inteira e reordena os modelos do ano mais antigo ao mais recente.
      - **question/**
        - [answer.spec.ts](../../tests/suites/features/practice/question/answer.spec.ts) — Com um estudante conectado, registra a resposta sem perder a marca de revisão feita em outra aba, que fica na seleção em cinza suave, confere as cores e as marcas de caneta da correção e mantém o foco do motivo do erro dentro da folha.
        - [hints.spec.ts](../../tests/suites/features/practice/question/hints.spec.ts) — Com um estudante conectado, desdobra as pistas em sequência, salva o motivo do erro, confere que ele volta marcado ao recarregar a questão e acompanha a classificação até o caderno de erros.
        - [saving.spec.ts](../../tests/suites/features/practice/question/saving.spec.ts) — Com um estudante conectado, segura a gravação no IndexedDB do caderno da conta e confere que **Registrar resposta** e **Salvar motivo** mantêm o foco, ficam indisponíveis por `aria-disabled` e gravam uma única vez.
        - [support.spec.ts](../../tests/suites/features/practice/question/support.spec.ts) — Recolhe e reabre o material de apoio pelo teclado, com transição e com movimento reduzido.
      - **simulation/**
        - [delivery.spec.ts](../../tests/suites/features/practice/simulation/delivery.spec.ts) — Limita o preparo ao acervo, aplica o atalho de duração, pede confirmação ao entregar com o foco em **Continuar respondendo**, esconde a abertura no modo de prova e leva o resultado à resolução e ao filtro **Só as erradas**, com o desfecho **Incorreta** em tom neutro.
        - [exam.ts](../../tests/suites/features/practice/simulation/exam.ts) — Abre o cartão-resposta quando ele é folha e entrega o simulado pela confirmação.
        - [resume.spec.ts](../../tests/suites/features/practice/simulation/resume.spec.ts) — Confere os limites de quantidade e duração, retoma a resposta após recarregar, abre o cartão-resposta e entrega pela confirmação para corrigir no servidor.
        - [timer.spec.ts](../../tests/suites/features/practice/simulation/timer.spec.ts) — Verifica a entrega confirmada após seis horas no modo sem prazo, a rejeição da duração zero e a correção automática ao vencer o prazo, sem confirmação.
      - **sync/**
        - [question.spec.ts](../../tests/suites/features/practice/sync/question.spec.ts) — Responde uma questão, salva o motivo, a marca de revisão e a anotação e, num navegador novo da mesma conta com a primeira troca do caderno retida, confere “Consultando o seu caderno…”, **Registrar resposta** e **Revisar depois** indisponíveis e o campo de anotação vazio só para leitura com **Salvar anotação** indisponível; liberada a troca, a questão mostra a resposta incorreta, **Atualizar resposta**, o motivo, a marca e a anotação.
      - **writing/**
        - [devices.spec.ts](../../tests/suites/features/practice/writing/devices.spec.ts) — Com a primeira troca retida num segundo aparelho, confere o rascunho em **Abrindo rascunho** só para leitura e, liberada a troca, o texto do primeiro aparelho; depois, com os dois aparelhos mudando o rascunho, confere que os dois textos chegam à conta.
        - [library.spec.ts](../../tests/suites/features/practice/writing/library.spec.ts) — Compara as linhas de propostas e modelos com a linha de Provas e mantém a tecla do repertório na linha do título.
        - [tabs.spec.ts](../../tests/suites/features/practice/writing/tabs.spec.ts) — Confere que a aba aberta da oficina usa a marca `--nav-current` e o texto `--text`, pelas cores computadas e pela cor predominante da captura, com e sem movimento.
        - [workshop.spec.ts](../../tests/suites/features/practice/writing/workshop.spec.ts) — Indica a seção aberta, registra o rascunho da atividade com **Salvo na sua conta** e o salvamento automático com a hora para um estudante conectado, alterna **Proposta | Rascunho** no celular, confere as abas inteiras em 320 px e a moldura do repertório e da atividade inexistente.
    - **rendering/**
      - [routes.spec.ts](../../tests/suites/features/rendering/routes.spec.ts) — Abre as telas no Worker local e verifica erros de JavaScript, recursos, rolagem e largura da página, com a ilustração do curso visível na capa do curso.
      - [routes.ts](../../tests/suites/features/rendering/routes.ts) — Reúne os endereços exercitados com o acervo temporário.
      - [page.ts](../../tests/suites/features/rendering/page.ts) — Acompanha o carregamento da página e dos recursos durante a navegação e espera sumirem os textos de carregamento, inclusive o do progresso do leitor.
      - [viewport.ts](../../tests/suites/features/rendering/viewport.ts) — Mede as dimensões da página e percorre o conteúdo na janela do navegador.
    - **results/**
      - [lists.spec.ts](../../tests/suites/features/results/lists.spec.ts) — Verifica que, em Provas, Questões e Redações, os resultados e a barra de filtros trocam numa View Transition `atlas-swap` ao buscar e ao limpar, com resultados vazios no meio, e que com movimento reduzido a troca é imediata, sem View Transition nem animação dos itens, com a busca enviada pelo Enter. Em `/aulas`, confere que uma nova busca mantém a lista de aulas preenchida, sem recarregar a página.
      - [book.spec.ts](../../tests/suites/features/results/book.spec.ts) — Percorre as duas páginas de um caderno, confere o foco e conserva seu contexto ao abrir questões.
    - **profile/**

      - [appearance.spec.ts](../../tests/suites/features/profile/appearance.spec.ts) — Troca o tema em **Aparência** pelo grupo de rádios, confere o cookie e a escolha depois de recarregar, volta a **Sistema** e pausa e retoma as animações sem mudar a largura do botão.
      - [notebook.spec.ts](../../tests/suites/features/profile/notebook.spec.ts) — Confere que **Apagar meu caderno** começa em **Cancelar**, fecha com Escape sem chamar a API e envia `DELETE /api/notebook` com a conta da página em `X-Atlas-Student` ao confirmar e que uma recusa fica na própria janela e que `OWNER_MISMATCH` recarrega a página, conferido depois do evento `load` do novo documento.
      - [username.spec.ts](../../tests/suites/features/profile/username.spec.ts) — Confere a persistência e a remoção do nome de usuário no **Perfil**, o aviso de erro da troca de senha visível sobre a janela de configuração e a expansão dos formulários do **Perfil** e de **Segurança** pelo teclado com as duas preferências de movimento.

    - **recovery/**
      - [email.spec.ts](../../tests/suites/features/recovery/email.spec.ts) — Retorna ao login após solicitar recuperação, redefine a senha por e-mail e confere em **Segurança** a verificação em duas etapas **Desativada** e o cookie persistente por HTTPS.
      - [factors.spec.ts](../../tests/suites/features/recovery/factors.spec.ts) — Redefine a senha com TOTP e passkey reais e confere a preservação da senha, da sessão e do link quando falta a comprovação.
      - [index.ts](../../tests/suites/features/recovery/index.ts) — Abre o link entregue por e-mail, lê os métodos exigidos e verifica no D1 o estado da conta após cada tentativa.
      - [availability.spec.ts](../../tests/suites/features/recovery/availability.spec.ts) — Verifica que, sem remetente, o login omite a recuperação, links diretos mostram indisponibilidade com **Voltar para o login** como único retorno, e o Worker não cria tokens.
      - [presentation.spec.ts](../../tests/suites/features/recovery/presentation.spec.ts) — Distingue falha temporária de link vencido e verifica ações, estado do formulário e dica da senha.

    - **search/**
      - [finder.spec.ts](../../tests/suites/features/search/finder.spec.ts) — Exercita o teclado, as respostas concorrentes e o texto digitado antes de carregar o cabeçalho, abrindo antes a folha da busca quando o campo fica recolhido. Antes de decidir se abre a folha da busca no celular, espera a saída da folha terminar. No celular, confere que Escape com o campo vazio fecha a folha e que, com texto, fecha primeiro a lista e depois a folha, sem apagar o termo. Confere também que a busca do topo e a da barra de filtros, com texto, não mostram o x nativo.
      - [results.spec.ts](../../tests/suites/features/search/results.spec.ts) — Confere os grupos de resultados sem campo de busca na página, com o tipo e o contexto em partes separadas e a ordem do teclado, o filtro de tipo com as contagens e o termo conservado, **Limpar filtros** só com o tipo escolhido e conservando o termo, os atalhos sem resultados e o convite sem termo, que leva o foco à busca do topo.

    - **study/**
      - **course/**
        - [resume.spec.ts](../../tests/suites/features/study/course/resume.spec.ts) — Com um estudante conectado, troca **Começar: <aula>** por **Continuar: <aula>** e por **Rever o curso** no cabeçalho, confere o medidor da coluna lateral, a numeração 1.1 e a marca **Concluída** só nas aulas feitas.
        - [time.spec.ts](../../tests/suites/features/study/course/time.spec.ts) — Mostra “1h20” numa só linha no cartão da biblioteca e na etiqueta **Leitura** do cabeçalho do curso, com a duração ISO no `<time>`, e esconde a leitura do curso sem tempo.
      - **examples/**
        - [citation.spec.ts](../../tests/suites/features/study/examples/citation.spec.ts) — Confere que a origem do exemplo aparece no cabeçalho como **Baseado em BL 2026 · Questão 1**, sem link quando não há fonte e alinhada ao título, e que o **Ponto de partida** e a resposta ficam em caixas próprias da resolução.
      - **labs/**
        - [pilots.spec.ts](../../tests/suites/features/study/labs/pilots.spec.ts) — Publica as aulas piloto de circuitos e de juros no acervo do teste e confere que o laboratório de Ohm troca a previsão, o teste e o circuito e que a sondagem troca cada passo numa transição `atlas-swap`, com a cor das opções na lista de transições.
      - **outline/**
        - [spy.spec.ts](../../tests/suites/features/study/outline/spy.spec.ts) — Confere que a trilha marca a seção em leitura e as já lidas ao rolar, conta as seções da teoria, numera os passos da estratégia dentro do painel e troca de etapa sem recarregar, com o motivo do bloqueio da Aula rápida.
      - **quiz/**
        - [cards.spec.ts](../../tests/suites/features/study/quiz/cards.spec.ts) — Confere a explicação inicial da verificação com dados e **Iniciar verificação** abaixo dela, uma folha por questão, o contador de respostas, o estado no cabeçalho de cada folha, a marca da escolha errada e o resumo da nota.
        - [recall.spec.ts](../../tests/suites/features/study/quiz/recall.spec.ts) — Confere que a pergunta rápida corrige no aparelho, mostra o retorno com o gabarito e a explicação, leva o foco ao retorno, permite responder de novo e não altera a verificação da aula.
      - **reader/**
        - [modes.spec.ts](../../tests/suites/features/study/reader/modes.spec.ts) — Confere que a seleção em cinza suave da trilha acompanha a etapa aberta em cada largura sem rolagem horizontal, a largura da página durante a troca animada, a troca de etapa pelo histórico sem recarregar e o rodapé que avança e leva o foco ao início da etapa.
        - [opening.spec.ts](../../tests/suites/features/study/reader/opening.spec.ts) — Segue a abertura da unidade pela sequência de estudo até a primeira aula e confere o texto sem rolagem interna.
        - [progress.spec.ts](../../tests/suites/features/study/reader/progress.spec.ts) — Com um estudante conectado, confere a explicação da Aula rápida bloqueada, o menu **Tamanho do texto**, **Concluir sem verificar** e **Concluída** em verde, com o texto branco, a troca de cor em `--duration-base` e imediata com movimento reduzido ou com as animações pausadas, as cores da correção e o foco da verificação, inclusive depois de uma falha.
        - [tools.spec.ts](../../tests/suites/features/study/reader/tools.spec.ts) — Abre a resolução dos exemplos, percorre as seções da trilha no computador e o seletor compacto do celular, guarda uma anotação no painel **Minhas anotações** com o foco devolvido ao fechar e confere que **Tamanho do texto** e **Baixar para ler sem rede** ficam separados no cabeçalho da etapa, com dica.
      - **reading/**
        - [finish.spec.ts](../../tests/suites/features/study/reading/finish.spec.ts) — Segue **Fazer a verificação** do bloco **Ao terminar a leitura** sem recarregar, confere o foco, o resumo da nota, o registro da leitura ao passar, a situação das etapas na trilha e **Abrir a Aula rápida**, e que o rodapé avança de etapa sem disputar o destaque com a verificação, com o bloco final sem a lista **Leitura** e **Verificação**.
        - [margin.spec.ts](../../tests/suites/features/study/reading/margin.spec.ts) — Publica uma fonte numa seção e confere a nota de margem ao lado do texto em tela larga, abaixo dele no celular, e a caixa **Fontes da aula** com o link da obra.
        - [sizes.spec.ts](../../tests/suites/features/study/reading/sizes.spec.ts) — Troca o tamanho do texto pelo menu e confere uma única transição de tipo `atlas-swap` sem nome de transição em `main`, nenhuma com movimento reduzido e a escolha guardada.
        - [states.spec.ts](../../tests/suites/features/study/reading/states.spec.ts) — Confere as transições de cor das alternativas e da bolha, a troca do rótulo da resolução sem mudar a largura, a resposta à passagem do ponteiro pronta na linha **Outros cursos** e o realce conjunto das seções na trilha.
      - **support/**
        - [lessons.ts](../../tests/suites/features/study/support/lessons.ts) — Guarda os endereços das jornadas do treino surpresa e publica a aula seguinte de matemática e uma aula de outro curso com a categoria dele.
        - [surprise.ts](../../tests/suites/features/study/support/surprise.ts) — Conclui a leitura com **Concluir aula** ou **Concluir sem verificar**, avança entre aulas, responde às questões, registra os pedidos de sorteio e espera os bloqueios do treino surpresa.
      - **surprise/**
        - [challenge.spec.ts](../../tests/suites/features/study/surprise/challenge.spec.ts) — Responde ao treino surpresa como estudante conectado e confere o caminho até a aula, o foco pelo teclado, as cores do retorno de cada questão e a pausa depois da aprovação.
        - [draws.spec.ts](../../tests/suites/features/study/surprise/draws.spec.ts) — Sorteia o treino surpresa ao passar de uma aula concluída para a seguinte com `Referrer-Policy: no-referrer`, com e sem a Navigation API, e confirma que outra página no caminho ou a ida e a volta a uma aula de outro curso não fazem o sorteio.
      - **sync/**
        - [progress.spec.ts](../../tests/suites/features/study/sync/progress.spec.ts) — Conclui a leitura num navegador e confere que um navegador novo da mesma conta mostra “Carregando o progresso…” e “Consultando o seu caderno…” enquanto a primeira troca do caderno espera, e depois “2 de 4 etapas”, “50%” e **Concluída**, já que a leitura concluída também conclui os exemplos; confere também que o leitor aberto recebe a conclusão feita em outro aparelho.
        - [course.spec.ts](../../tests/suites/features/study/sync/course.spec.ts) — Conclui a aula e a atividade do treino num navegador e, num navegador novo da mesma conta com a primeira troca do caderno retida, confere “Carregando o progresso…” em **Seu progresso** do curso, sem porcentagem, barra ou placar das etapas, e no cabeçalho do treino, sem barra, caixas de seleção ou concluídas; liberada a troca, o curso mostra “100%”, “1/1 concluídas” e **Rever o curso**, e o treino a barra completa, a atividade marcada e **Escolher outro treino**.
      - **trail/**
        - [crumb.spec.ts](../../tests/suites/features/study/trail/crumb.spec.ts) — Confere que a biblioteca, os treinos e a aba das estratégias não repetem o caminho e que o curso, a aula, a trilha e a estratégia seguem os níveis do endereço, terminam no título da página e nomeiam cada link pelo título do destino. No celular, confere que o caminho vira um só link de volta ao nível anterior, inteiro e com alvo de 44 px, com a página aberta oculta.
      - **training/**
        - [activities.spec.ts](../../tests/suites/features/study/training/activities.spec.ts) — Verifica a linha da atividade como lista de verificação: caixa de seleção circular de 44 px chamada “Concluir: …”, título completo e legível depois de concluído, duração, ausência de **Ler aula**, a conclusão à esquerda do link e a abertura por toque ou teclado.
        - [continue.spec.ts](../../tests/suites/features/study/training/continue.spec.ts) — Troca **Começar: <atividade>** por **Continuar treino: <atividade>** e **Escolher outro treino** conforme as caixas de seleção são marcadas, confere o progresso sob a ação do cabeçalho, que a trilha de uma etapa não mostra a lista de etapas, a contagem da etapa no cabeçalho da caixa e a faixa de abas entre os treinos e as estratégias.
        - [questions.spec.ts](../../tests/suites/features/study/training/questions.spec.ts) — Confere a referência da prova, o tipo Questão e o título legível, a ordem de foco da caixa de seleção para o link e a conclusão reversível no treino, e que a questão concluída na trilha aparece em Meu caderno como **Questão respondida**, com o link para a trilha.
        - [stages.spec.ts](../../tests/suites/features/study/training/stages.spec.ts) — Testa as etapas do treino: a etapa aberta marcada, a troca só ao seguir o link, inclusive pelo teclado, a preservação do progresso, os dados do cabeçalho da etapa e o destaque em cores forçadas.
      - **visitor/**
        - [notebook.spec.ts](../../tests/suites/features/study/visitor/notebook.spec.ts) — Confere que o visitante lê, faz a verificação e abre a Aula rápida só durante a visita, vê **Entrar** no bloco **Ao terminar a leitura**, **Entre para anotar** no painel de anotações e a nota do caderno no leitor, no curso e no treino, com as etiquetas de etapas e atividades e sem a barra de progresso no cabeçalho do treino, e que o estudante conectado vê as ações do caderno nas mesmas páginas.
  - **platform/**

    - **accounts/**

      - [dialog.ts](../../tests/suites/platform/accounts/dialog.ts) — Entra pela janela de acesso com e-mail e senha, com `signIn`, `enter`, que espera a página de chegada, e `signInManager`, que cria um administrador e entra pela página inicial, sai da conta com `signOut` e lê os atributos do cookie de sessão com `sessionCookie`.
      - [index.ts](../../tests/suites/platform/accounts/index.ts) — Reúne num só módulo a criação de contas e a entrada de estudantes e da equipe usadas por todas as jornadas.
      - [password.ts](../../tests/suites/platform/accounts/password.ts) — Cria no D1 local estudantes com senha (`learner`), administradores com a senha da equipe (`manager`) e uma instalação com dois estudantes (`studentSite`).
      - [session.ts](../../tests/suites/platform/accounts/session.ts) — Cria um estudante com sessão completa no D1 local (`student`), devolve o token e o cabeçalho de cookie, grava o cookie HttpOnly no navegador (`admit`) e combina os dois passos em `enrol`.
      - [team.ts](../../tests/suites/platform/accounts/team.ts) — Abre a sessão editorial pela API com `enterTeam` e segura o pedido de entrada da equipe com `holdLogin` para os cenários que conferem o botão em espera.
    - **alerts/**

      - [destination.test.ts](../../tests/suites/platform/alerts/destination.test.ts) — Verifica cadastro e reutilização do destino de alertas, tratamento de conflitos e proteção de credenciais nas mensagens de erro.
      - [index.ts](../../tests/suites/platform/alerts/index.ts) — Fornece os identificadores de conta e Workers usados nas consultas e destinos simulados dos testes de alertas.
      - [plan.test.ts](../../tests/suites/platform/alerts/plan.test.ts) — Confere o escopo das consultas agregadas por host e Worker e a rejeição de valores inválidos antes de formar o SQL.
    - **browser/**

      - [index.ts](../../tests/suites/platform/browser/index.ts) — Expõe a leitura de tokens de CSS e a espera pelo fim das animações, compartilhadas pelas jornadas.
      - [motion.ts](../../tests/suites/platform/browser/motion.ts) — Espera, com `settled`, que as animações de um elemento terminem antes de medir sua posição, como a gaveta do menu ao entrar.
      - [tokens.ts](../../tests/suites/platform/browser/tokens.ts) — Resolve tokens de CSS em valores calculados, com `resolved` para qualquer propriedade e `token` para a cor de um token, usados no lugar das cópias locais de cada cenário.
    - **database/**

      - [schema.ts](../../tests/suites/platform/database/schema.ts) — Aplica os arquivos de migração em ordem pelo binding D1 da fixture e registra cada arquivo no mesmo lote.
      - [index.ts](../../tests/suites/platform/database/index.ts) — Prepara uma base D1 sem contas com as migrações reais da API e remove a cópia de referência ao final da execução do navegador.
      - [copy.test.ts](../../tests/suites/platform/database/copy.test.ts) — Verifica a independência das cópias do D1 e preserva o estado de uma visita que já recebeu escritas.
      - [copy.ts](../../tests/suites/platform/database/copy.ts) — Cria uma cópia privada do esquema D1 para cada instância de teste.
      - [worker.ts](../../tests/suites/platform/database/worker.ts) — Inicia o Worker mínimo de armazenamento para preparar D1 e R2 pelo runtime real.
    - **fixtures/**

      - [catalog.ts](../../tests/suites/platform/fixtures/catalog.ts) — Define os registros de prova, questão e aula e prepara o catálogo, a categoria de matemática e a conta editorial para os testes locais.
      - [index.ts](../../tests/suites/platform/fixtures/index.ts) — Expõe o conteúdo de teste e a operação de preparação usados pelos testes HTTP e de navegador.
      - [material.ts](../../tests/suites/platform/fixtures/material.ts) — Prepara atividades de leitura, treino, redação e estratégias, com a categoria de linguagens e a pergunta rápida da aula Unidades do desenho, no D1 local e grava no R2 a figura usada nos testes.
      - [recovery.ts](../../tests/suites/platform/fixtures/recovery.ts) — Prepara hashes de códigos descartáveis, com expirações distintas, e uma segunda credencial sintética para testar recuperação e MFA.
      - [students.ts](../../tests/suites/platform/fixtures/students.ts) — Prepara estudantes, sessões e confirmações descartáveis no D1 temporário dos contratos de acesso.
    - **health/**

      - [index.ts](../../tests/suites/platform/health/index.ts) — Lê a prontidão e confere status, cache privado, identificador da requisição e o formato público.
      - [readiness.spec.ts](../../tests/suites/platform/health/readiness.spec.ts) — Usa Workers locais para conferir prontidão com acervo vazio, configuração D1 removida e ausência de R2.

    - **hosting/**

      - [browser.ts](../../tests/suites/platform/hosting/browser.ts) — Inicia os Workers do Playwright, sinaliza prontidão depois de aplicar as migrações e preparar o acervo e encerra os serviços ao receber um sinal.
      - [http.ts](../../tests/suites/platform/hosting/http.ts) — Controla pela entrada e saída padrão a instância local solicitada pelos testes de contrato HTTP em Rust.
      - [index.ts](../../tests/suites/platform/hosting/index.ts) — Prepara o D1 temporário e o acervo dos testes e fecha a página do navegador antes de liberar os Workers e o disco.
      - [local.ts](../../tests/suites/platform/hosting/local.ts) — Valida origens de loopback para suítes que gravam dados, troca a origem por `localhost` com `onLocalhost` e define o sinal de prontidão aguardado pelo Playwright.
      - [site.ts](../../tests/suites/platform/hosting/site.ts) — Prepara e encerra o site isolado de cada teste com o catálogo, a política de acesso e a origem `localhost` escolhidos pela jornada.
    - **mail/**
      - [site.ts](../../tests/suites/platform/mail/site.ts) — Prepara e encerra a instância HTTPS de cada jornada de cadastro ou recuperação antes e depois das ações de navegador.
      - [index.ts](../../tests/suites/platform/mail/index.ts) — Liga o envio de e-mail à caixa de saída de uma instância local e aguarda as requisições HTTPS antes de encerrar os Workers.
      - [inbox.ts](../../tests/suites/platform/mail/inbox.ts) — Lê mensagens novas na caixa local por HTTPS e confere destinatário, rota e origem dos links de cadastro e recuperação.
    - **notebook/**
      - [index.ts](../../tests/suites/platform/notebook/index.ts) — Reexporta os auxiliares de segundo aparelho e de leitura do caderno da conta.
      - [devices.ts](../../tests/suites/platform/notebook/devices.ts) — Abre um segundo aparelho com a mesma sessão e a primeira troca do caderno retida até a liberação e lê os registros ativos da conta pela API.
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
        - [index.ts](../../tests/suites/platform/probe/checks/index.ts) — Encaminha as requisições dos testes de monitoramento aos Workers locais com método, corpo, cookie e origem, devolve a resposta com a codificação de transporte resolvida e os cookies, e cria a conta de teste da sonda com senha e sessão.
        - [probe.spec.ts](../../tests/suites/platform/probe/checks/probe.spec.ts) — Testa o percurso do visitante, que pula o caderno, e o da conta de teste, que reabre a anotação, registra falhas por etapa e verifica que o navegador não encaminha credenciais, outros destinos ou métodos.
      - **flow/**

        - [index.ts](../../tests/suites/platform/probe/flow/index.ts) — Expõe o executor da jornada e o formato resumido do resultado.
        - [journey.ts](../../tests/suites/platform/probe/flow/journey.ts) — Descobre a aula na biblioteca, confirma o texto de leitura, abre **Anotações** no painel da etapa quando o campo está fechado, salva a anotação e procura seu vínculo no caderno recarregado.
        - [session.ts](../../tests/suites/platform/probe/flow/session.ts) — Controla a sessão efêmera do Chromium, o prazo e o resultado de cada etapa, e só confere o caderno quando a conta de teste entrou.
      - **network/**
        - [resources.ts](../../tests/suites/platform/probe/network/resources.ts) — Identifica os recursos permitidos durante a leitura monitorada no navegador.

        - [access.ts](../../tests/suites/platform/probe/network/access.ts) — Valida a origem e medeia leituras de aula, caderno e recursos com credenciais apenas para documentos e dados permitidos.
        - [identity.ts](../../tests/suites/platform/probe/network/identity.ts) — Detecta políticas de acesso, entra com a conta de teste quando ela está configurada, inclusive em instalação aberta, confirma o papel de estudante e guarda apenas em memória o cookie usado para ler o acervo e o caderno e encerrar a sessão.
        - [index.ts](../../tests/suites/platform/probe/network/index.ts) — Expõe a política de rede e a autenticação temporária ao executor.
        - [request.ts](../../tests/suites/platform/probe/network/request.ts) — Executa as requisições dedicadas para detectar a política, iniciar ou encerrar a sessão, mantendo qualquer redirecionamento fora do fluxo.
    - **recovery/**

      - [archive.test.ts](../../tests/suites/platform/recovery/archive.test.ts) — Exporta o acervo sintético pelos endpoints autenticados, restaura os volumes em D1 e R2 novos e confere as leituras públicas. Exercita rejeições de acesso, arquivo inválido, restauração incompleta e mídia adulterada.
      - [archive.ts](../../tests/suites/platform/recovery/archive.ts) — Baixa os volumes na ordem do plano e confere o manifesto, o tamanho, o conteúdo e as contagens declaradas de cada volume e o recibo sem categorias provisórias.
      - [index.ts](../../tests/suites/platform/recovery/index.ts) — Calcula os hashes SHA-256 dos registros, vínculos, categorias e mídias e identifica divergências entre os inventários.
      - [session.ts](../../tests/suites/platform/recovery/session.ts) — Abre sessões editoriais locais, envia volumes por formulário e restringe o transporte à origem de loopback.
    - **release/**

      - [admin.test.ts](../../tests/suites/platform/release/admin.test.ts) — Verifica credenciais independentes, arquivo privado e preservação de cadastros existentes ao aplicar o plano inicial.
      - [database.ts](../../tests/suites/platform/release/database.ts) — Aplica em memória as migrações utilizadas para conferir o provisionamento das identidades.
      - [identity.test.ts](../../tests/suites/platform/release/identity.test.ts) — Exercita a criação concorrente da chave local, permissões do arquivo e validação do remetente autorizado.
      - [workers.test.ts](../../tests/suites/platform/release/workers.test.ts) — Testa os parâmetros de migração e publicação, a ordem dos Workers, o segredo obrigatório do caderno, a sala em tempo real, as opções de monitoramento e a limpeza da configuração temporária.
    - **tls/**
      - [drain.test.ts](../../tests/suites/platform/tls/drain.test.ts) — Inicia o encerramento com uma leitura em curso e confere a entrega inteira da resposta antes de liberar os Workers.
      - [index.ts](../../tests/suites/platform/tls/index.ts) — Limita a confiança do Chromium à chave pública efêmera do certificado de loopback usado no cenário.
      - [certificate.ts](../../tests/suites/platform/tls/certificate.ts) — Emite com OpenSSL uma identidade temporária para 127.0.0.1 e obtém a impressão digital da chave pública.
      - [listener.ts](../../tests/suites/platform/tls/listener.ts) — Encaminha HTTPS ao Worker real e, ao encerrar, aguarda as requisições em curso e verifica se ocorreu alguma falha de transporte.

    - **structure/**

      - [layout.test.ts](../../tests/suites/platform/structure/layout.test.ts) — Confere profundidade, índices e agrupamento. Exercita a regra que mantém as suítes e suas referências visuais dentro de tests/suites/.
      - [origin.test.ts](../../tests/suites/platform/structure/origin.test.ts) — Verifica quais endereços podem ser usados como origem local nas suítes com operações de escrita.
      - [sources.test.ts](../../tests/suites/platform/structure/sources.test.ts) — Confere a comparação de trechos de 80 tokens entre arquivos e revisões.
