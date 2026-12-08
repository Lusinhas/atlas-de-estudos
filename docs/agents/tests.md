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
      - [support.ts](../../tests/suites/features/access/support.ts) — Localiza a janela de acesso pelo nome, abre **Entrar** no pé do menu lateral, passando pela gaveta no celular, preenche e envia as credenciais e confere a janela fechada sem `acesso` no endereço e a duração da animação de abertura conforme o movimento reduzido.
    - **disciplines/**

      - **curriculum/**
        - [family.spec.ts](../../tests/suites/features/disciplines/curriculum/family.spec.ts) — Segue da tabela de categorias para **Disciplinas desta categoria**, cria pelo registro uma disciplina com a categoria preenchida por `?categoria=` e, na disciplina ainda sem etapas, abre **Nova etapa nesta disciplina** com a disciplina preenchida.
      - **editor/**
        - [catalog.spec.ts](../../tests/suites/features/disciplines/editor/catalog.spec.ts) — Cria pela área editorial uma categoria e uma disciplina com ícones 3D diferentes e uma etapa, confere a etapa com o nome da disciplina na aula, os ícones desenhados na faixa de áreas, na linha do curso, na abertura da área e na página do curso, e leva o nome de uma categoria editada à biblioteca e ao filtro de áreas do banco de questões.
        - [errors.spec.ts](../../tests/suites/features/disciplines/editor/errors.spec.ts) — Mostra o identificador inválido junto ao campo, com foco e descrição acessível, sem perder o ícone escolhido, e a exclusão recusada de uma categoria com disciplinas junto da ação, com a categoria mantida na tabela da coleção.
        - [keyboard.spec.ts](../../tests/suites/features/disciplines/editor/keyboard.spec.ts) — Percorre o seletor de ícone com as setas, confere o contorno de foco com o token `--focus` e a escolhida com o fundo `--choice`, grava a escolha pelo teclado e mede alvos de 44 px e a grade de duas colunas sem rolagem lateral a 320 px.
        - [upload.spec.ts](../../tests/suites/features/disciplines/editor/upload.spec.ts) — Exige a descrição e recusa o SVG antes do envio, envia um PNG como ícone próprio, grava a disciplina e confere a imagem na linha da biblioteca e na abertura do curso.
      - **support/**
        - [editor.ts](../../tests/suites/features/disciplines/support/editor.ts) — Entra na área editorial pela API, abre páginas hidratadas, cria registros com CSRF, localiza as opções do seletor de ícone e a exclusão, espera o endereço do registro salvo para ler o identificador e espera o desenho dos ícones 3D.
    - **documentation/**
      - [swagger.spec.ts](../../tests/suites/features/documentation/swagger.spec.ts) — Abre a documentação OpenAPI real, confere a leitura sem cookies ou tráfego externo e verifica os métodos HTTP aceitos pela página.
      - [viewer.spec.ts](../../tests/suites/features/documentation/viewer.spec.ts) — Confere que as setas e os seletores do Swagger usam os desenhos do Atlas, inclusive em cores forçadas, e que o menu da documentação fecha com Escape, toque fora e retorno pelo histórico no celular.
    - **enrollment/**

      - [access.spec.ts](../../tests/suites/features/enrollment/access.spec.ts) — Confere o cadastro fechado, o retorno à questão protegida e as políticas de acervo, cadastro e confirmação definidas pelo ambiente, nas chaves de **Políticas de acesso**, sem alterar as preferências salvas.
      - [confirmation.spec.ts](../../tests/suites/features/enrollment/confirmation.spec.ts) — Cadastra e confirma uma conta pela caixa local, testa o retorno ao login e o reenvio contextual e abre o link na mesma aba sem expor e-mail ou código.
      - [index.ts](../../tests/suites/features/enrollment/index.ts) — Abre o cadastro pelo link **Criar conta** da janela de acesso, entra e confere a marca de sessão `data-session="student"` e os métodos vazios em **Segurança**, o bloqueio de contas pendentes e a privacidade do endereço no navegador.
      - [manager.ts](../../tests/suites/features/enrollment/manager.ts) — Prepara um administrador no D1 da suíte e autentica sua sessão pela página inicial.
      - [roles.spec.ts](../../tests/suites/features/enrollment/roles.spec.ts) — Cria um editor pela tabela de contas, entra com a mesma sessão de estudante na área editorial e confere a **Visão geral**, o bloqueio das contas, da auditoria e das seções do site, a documentação da API sem as rotas administrativas e o menu **Área editorial** sem os links de contas, seções do site e auditoria.

    - **entry/**
      - **editor/**
        - [choices.spec.ts](../../tests/suites/features/entry/editor/choices.spec.ts) — Abre uma questão na área editorial e confere as alternativas com o campo **Opcional**, sem a lista **Gabarito** e com B marcada como correta, marca C pelo **Correta** da própria linha e verifica que **Salvar registro** grava `C` no gabarito lido pela API.
      - **home/**
        - [home.spec.ts](../../tests/suites/features/entry/home/home.spec.ts) — Abre a capa restrita como visitante, confere o conteúdo público e segue os caminhos voluntário e protegido de entrada.
        - [motion.spec.ts](../../tests/suites/features/entry/home/motion.spec.ts) — Confere a entrada da apresentação em uma duração de página sem deslocar o conteúdo, o download do renderizador só quando uma cena aparece, a apresentação e as cenas paradas com movimento reduzido, as caixas vazias e do mesmo tamanho sem WebGL e o botão **Pausar animações** do painel de aparência, que para as cenas e continua valendo depois de recarregar.
        - [entry.ts](../../tests/suites/features/entry/home/entry.ts) — Encontra o atalho **Entrar** na barra superior ou, nas telas estreitas, na gaveta do menu.
      - **links/**
        - [links.spec.ts](../../tests/suites/features/entry/links/links.spec.ts) — Compara os efeitos de ponteiro e pressão dos atalhos da capa e do botão Entrar com o botão Conhecer o Atlas. Exercita navegação e envio do formulário por teclado ou toque.
      - **team/**
        - [busy.spec.ts](../../tests/suites/features/entry/team/busy.spec.ts) — Confere que **Entrar na administração** troca o rótulo por **Aguarde…** sem mudar de largura e mostra a linha de espera, que para com as animações pausadas, e que o botão volta ao normal depois da recusa.
        - [sections.spec.ts](../../tests/suites/features/entry/team/sections.spec.ts) — Oculta **Questões** em **Seções do site**, confere o envio só da mudança, a visibilidade pública e a entrada **Ocultação** no histórico e, num conflito 409, recarrega as chaves e explica que outra pessoa mudou as seções.
        - [session.ts](../../tests/suites/features/entry/team/session.ts) — Abre a sessão editorial pela API e segura o pedido de entrada da equipe para os cenários que conferem o botão em espera.
        - [team.spec.ts](../../tests/suites/features/entry/team/team.spec.ts) — Verifica o cartão de acesso da equipe na instalação de leitura aberta, a recusa da senha com uma única tentativa e a chegada à **Visão geral** ao corrigi-la, com a **Conta editorial**. Busca uma aula na tabela da coleção, cadastra uma instituição, filtra a auditoria e confirma ou cancela a exclusão de um registro pela janela modal.

    - **exams/**
      - [archive.spec.ts](../../tests/suites/features/exams/archive.spec.ts) — Alterna zero, uma e oito bancas no D1, confere a navegação por instituição e por simulados e exercita filtros de ano e busca.
      - [booklet.spec.ts](../../tests/suites/features/exams/booklet.spec.ts) — Confere no Worker a sequência de questões distribuídas entre um caderno e seu complemento.
      - [selection.spec.ts](../../tests/suites/features/exams/selection.spec.ts) — Combina instituições e verifica resultados, histórico e animação com e sem preferência por movimento reduzido e envio sem JavaScript.
      - [layout.ts](../../tests/suites/features/exams/layout.ts) — Mede o painel de instituições no Chromium e verifica se todos os nomes e controles couberam nas linhas disponíveis.
      - **snapshots/**
        - **celular/**
          - [instituicoes-marcadas.png](../../tests/suites/features/exams/snapshots/celular/instituicoes-marcadas.png) — Registra o seletor com uma seleção múltipla no celular.
          - [instituicoes-muitas.png](../../tests/suites/features/exams/snapshots/celular/instituicoes-muitas.png) — Registra o seletor com várias instituições disponíveis no celular.
          - [instituicoes-nenhuma.png](../../tests/suites/features/exams/snapshots/celular/instituicoes-nenhuma.png) — Registra o seletor com o acervo sem instituições no celular.
          - [instituicoes-uma.png](../../tests/suites/features/exams/snapshots/celular/instituicoes-uma.png) — Registra o seletor com uma instituição disponível no celular.
        - **computador/**
          - [instituicoes-marcadas.png](../../tests/suites/features/exams/snapshots/computador/instituicoes-marcadas.png) — Registra o seletor com uma seleção múltipla no computador.
          - [instituicoes-muitas.png](../../tests/suites/features/exams/snapshots/computador/instituicoes-muitas.png) — Registra o seletor com várias instituições disponíveis no computador.
          - [instituicoes-nenhuma.png](../../tests/suites/features/exams/snapshots/computador/instituicoes-nenhuma.png) — Registra o seletor com o acervo sem instituições no computador.
          - [instituicoes-uma.png](../../tests/suites/features/exams/snapshots/computador/instituicoes-uma.png) — Registra o seletor com uma instituição disponível no computador.
    - **identity/**

      - [authenticator.ts](../../tests/suites/features/identity/authenticator.ts) — Instala um autenticador CTAP2 virtual no Chromium e gera códigos TOTP a partir da chave temporária do teste.
      - [fixture.ts](../../tests/suites/features/identity/fixture.ts) — Prepara estudantes sintéticos em um D1 isolado e facilita pela interface o login, inclusive com a espera pela página de chegada, e o encerramento de sessão.
      - [index.ts](../../tests/suites/features/identity/index.ts) — Abre a página **Segurança** depois da entrada, cadastra o aplicativo autenticador e a passkey pela interface e verifica os métodos efetivamente registrados.
      - [mfa.spec.ts](../../tests/suites/features/identity/mfa.spec.ts) — Confere a abertura, o fechamento e a devolução do foco nos diálogos de segurança, o cadastro de passkey e TOTP, o login com segunda etapa e a remoção confirmada do último fator.
      - [privacy.spec.ts](../../tests/suites/features/identity/privacy.spec.ts) — Alterna dois estudantes, verifica a separação das anotações e acompanha a atualização do caderno em outra aba sem BroadcastChannel.
    - **navigation/**

      - **controls/**
        - [feedback.spec.ts](../../tests/suites/features/navigation/controls/feedback.spec.ts) — Confere que o botão de busca e os links do menu lateral reagem ao ponteiro e à pressão sem deslocamento, com e sem movimento reduzido, e que a alternativa marcada continua distinguível em cores forçadas.
        - [shortcuts.spec.ts](../../tests/suites/features/navigation/controls/shortcuts.spec.ts) — Verifica a entrada na barra ou no pé do menu para quem visita, o foco e a seção atual na navegação pessoal, a imagem do atalho de sincronização, sua adaptação à largura e a navegação pela tecla Enter.
        - [targets.spec.ts](../../tests/suites/features/navigation/controls/targets.spec.ts) — Confere que cada política de acesso do painel reúne a caixa e o texto num alvo de pelo menos 40 px, ou 44 px no celular, acionado pelo texto.
        - **snapshots/**
          - **celular/**
            - [caderno.png](../../tests/suites/features/navigation/controls/snapshots/celular/caderno.png) — Registra o atalho do caderno no celular.
          - **computador/**
            - [caderno.png](../../tests/suites/features/navigation/controls/snapshots/computador/caderno.png) — Registra o atalho do caderno no computador.
      - **frame/**
        - [credits.spec.ts](../../tests/suites/features/navigation/frame/credits.spec.ts) — Confere que a página não tem rodapé, que o menu **Mais** abre e fecha sem JavaScript com a documentação da API e leva aos créditos, e o acesso sem JavaScript à autoria e às licenças pelo link da seção Sobre o Atlas, com **Ver créditos das artes** na resposta sobre a autoria.
        - [header.spec.ts](../../tests/suites/features/navigation/frame/header.spec.ts) — Verifica navegação pelo teclado, ícone do curso do curso, enunciado disponível sem JavaScript e a busca do cabeçalho livre dos atalhos em qualquer largura.
      - **motion/**
        - [areas.spec.ts](../../tests/suites/features/navigation/motion/areas.spec.ts) — Confere que a seleção das áreas editoriais desliza só na página de origem e muda sem deslizar com movimento reduzido.
        - [motion.spec.ts](../../tests/suites/features/navigation/motion/motion.spec.ts) — Confere a direção das transições entre seções e o comportamento quando o estudante prefere movimento reduzido.
    - **notebook/**

      - **layout/**
        - [rail.spec.ts](../../tests/suites/features/notebook/layout/rail.spec.ts) — Confere a ferramenta aberta marcada na coluna lateral de cada página do caderno e a abertura do conteúdo por toda a linha do registro, com a remoção acima do link.
      - **offline/**
        - [reader.spec.ts](../../tests/suites/features/notebook/offline/reader.spec.ts) — Verifica se um material preparado permanece acessível em uma nova aba sem conexão, o espaço do aviso no leitor e a janela e a resolução dos exemplos de um conjunto salvo.
      - **records/**
        - [collections.spec.ts](../../tests/suites/features/notebook/records/collections.spec.ts) — Exercita a persistência, a busca e a remoção confirmada de anotações.
        - [compose.spec.ts](../../tests/suites/features/notebook/records/compose.spec.ts) — Escreve e cancela uma anotação livre no caderno e confere o foco e o painel recolhido.
        - [dialog.spec.ts](../../tests/suites/features/notebook/records/dialog.spec.ts) — Fecha a confirmação de remoção com duas teclas Escape em menos de 40 ms, reabre o diálogo e conclui a remoção com o foco no título dos registros.
        - [empty.spec.ts](../../tests/suites/features/notebook/records/empty.spec.ts) — Confere que os estados vazios do caderno, do caderno de erros e da revisão separam título e texto apenas pelo espaço da grade.
      - **vault/**
        - [confirm.spec.ts](../../tests/suites/features/notebook/vault/confirm.spec.ts) — Exige confirmação antes de excluir o cofre, conclui uma exclusão interrompida e leva o foco ao título da conexão.
        - [focus.spec.ts](../../tests/suites/features/notebook/vault/focus.spec.ts) — Leva o foco ao campo da frase recusada, mantém o botão de criação focável e sem repetir o pedido enquanto o cofre é criado e depois foca o título dos aparelhos conectados.
        - [sync.spec.ts](../../tests/suites/features/notebook/vault/sync.spec.ts) — Sincroniza a edição local de uma anotação ausente no backup restaurado do cofre e confere que a frase só fica na página enquanto visível.
    - **practice/**

      - **catalog/**
        - [bank.spec.ts](../../tests/suites/features/practice/catalog/bank.spec.ts) — Mantém no formulário do banco a fase recebida por link e mostra a faixa de carregamento até a chegada de uma busca demorada.
        - [clear.spec.ts](../../tests/suites/features/practice/catalog/clear.spec.ts) — Confere a animação ao preencher, o foco, o espaço liberado e a limpeza nativa dos seis catálogos em movimento reduzido.
        - [filters.spec.ts](../../tests/suites/features/practice/catalog/filters.spec.ts) — Leva o foco ao campo de busca ao limpar os filtros pelo teclado em questões, provas e redações e confere no celular que o botão de busca acompanha a largura dos campos.
        - [search.spec.ts](../../tests/suites/features/practice/catalog/search.spec.ts) — Verifica a busca global, o envio dos filtros, as coleções sem resultados com o encaminhamento à oficina e a abertura das opções adicionais pelo teclado sem JavaScript.
      - **question/**
        - [answer.spec.ts](../../tests/suites/features/practice/question/answer.spec.ts) — Registra a resposta sem perder a marca de revisão feita em outra aba, confere as cores da correção e mantém o foco do motivo do erro dentro do painel.
        - [hints.spec.ts](../../tests/suites/features/practice/question/hints.spec.ts) — Revela as pistas em sequência, salva o motivo do erro e acompanha a classificação até o caderno de erros.
        - [saving.spec.ts](../../tests/suites/features/practice/question/saving.spec.ts) — Segura a gravação no IndexedDB e confere que **Registrar resposta** e **Salvar motivo** mantêm o foco, ficam indisponíveis por `aria-disabled` e gravam uma única vez ao serem acionados de novo.
        - [support.spec.ts](../../tests/suites/features/practice/question/support.spec.ts) — Recolhe e reabre o material de apoio pelo teclado, com transição e com movimento reduzido.
      - **simulation/**
        - [resume.spec.ts](../../tests/suites/features/practice/simulation/resume.spec.ts) — Confere os limites de quantidade e duração, retoma a resposta após recarregar e corrige o simulado no servidor.
        - [timer.spec.ts](../../tests/suites/features/practice/simulation/timer.spec.ts) — Verifica a entrega manual após seis horas no modo sem prazo, a rejeição da duração zero e a correção automática ao vencer o prazo.
      - **writing/**
        - [library.spec.ts](../../tests/suites/features/practice/writing/library.spec.ts) — Compara as linhas de propostas e modelos com a linha de Provas e mantém a tecla do repertório na linha do título.
        - [tabs.spec.ts](../../tests/suites/features/practice/writing/tabs.spec.ts) — Confere que a aba aberta da oficina usa `--select` e `--select-ink`, pelas cores computadas e pela cor predominante da captura, com e sem movimento.
        - [workshop.spec.ts](../../tests/suites/features/practice/writing/workshop.spec.ts) — Indica a seção aberta da oficina, registra o rascunho da atividade e confere a moldura do repertório e da atividade inexistente.
    - **rendering/**
      - [routes.spec.ts](../../tests/suites/features/rendering/routes.spec.ts) — Abre as telas no Worker local e verifica erros de JavaScript, recursos, rolagem e largura da página.
      - [routes.ts](../../tests/suites/features/rendering/routes.ts) — Reúne os endereços exercitados com o acervo temporário.
      - [page.ts](../../tests/suites/features/rendering/page.ts) — Acompanha o carregamento da página e dos recursos durante a navegação.
      - [viewport.ts](../../tests/suites/features/rendering/viewport.ts) — Mede as dimensões da página e percorre o conteúdo na janela do navegador.
    - **results/**
      - [lists.spec.ts](../../tests/suites/features/results/lists.spec.ts) — Verifica entrada e saída de itens, resultados vazios e movimento reduzido em Provas, Questões e Redações.
      - [book.spec.ts](../../tests/suites/features/results/book.spec.ts) — Percorre as duas páginas de um caderno, confere o foco e conserva seu contexto ao abrir questões.
    - **profile/**

      - [appearance.spec.ts](../../tests/suites/features/profile/appearance.spec.ts) — Troca o tema em **Aparência** pelo grupo de rádios, confere o cookie e a escolha depois de recarregar, volta a **Sistema** e pausa e retoma as animações sem mudar a largura do botão.
      - [notebook.spec.ts](../../tests/suites/features/profile/notebook.spec.ts) — Confere que **Apagar meu caderno** começa em **Cancelar**, fecha com Escape sem chamar a API e envia `DELETE /api/notebook` ao confirmar, que uma recusa fica na própria janela e que as páginas da conta não mencionam o cofre.
      - [username.spec.ts](../../tests/suites/features/profile/username.spec.ts) — Confere a persistência e a remoção do nome de usuário no **Perfil**, o aviso de erro da troca de senha visível sobre a janela de configuração e a expansão dos formulários do **Perfil** e de **Segurança** pelo teclado com as duas preferências de movimento.

    - **recovery/**
      - [email.spec.ts](../../tests/suites/features/recovery/email.spec.ts) — Retorna ao login após solicitar recuperação, redefine a senha por e-mail e confere em **Segurança** os fatores preservados e o cookie persistente por HTTPS.
      - [factors.spec.ts](../../tests/suites/features/recovery/factors.spec.ts) — Redefine a senha com TOTP e passkey reais e confere a preservação da senha, da sessão e do link quando falta a comprovação.
      - [index.ts](../../tests/suites/features/recovery/index.ts) — Abre o link entregue por e-mail, lê os métodos exigidos e verifica no D1 o estado da conta após cada tentativa.
      - [availability.spec.ts](../../tests/suites/features/recovery/availability.spec.ts) — Verifica que, sem remetente, o login omite a recuperação, links diretos mostram indisponibilidade, e o Worker não cria tokens.
      - [presentation.spec.ts](../../tests/suites/features/recovery/presentation.spec.ts) — Distingue falha temporária de link vencido e verifica ações, estado do formulário e dica da senha.

    - **search/**
      - [finder.spec.ts](../../tests/suites/features/search/finder.spec.ts) — Exercita o teclado, as respostas concorrentes e o texto digitado antes de carregar o cabeçalho, abrindo antes a folha da busca quando o campo fica recolhido.
      - [results.spec.ts](../../tests/suites/features/search/results.spec.ts) — Confere os grupos de resultados sem campo de busca na página, com o tipo e o contexto em partes separadas e a ordem do teclado, o filtro de tipo com as contagens e o termo conservado, os atalhos sem resultados e o convite sem termo, que leva o foco à busca do topo.

    - **study/**
      - **examples/**
        - [citation.spec.ts](../../tests/suites/features/study/examples/citation.spec.ts) — Confere que a questão de origem sem fonte aparece como texto, sem link, aviso de nova aba, indicação de destino nem inversão sob o ponteiro.
      - **reader/**
        - [modes.spec.ts](../../tests/suites/features/study/reader/modes.spec.ts) — Realinha a seleção das abas de modo a cada largura e confere a largura da página durante a troca animada.
        - [opening.spec.ts](../../tests/suites/features/study/reader/opening.spec.ts) — Segue a abertura da unidade pela sequência de estudo até a primeira aula e confere o texto sem rolagem interna.
        - [progress.spec.ts](../../tests/suites/features/study/reader/progress.spec.ts) — Confere se concluir a leitura e passar na verificação libera a aula rápida no mesmo aparelho e se o retorno das questões usa as cores de sucesso.
        - [tools.spec.ts](../../tests/suites/features/study/reader/tools.spec.ts) — Abre a resolução dos exemplos, percorre o sumário **Nesta estratégia** pelo teclado e pelo toque e guarda uma anotação local.
      - **support/**
        - [lessons.ts](../../tests/suites/features/study/support/lessons.ts) — Guarda os endereços das jornadas do treino surpresa e publica a aula seguinte de matemática e uma aula de outro curso com a categoria dele.
        - [surprise.ts](../../tests/suites/features/study/support/surprise.ts) — Conclui a leitura, avança entre aulas, responde às questões, registra os pedidos de sorteio e espera os bloqueios do treino surpresa.
        - [tokens.ts](../../tests/suites/features/study/support/tokens.ts) — Resolve tokens de CSS em valores calculados para comparar os estilos das jornadas de estudo.
      - **surprise/**
        - [challenge.spec.ts](../../tests/suites/features/study/surprise/challenge.spec.ts) — Responde ao treino surpresa e confere o caminho até a aula, o foco pelo teclado, as cores do retorno de cada questão e a pausa depois da aprovação.
        - [draws.spec.ts](../../tests/suites/features/study/surprise/draws.spec.ts) — Sorteia o treino surpresa ao passar de uma aula concluída para a seguinte com `Referrer-Policy: no-referrer`, com e sem a Navigation API, e confirma que outra página no caminho ou a ida e a volta a uma aula de outro curso não fazem o sorteio.
      - **trail/**
        - [crumb.spec.ts](../../tests/suites/features/study/trail/crumb.spec.ts) — Percorre a biblioteca, o curso, a aula, os treinos, a trilha e as estratégias e confere que o caminho segue os níveis do endereço, termina no título da página e nomeia cada link pelo título do destino.
      - **training/**
        - [activities.spec.ts](../../tests/suites/features/study/training/activities.spec.ts) — Verifica o número, o título completo e a duração abaixo do título de cada aula no treino, com abertura por toque ou teclado, preservação do progresso e o rótulo **Concluída** no início do nome do botão concluído.
        - [questions.spec.ts](../../tests/suites/features/study/training/questions.spec.ts) — Confere a leitura da referência da prova e do título da questão, a abertura por teclado e a conclusão reversível no treino.
        - [stages.spec.ts](../../tests/suites/features/study/training/stages.spec.ts) — Testa a lista de etapas do treino: a etapa aberta marcada, a troca só ao seguir o link, inclusive pelo teclado, a preservação do progresso, a posição e a contagem da etapa como dados separados na barra de título, com texto de apoio, e o destaque em cores forçadas.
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

      - [catalog.ts](../../tests/suites/platform/fixtures/catalog.ts) — Define os registros de prova, questão e aula e prepara o catálogo, a categoria de matemática e a conta editorial para os testes locais.
      - [index.ts](../../tests/suites/platform/fixtures/index.ts) — Expõe o conteúdo de teste e a operação de preparação usados pelos testes HTTP e de navegador.
      - [material.ts](../../tests/suites/platform/fixtures/material.ts) — Prepara atividades de leitura, treino, redação e estratégias, com a categoria de linguagens, no D1 local e grava no R2 a figura usada nos testes.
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
        - [resources.ts](../../tests/suites/platform/probe/network/resources.ts) — Identifica os recursos permitidos durante a leitura monitorada no navegador.

        - [access.ts](../../tests/suites/platform/probe/network/access.ts) — Valida a origem e medeia leituras de aula, caderno e recursos com credenciais apenas para documentos e dados permitidos.
        - [identity.ts](../../tests/suites/platform/probe/network/identity.ts) — Detecta políticas de acesso, confirma o papel de estudante e guarda apenas em memória o cookie usado para ler o acervo restrito e encerrar a sessão.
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
      - [workers.test.ts](../../tests/suites/platform/release/workers.test.ts) — Testa os parâmetros de migração e publicação, a ordem dos Workers, as opções de monitoramento e a limpeza da configuração temporária.
    - **tls/**
      - [drain.test.ts](../../tests/suites/platform/tls/drain.test.ts) — Inicia o encerramento com uma leitura em curso e confere a entrega inteira da resposta antes de liberar os Workers.
      - [index.ts](../../tests/suites/platform/tls/index.ts) — Limita a confiança do Chromium à chave pública efêmera do certificado de loopback usado no cenário.
      - [certificate.ts](../../tests/suites/platform/tls/certificate.ts) — Emite com OpenSSL uma identidade temporária para 127.0.0.1 e obtém a impressão digital da chave pública.
      - [listener.ts](../../tests/suites/platform/tls/listener.ts) — Encaminha HTTPS ao Worker real e, ao encerrar, aguarda as requisições em curso e verifica se ocorreu alguma falha de transporte.

    - **structure/**

      - [layout.test.ts](../../tests/suites/platform/structure/layout.test.ts) — Confere profundidade, índices e agrupamento. Exercita a regra que mantém as suítes e suas referências visuais dentro de tests/suites/.
      - [origin.test.ts](../../tests/suites/platform/structure/origin.test.ts) — Verifica quais endereços podem ser usados como origem local nas suítes com operações de escrita.
      - [sources.test.ts](../../tests/suites/platform/structure/sources.test.ts) — Confere a comparação de trechos de 80 tokens entre arquivos e revisões.
