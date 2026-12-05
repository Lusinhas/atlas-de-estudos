# Guia da área editorial

Abra **Área editorial** (`/admin`). Na tela **Acesso da equipe**, preencha **Usuário** e **Senha** e selecione **Entrar na administração**. Para criar uma conta em ambiente local, siga o [guia de operações](operations.md).

## Cadastrar o primeiro material

Em um acervo vazio, cadastre primeiro a instituição e depois vincule a prova e a questão.

1. Em **Abrir instituições**, preencha **Nome da instituição**, **Sigla** e **Identificador de URL**. Use um identificador com letras minúsculas, números e hífens, como `banca-modelo`. Selecione **Cadastrar instituição**.
2. Em **Abrir provas**, selecione **Criar registro**. Escolha a **Instituição** na lista de sugestões e preencha **Ano** e **Título**. **Fase** e **Caderno** distinguem provas da mesma edição. Selecione **Criar registro** para gravar.
3. Em **Abrir questões**, selecione **Criar registro**. Escolha a **Prova vinculada**, informe o **Número da questão** e escreva o **Enunciado**. Use **Texto de apoio** quando houver material que o estudante deva ler junto da questão. Para uma questão objetiva, preencha de duas a cinco **Alternativas** e selecione a letra correspondente no **Gabarito**. Grave com **Criar registro** e faça a conferência antes de disponibilizá-la.

As sugestões de **Instituição**, **Prova vinculada** e **Etapa vinculada** selecionam o identificador de um registro existente. Se o vínculo esperado estiver indisponível, confirme se ele foi cadastrado ou importado nesse acervo. [Formulários e vínculos](../services/frontend/src/features/admin/editor)

## Conferir e criar pistas

Questões e propostas de redação novas começam com **Transcrição: Pendente de conferência**. Em **Editar registro**, compare o texto com a fonte e salve as correções. Em uma segunda gravação, escolha **Marcar como verificada** em **Conferência da transcrição** e selecione **Salvar registro**. Uma objetiva precisa de pelo menos duas alternativas e de um **Gabarito** cuja letra apareça entre elas. Alterações no enunciado, no apoio, nas alternativas, no gabarito ou no formato devolvem a questão à conferência. Para redações, confira o **Tema** e os **Textos motivadores**. [Fluxo de conferência](../tests/http/editor/review.ts)

Em **Abrir questões**, selecione **Editar pistas** ao lado do registro. Em **Pista 1**, ofereça uma orientação geral para começar. Use **Pista 2** para uma indicação mais direta. Cada campo aceita até 500 caracteres. Selecione **Salvar pistas**. Para removê-las, esvazie os dois campos e salve. [Tela de pistas](../services/frontend/src/features/admin/catalog/hints.tsx)

## Aulas e redações

- Em **Abrir aulas**, selecione **Criar registro** e escolha a **Etapa vinculada**. O formulário usa etapas de cursos já cadastrados. Em um acervo vazio, importe os registros de cursos e etapas antes de criar uma aula. Preencha **Identificador de URL**, **Título** e **Conteúdo**. Em **Publicação da aula**, escolha **Publicar aula** quando o conteúdo estiver pronto. Para uma aula já publicada, a mesma lista oferece **Retirar de publicação**. [Formulário de aula](../services/frontend/src/features/admin/editor/schema/fields.ts) · [Publicação e redação testadas](../tests/http/editor/library.ts)
- Em **Abrir redações**, selecione **Criar registro** e preencha **Identificador de URL**, **Ano**, **Título**, **Tema** e **Textos motivadores**. Use **Instituição** se a proposta pertencer a uma banca cadastrada. Depois de gravar, confira a transcrição pelo mesmo procedimento das questões. [Campos de redação](../services/frontend/src/features/admin/editor/schema/fields.ts)

Os campos de conteúdo em texto simples aceitam até 24.000 caracteres por documento. Quando o painel sinalizar blocos estruturados em um campo ou nas alternativas, os blocos serão preservados ao salvar os demais campos. Use um pacote do Atlas para trazer material estruturado. [Limites dos documentos](../services/backend/src/features/editor/records/fields/document.rs)

## Mídia e transferência do acervo

Em **Arquivos**, informe a **Chave no acervo**, como `media/mapa.webp`, escolha o **Arquivo** e selecione **Enviar arquivo**. O limite da requisição individual é de 8 MiB, incluindo o formulário. [Envio de mídia](../services/backend/src/features/media/writing/source.rs)

1. Em **Importação e exportação**, selecione **Preparar exportação** e clique no nome de cada volume desejado. Guarde os nomes originais e mantenha juntas as partes de uma mesma revisão. Para transferir a um acervo vazio, leve também os volumes das coleções vinculadas. Os volumes `assets` incluem as mídias. Se o material dispensar mídia, ou se os objetos referenciados já estiverem cadastrados e disponíveis nas mesmas chaves no destino, você pode transferir os registros sem baixar esses volumes. [Seções do pacote](../services/backend/src/features/editor/archive/format/sections.rs) · [Exportação e restauração testadas](../tests/http/editor/transfer.ts)
2. No destino, abra **Importação e exportação** e selecione os arquivos em **Pacote único ou partes numeradas (.tar.gz)**. Use um pacote TAR.GZ do Atlas com manifesto ou as partes numeradas da mesma revisão. Selecione **Importar partes selecionadas**. O painel coloca os volumes em ordem e envia um por vez. A API aceita até 24 MiB por envio, incluindo o formulário, até 32 MiB descomprimidos por volume e até 12 mídias em um volume de arquivos. [Importador](../services/backend/src/features/editor/archive/writing/mod.rs) · [Mídias em volumes](../services/backend/src/features/editor/archive/writing/media/attachments.rs)
3. Se o envio parar, confira a contagem de partes importadas. Depois de resolver a falha, selecione **Retomar importação** para continuar da parte pendente na mesma tela. Ao transferir sobre um acervo preenchido, confira a revisão e os vínculos antes de começar. A importação pode atualizar registros existentes. [Progresso da importação](../services/frontend/src/features/admin/archive/receive/panel.tsx) · [Gravação dos volumes](../services/backend/src/features/editor/archive/writing/database/statements.rs)

## Resolver conflitos

- **Ao salvar um registro**, a mensagem **Outra edição foi salva primeiro. Seu rascunho continua no formulário.** preserva o trabalho na tela. Selecione **Consultar versão atual**, compare com o rascunho e use **Usar a versão atual como base**. Ajuste os campos em conflito antes de selecionar **Salvar registro**. Se o conflito repetir, confira também os vínculos, a duplicidade de identificadores e, ao verificar uma objetiva, as alternativas e o gabarito. [Tratamento de conflito](../tests/browser/personal/admin/conflict.spec.ts)
- **Ao baixar ou importar**, um conflito no plano de exportação exige **Preparar exportação** novamente. Baixe as partes da nova revisão em conjunto. Se a API indicar arquivo ausente ou divergente no R2, confira o objeto cadastrado na instalação de origem. Se a importação conflitar com o acervo, confira se as coleções vinculadas já foram importadas e se uma mídia existente tem a mesma chave e o mesmo conteúdo. [Validação da exportação](../services/backend/src/features/editor/archive/reading/volumes) · [Mídia existente no destino](../services/backend/src/features/editor/archive/writing/media/existing.rs)
