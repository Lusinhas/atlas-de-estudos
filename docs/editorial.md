# Guia da área editorial

Abra **Área editorial** (`/admin`). Em **Acesso da equipe**, preencha **Usuário** e **Senha** e selecione **Entrar na administração**. Para criar uma conta no ambiente local, consulte o [guia de operações](operations.md).

## Cadastrar o primeiro material

1. Abra **Instituições → Cadastrar instituição**. Preencha **Nome completo**, **Sigla** e **Identificador na URL**. Selecione **Salvar instituição**.
2. Em **Provas**, abra **Criar registro**. Selecione a instituição e preencha o ano e o título. A fase e o caderno distinguem variantes da mesma edição. Selecione **Salvar registro**.
3. Em **Questões**, abra **Criar registro** e escolha a instituição e a prova. Informe o número e o enunciado. Use **Contexto** para o material de apoio. Para uma questão objetiva, preencha **Alternativas em JSON** e **Gabarito**. Salve a questão e confira sua transcrição.

[Formulários editoriais](../services/frontend/src/features/editor/records) · [Vínculos de instituições e provas](../services/frontend/src/features/editor/institutions)

## Conferir e criar pistas

Abra um registro de questão ou de proposta de redação. Compare a transcrição com a fonte, incluindo imagens, alternativas e gabarito. Selecione **Marcar como verificada** e **Salvar registro**. Uma alteração no enunciado, nas alternativas ou no gabarito devolve a questão à conferência.

Na edição de uma questão, use **Pista 1** para uma orientação inicial e **Pista 2** para uma ajuda mais direta. Cada pista aceita até 500 caracteres. Selecione **Salvar pistas**. Para removê-las, esvazie os dois campos e salve.

[Controles de conferência e pistas](../services/frontend/src/features/editor/hints) · [Revisão e visibilidade](../tests/http/editor/review.ts)

## Aulas e redações

- **Aulas.** Informe o título, o identificador na URL e o identificador de um módulo do curso. O conteúdo aceita Markdown. Em um acervo novo, importe os cursos e módulos antes de criar a primeira aula. O campo **Publicação (ISO 8601)** controla a visibilidade.
- **Redações.** Preencha o título, o identificador na URL, o ano e o tema. Informe os textos de apoio e a instituição quando aplicável. Confira a transcrição após salvar.
- **Conteúdo estruturado.** O editor converte entre Markdown e os blocos do acervo nos campos de documento. Os campos de alternativas, resolução e metadados indicados como JSON esperam dados estruturados. Uma edição parcial preserva campos que você manteve intactos.

[Definição dos campos](../services/frontend/src/features/editor/records/fields.ts) · [Conversão dos documentos](../packages/authoring/src/markdown) · [Validação no backend](../services/backend/src/features/editor/records/document)

## Mídia e transferência do acervo

Em **Enviar imagem**, selecione o arquivo, escreva a descrição e confirme o envio. A API aceita até 8 MiB por requisição de mídia, contando o formulário. [Envio de mídia](../services/backend/src/features/media/writing/source.rs)

1. Em **Exportar acervo**, selecione **Preparar exportação**. Guarde os volumes da mesma revisão com seus nomes originais. Para transferir para um acervo vazio, inclua as coleções vinculadas e os volumes de mídia.
2. Em **Importar pacote**, selecione o pacote ou as partes da mesma revisão e clique em **Importar acervo**. O painel também aceita um ZIP de volumes ou um ZIP legado de acervo completo com manifesto `atlas-package` v1. O navegador converte esse pacote completo para TAR.GZ antes do envio. A API recebe um volume por vez e verifica seu manifesto. Uma importação sobre um acervo preenchido pode atualizar registros existentes.
3. Quando a operação parar entre volumes, confira o progresso e selecione **Continuar importação**. Se o acervo de origem mudar durante a exportação, prepare os volumes novamente.

Arquivos legados com `lessonEdits` descrevem alterações que dependem de uma versão anterior de cada aula. O importador recusa esse formato. Para transferir essas aulas, exporte os registros completos da instalação de origem.

[Importador do painel](../services/frontend/src/features/editor/archives/importing) · [Validação dos volumes](../services/backend/src/features/editor/archive/writing) · [Teste de ida e volta](../tests/http/editor/transfer.ts)

## Resolver conflitos

Se outra pessoa salvar o mesmo registro, seu rascunho continua no formulário. Selecione **Consultar versão atual**, confira os dados e use **Usar a versão atual como base**. Revise os campos antes de selecionar **Salvar registro**.

[Teste de edição concorrente](../tests/browser/admin/conflict.spec.ts)
