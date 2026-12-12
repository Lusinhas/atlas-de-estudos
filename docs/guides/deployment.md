# Publicar o Atlas na Cloudflare

Este guia leva o Atlas do seu computador para a internet, na Cloudflare. Use-o para colocar uma instalação no ar pela primeira vez ou para publicar uma versão nova de uma instalação que já existe. Você vai precisar de uma conta na Cloudflare e de um terminal. Não é preciso saber programar, mas siga os passos na ordem.

## Palavras que aparecem neste guia

| Termo | O que significa |
| --- | --- |
| **Worker** | Um programa que roda na Cloudflare. O Atlas usa dois: o **frontend**, que mostra o site e é dono do endereço público, e o **backend**, que atende a API. |
| **D1** | O banco de dados da Cloudflare. Guarda o acervo, as contas e os cadernos. |
| **R2** | O armazenamento de arquivos da Cloudflare. Guarda as imagens e os anexos num **bucket**, que funciona como uma pasta. |
| **Binding** | A ligação entre um Worker e um recurso. O frontend chega ao backend pelo binding `API`. O backend chega ao D1 pelo binding `DB` e ao R2 pelo binding `MEDIA`. |
| **Wrangler** | A ferramenta de terminal que conversa com a Cloudflare. O Atlas instala a versão certa para você. |
| **Migração** | Um arquivo que atualiza a estrutura do banco para a versão nova do Atlas. Algumas migrações apagam dados antigos, por isso o passo 4 vem antes. |
| **Token** | Uma senha de longa duração que permite a um programa agir na sua conta Cloudflare. Trate-o como uma senha. |
| **Segredo** | Um valor guardado no Worker que ninguém consegue ler de volta, nem pelo painel. O Atlas guarda suas chaves de criptografia assim. |
| **Bookmark** | Um marcador do D1 que permite voltar o banco ao estado de um momento exato. |

Os Workers podem ser atualizados sem trocar o banco D1 nem o bucket R2. Se você já tem um Atlas no ar, continue usando a mesma conta, o mesmo endereço, o mesmo banco e o mesmo bucket. Se vai abrir uma instalação independente, crie recursos novos. Uma instalação nova começa com o acervo vazio.

## Qual caminho seguir

| Situação | Passos |
| --- | --- |
| Primeira instalação | 1, 2, 3, 5, 6, 7, 8 e 9. O passo 4 pode ser pulado, porque ainda não há dados. |
| Atualizar uma instalação com dados | 1, 2, 3, 4, 5, 6, 7 e 9. Faça o passo 4 **antes** de publicar. |

Rode todos os comandos na pasta raiz do projeto, a que contém o arquivo `Makefile`, salvo quando o passo disser outra coisa.

## 1. Preparar o computador

1. Abra um terminal com Bash.
   - **No Windows**, abra o PowerShell como administrador e execute `wsl --install`. Reinicie se o sistema pedir e abra o aplicativo **Ubuntu**. Rode todos os próximos comandos no terminal do Ubuntu.
   - **No macOS e no Linux**, use o terminal de sempre.
2. Instale as ferramentas de compilação.
   - **No Ubuntu, inclusive dentro do WSL**, rode os dois comandos abaixo. Eles instalam o GNU Make, um compilador C e outros utilitários:

     ```sh
     sudo apt update
     sudo apt install build-essential git curl unzip pkg-config libssl-dev
     ```

   - **No macOS**, rode `xcode-select --install`. Se as ferramentas já estiverem instaladas, siga em frente.
3. Instale o **Bun 1.4.5** e o **rustup** pelos instaladores oficiais. O projeto escolhe sozinho a versão do Rust e o alvo WebAssembly. Feche e abra o terminal depois de instalar.
4. Confira as ferramentas e baixe o projeto:

   ```sh
   bun --version
   rustup --version
   make --version
   git clone https://github.com/Lusinhas/atlas-de-estudos.git
   cd atlas-de-estudos
   git status -sb
   ```

   O primeiro comando precisa mostrar `1.4.5`. O último mostra qual versão do projeto você vai publicar. Se já tem uma cópia, entre na pasta dela e rode só `git status -sb`. Num repositório privado, sua conta do GitHub precisa ter acesso.

5. Para testar uma pull request que ainda não foi mesclada, rode `gh pr checkout NUMERO` na pasta do projeto, ou use **Code → Local → Checkout with GitHub CLI** na página da PR.
6. Instale as dependências e o compilador do backend:

   ```sh
   make install
   ```

A primeira compilação também precisa de internet para baixar as fontes. Se quiser experimentar o Atlas antes de configurar a Cloudflare, use a [instalação local](local.md).

| O que preparar | Onde consultar |
| --- | --- |
| Ubuntu no Windows | [Instalar o WSL](https://learn.microsoft.com/pt-br/windows/wsl/install) |
| Bun e escolha de versão | [Instalação do Bun](https://bun.com/docs/installation) |
| Rust e Cargo | [Instalação pelo rustup](https://rustup.rs/) |

## 2. Conectar o Wrangler e identificar os recursos

1. Crie um atalho para o Wrangler que o Atlas instalou e entre na sua conta:

   ```sh
   wrangler() { bun scripts/node_modules/wrangler/bin/wrangler.js "$@"; }
   wrangler login
   wrangler whoami
   ```

   A primeira linha cria o atalho `wrangler` neste terminal. `wrangler login` abre o navegador: entre na Cloudflare e autorize o acesso. `wrangler whoami` mostra as contas disponíveis e o **Account ID** de cada uma.

   - Se abrir outro terminal, crie o atalho de novo, na mesma pasta.
   - Se o navegador estiver em outra máquina, use `wrangler login --device` e siga o endereço que aparece no terminal.
   - Se você já usa um token na variável `CLOUDFLARE_API_TOKEN`, rode só `wrangler whoami`.

2. Descubra ou crie os recursos.

   **Se já existe uma instalação:**

   1. No painel da Cloudflare, abra **Workers & Pages** na conta certa.
   2. Abra o Worker que atende o site e vá em **Settings → Domains & Routes** para ver o endereço.
   3. Em **Bindings**, veja qual Worker recebe as chamadas da API. Abra esse Worker e anote o banco D1 e o bucket R2 ligados a ele.
   4. Nas telas **D1** e **R2** da mesma conta, confirme o **Database ID** (um código longo com hífens, chamado UUID), o **nome do banco** e o **nome do bucket**. O nome do banco será usado na recuperação.
   5. Numa versão antiga com um só Worker, procure o banco e o bucket nesse Worker. Mantenha o nome dele para o frontend e escolha um nome novo para o backend.

   **Se esta é a primeira instalação:**

   1. No painel da Cloudflare, abra **D1**, crie um banco e copie o **Database ID**.
   2. Abra **R2 Object Storage**, ative o serviço se a Cloudflare pedir e crie um bucket. Deixe os arquivos privados.
   3. Escolha dois nomes de Workers que ainda não existam na conta, por exemplo `meu-atlas` e `meu-atlas-api`. A publicação cria os Workers com esses nomes.
   4. Para usar o endereço gratuito da Cloudflare, configure o subdomínio **workers.dev** da conta. O endereço do site será `https://meu-atlas.SEUSUBDOMINIO.workers.dev`.

3. Se quiser um domínio próprio, coloque o DNS do domínio na Cloudflare e cadastre o endereço no Worker do frontend, em **Settings → Domains & Routes → Add → Custom Domain**. Numa instalação nova, essa opção aparece depois que o Worker existe.

Ao atualizar, mantenha sempre o mesmo endereço, com o mesmo protocolo. O navegador guarda as anotações e a leitura sem internet ligadas ao endereço em que foram criadas.

| Recurso | Onde conferir |
| --- | --- |
| Conta e identificadores | [Localizar o Account ID na Cloudflare](https://developers.cloudflare.com/fundamentals/account/find-account-and-zone-ids/) |
| Armazenamento de arquivos | [Começar com o R2](https://developers.cloudflare.com/r2/get-started/) |
| Subdomínio da conta | [Endereço workers.dev](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/) |
| Domínio próprio | [Domínio próprio](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/) |

## 3. Preencher a configuração local

1. Crie o arquivo de configuração a partir do modelo:

   ```sh
   cp -n .env.example .env
   ```

   A opção `-n` não sobrescreve um `.env` que já exista. O Git ignora esse arquivo, e o Bun o lê sempre que você roda um comando `make`.

2. Abra o `.env` num editor de texto e preencha:

   | Campo | O que escrever |
   | --- | --- |
   | `CLOUDFLARE_ACCOUNT_ID` | O Account ID da conta que tem os Workers, o D1 e o R2. |
   | `ATLAS_FRONTEND_WORKER` | O nome do Worker do site, como `meu-atlas`. |
   | `ATLAS_BACKEND_WORKER` | Outro nome, para o Worker da API, como `meu-atlas-api`. |
   | `ATLAS_D1_ID` | O Database ID do D1, completo, com os hífens. |
   | `ATLAS_R2_BUCKET` | O nome exato do bucket R2. |
   | `WEB_DOMAIN` | O endereço HTTPS que os estudantes abrem, como `https://estudos.example.org`, sem nada depois do domínio. |
   | `STUDENT_EMAIL_FROM` | Opcional. O remetente autorizado no Cloudflare Email Sending para os links de recuperação de senha e de confirmação de cadastro. |
   | `ATLAS_STUDENT_REGISTRATION_OPEN` | Opcional. `1` abre o cadastro público, `0` fecha. Vazio usa a escolha do painel. |
   | `ATLAS_STUDENT_ACCESS_REQUIRED` | Opcional. `0` deixa o acervo aberto a visitantes, `1` exige login. Vazio usa a escolha do painel. |
   | `ATLAS_STUDENT_EMAIL_VERIFICATION_REQUIRED` | Opcional. `1` exige confirmação de e-mail, `0` dispensa. Vazio usa a escolha do painel. |
   | `ATLAS_MONITORING` | Opcional. `1` registra as falhas, como explica o [guia de monitoramento](monitoring.md). |
   | `CLOUDFLARE_API_TOKEN` | Deixe vazio se você entrou com `wrangler login`. Só preencha para automação. |

   Nunca escreva no `.env` as chaves secretas do passo 5.

3. Confira se o banco e o bucket existem na conta escolhida:

   ```sh
   wrangler d1 list
   wrangler r2 bucket list
   ```

   O primeiro comando lista os bancos D1, com nome e UUID. O segundo lista os buckets R2. Numa atualização, compare com os recursos ligados ao site atual. **Atenção:** o UUID de outro banco pode deixar o site funcionando, mas com o acervo errado. A lista de buckets exige permissão de leitura no R2. Se o seu token não tiver essa permissão, confira pelo painel.

## 4. Guardar um ponto de recuperação

Faça este passo **antes de publicar** sempre que a instalação já tiver dados. Ele garante que você consiga voltar atrás se algo der errado. Guarde as cópias num lugar privado, fora do Git. Se os recursos acabaram de ser criados e estão vazios, pule para o passo 5.

1. Anote a data e a hora, com o fuso. Em **Workers & Pages → [nome do Worker] → Deployments**, anote a versão ativa de cada Worker. Guarde os links de uma aula, de uma prova e de uma imagem que abrem hoje. Anote também um total conhecido, como a quantidade de aulas.
2. Guarde o bookmark do banco. Rode o comando abaixo, trocando `NOME-DO-BANCO` pelo nome que aparece em `wrangler d1 list`:

   ```sh
   wrangler d1 time-travel info NOME-DO-BANCO
   ```

   O comando mostra o bookmark do momento atual. Copie-o para um lugar seguro e confira até quantos dias o seu plano permite voltar. Num banco antigo sem Time Travel, confira o backup disponível no painel antes de continuar.

3. Copie os arquivos do R2 para outro armazenamento. Mantenha os nomes completos dos arquivos, com as pastas. Confira o total de arquivos e abra alguns, incluindo a imagem do item 1. Para muitos arquivos, o guia do R2 explica como usar o rclone para copiar tudo para um destino privado novo.
4. Exporte o acervo pela área editorial, em **Importar e exportar**, e guarde todos os volumes e o manifesto. Para conferir, importe os volumes numa [instalação local](local.md) separada, na ordem indicada, e abra as aulas, as provas e as imagens escolhidas. Essa exportação recupera o conteúdo editorial. As contas e os cadernos só voltam pelo bookmark do D1.
5. Se o frontend antigo servia arquivos extras, guarde os caminhos e as impressões digitais deles. O [guia de operação](operations.md#quero-manter-arquivos-extras-do-site-entre-publicações) explica como mantê-los.

**Por que o bookmark é obrigatório:** o comando `make migrate-remote` aplica as migrações pendentes. A migração `0126_vault_removal.sql`, por exemplo, apaga de vez as tabelas da antiga sincronização por frase. O bookmark é a única forma de recuperar o que uma migração apagou.

O Atlas usa tabelas de busca do tipo FTS5. A Cloudflare avisa que a exportação completa por `d1 export` tem limitações com esse tipo de tabela. Por isso, conte com o bookmark e com as cópias de conteúdo e de mídia.

| Procedimento | Referência |
| --- | --- |
| Por quanto tempo é possível voltar o banco | [Time Travel do D1](https://developers.cloudflare.com/d1/reference/time-travel/) |
| Limites da exportação SQL | [Importar e exportar D1](https://developers.cloudflare.com/d1/best-practices/import-export-data/) |
| Copiar muitos arquivos de uma vez | [Usar rclone com R2](https://developers.cloudflare.com/r2/examples/rclone/) |

## 5. Guardar as chaves secretas no backend

O backend precisa de duas chaves de criptografia. Cada uma é um texto de 64 caracteres hexadecimais (números de 0 a 9 e letras de a até f), que corresponde a 32 bytes aleatórios.

| Segredo | Para que serve | É obrigatório? |
| --- | --- | --- |
| `ATLAS_NOTEBOOK_KEY` | Criptografa o caderno de cada estudante no D1. | Sim. `make deploy` para antes de publicar se ele faltar no Worker do backend. |
| `ATLAS_STUDENT_MFA_KEY` | Protege os aplicativos autenticadores da segunda etapa. | Só para oferecer a segunda etapa por aplicativo. |

Numa atualização, confira em **Workers & Pages → [Worker do backend] → Settings → Variables and Secrets** se os dois já existem. Se existirem, não troque os valores e siga para o passo 6.

Para criar cada chave:

1. Gere um valor aleatório:

   ```sh
   openssl rand -hex 32
   ```

   O comando mostra 64 caracteres. Copie-os para um gerenciador de senhas, junto com as instruções de recuperação da instalação, **antes** de seguir.

2. Grave o valor no Worker do backend, trocando `meu-atlas-api` pelo nome escolhido em `ATLAS_BACKEND_WORKER`:

   ```sh
   wrangler secret put ATLAS_NOTEBOOK_KEY --name meu-atlas-api
   ```

   Cole o valor quando o Wrangler pedir. Numa instalação nova, o Wrangler avisa que o Worker ainda não existe e pergunta se deve criá-lo: responda que sim. Repita os dois itens para `ATLAS_STUDENT_MFA_KEY`, com outro valor.

Se o Worker já existe, você também pode usar o painel, em **Settings → Variables and Secrets**, com o tipo **Secret**. A publicação preserva os segredos gravados.

**Não perca as chaves.** Ao restaurar um banco D1, use as mesmas chaves que estavam em uso. Sem a `ATLAS_NOTEBOOK_KEY` original, os cadernos não podem ser lidos e a API responde `503 NOTEBOOK_UNAVAILABLE`. Sem a `ATLAS_STUDENT_MFA_KEY` original, os autenticadores cadastrados deixam de funcionar. Nunca escreva essas chaves no `.env`, em arquivos do projeto ou em mensagens.

## 6. Ensaiar a publicação

```sh
make plan
```

O comando compila o Atlas e simula a publicação dos dois Workers, sem mudar nada na Cloudflare. Confira na saída os bindings `DB`, `MEDIA` e `API`.

Um ensaio bem-sucedido mostra que os pacotes podem ser montados. Ele não confere se o banco e o bucket são os certos nem se o token tem as permissões: isso foi conferido nos passos anteriores.

## 7. Publicar

O backend sai com o Smart Placement ligado, para rodar perto do banco. Para que as leituras também usem cópias do banco perto dos estudantes, ligue **Read replication** nas configurações do banco D1, no painel da Cloudflare, caso ainda não esteja ligada; o guia de [operações](operations.md#como-o-backend-fica-perto-do-banco) explica o que muda.

Escolha **uma** forma de publicar. Pelo GitHub, as verificações e a publicação ficam registradas junto de cada mudança. Pelo terminal, você publica direto do seu computador.

### 7A. Publicar pelo GitHub

1. Crie um token na Cloudflare. Abra a página de tokens da conta, escolha **Create Token** e comece pelo modelo **Edit Cloudflare Workers**. Limite o token à conta do Atlas. Confira as permissões **Workers Scripts → Edit**, para publicar os Workers, e **D1 → Edit**, para aplicar as migrações. Guarde o token num gerenciador de senhas.
2. No repositório do GitHub, abra **Settings → Environments → New environment** e crie um ambiente com o nome exato `production`. Se ele já existir, abra-o.
3. Em **Environment secrets**, adicione um segredo chamado `CLOUDFLARE_API_TOKEN`, com o token do item 1.
4. Em **Environment variables**, adicione seis variáveis, com os mesmos valores do passo 3: `CLOUDFLARE_ACCOUNT_ID`, `ATLAS_FRONTEND_WORKER`, `ATLAS_BACKEND_WORKER`, `ATLAS_D1_ID`, `ATLAS_R2_BUCKET` e `WEB_DOMAIN`. Adicione também as opcionais que você usa, como `STUDENT_EMAIL_FROM` para os e-mails de recuperação de senha, as três regras de acesso e `ATLAS_MONITORING`. O GitHub precisa desses valores mesmo que você já os tenha cadastrado em outro serviço, como o Codex Cloud.
5. Abra uma pull request para a branch `master` e acompanhe a aba **Checks**. Nessa etapa, o Wrangler só simula a publicação. O site continua no ar com a versão atual.
6. Mescle a PR. O envio para a `master`, inclusive um push direto, inicia o fluxo **Publicar Atlas**. Em **Actions**, abra a execução, espere **Verificação do Atlas** passar e acompanhe **Publicação na Cloudflare**. Se o ambiente pedir aprovação, use **Review deployments** para liberar.
7. O fluxo confere se a mudança ainda é a mais recente da `master`, aplica as migrações pendentes no D1 e publica primeiro o backend e depois o frontend. Um erro interrompe as etapas seguintes. Se uma mudança nova chegou antes, a publicação fica a cargo da execução mais recente.

| Configuração | Referência |
| --- | --- |
| Criar e restringir o token | [Wrangler no GitHub Actions](https://developers.cloudflare.com/workers/ci-cd/external-cicd/github-actions/) |
| Segredos, variáveis e aprovações | [Ambientes de implantação do GitHub](https://docs.github.com/pt/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments) |
| Configurar o remetente de e-mail | [Exigir a confirmação de e-mail](accounts.md#quero-exigir-a-confirmação-de-e-mail) |
| Sequência exata usada pelo Atlas | [Fluxo de publicação](../../.github/workflows/deploy.yml) |

### 7B. Publicar pelo terminal

Use a mesma versão do projeto que você ensaiou no passo 6, com o `.env` conferido.

1. Aplique as migrações ao banco publicado:

   ```sh
   make migrate-remote
   ```

   **Este comando altera o banco que os estudantes usam.** Antes de rodá-lo, confira se guardou o bookmark do passo 4. Durante a execução, leia o nome do banco que aparece e o resultado de cada migração.

2. Quando o comando terminar sem erro, publique os dois Workers:

   ```sh
   make deploy
   ```

   O comando publica o backend e depois o frontend. O Wrangler mostra o resultado de cada um: guarde os IDs das versões e a hora.

Se o backend for publicado e o frontend falhar, o site pode ficar com versões que não combinam. Confira **Deployments** nos dois Workers antes de tentar de novo ou voltar atrás.

## 8. Criar o primeiro administrador

Numa instalação restrita, o login do **Início** serve para estudar, editar e administrar. Faça este passo depois de aplicar as migrações. Troque `NOME-DO-BANCO` pelo nome confirmado no passo 2 em todos os comandos.

1. Confira se já existe um administrador:

   ```sh
   wrangler d1 execute NOME-DO-BANCO --remote \
     --command "SELECT id,email,disabled FROM student_users WHERE role='admin'"
   ```

   Se aparecer uma conta, peça acesso à pessoa responsável por ela e pare aqui. Se a lista vier vazia, ou se a instalação só tiver editores antigos, continue.

2. Escolha um e-mail seu que ainda não tenha conta no Atlas. O Atlas considera esse e-mail já confirmado.
3. Prepare as contas num terminal privado, trocando o e-mail do exemplo pelo seu:

   ```sh
   umask 077
   atlas_bootstrap=$(mktemp -d)
   ATLAS_ADMIN_EMAIL='seu-endereco@example.org' \
     ATLAS_ADMIN_SQL="$atlas_bootstrap/primeiro-acesso.sql" make admin-plan
   ```

   `umask 077` faz os próximos arquivos serem legíveis só por você. A segunda linha cria uma pasta temporária. A terceira gera o arquivo `primeiro-acesso.sql` com as contas e mostra no terminal duas senhas: a do administrador e a do editor do modo aberto. Guarde as duas, com os identificadores (ID) mostrados, num gerenciador de senhas. O arquivo contém as senhas protegidas por Argon2id: trate-o como sigiloso.

4. Grave as contas no banco e confira o resultado:

   ```sh
   wrangler d1 execute NOME-DO-BANCO --remote --file "$atlas_bootstrap/primeiro-acesso.sql"
   wrangler d1 execute NOME-DO-BANCO --remote \
     --command "SELECT id,email FROM student_users WHERE role='admin' AND disabled=0"
   ```

   Antes do primeiro comando, confira se o banco é o certo. O segundo comando deve mostrar o mesmo ID que o plano indicou. Se algo interromper a gravação, você pode rodar o mesmo arquivo de novo.

5. Entre no **Início** com o e-mail e a senha do administrador. Abra a **Área editorial** pelo menu da conta e confira a página **Contas**.
6. Apague `primeiro-acesso.sql` e a pasta temporária.

Sobre o editor do modo aberto:

- É uma credencial separada, usada na área editorial quando o acervo está aberto a visitantes. A equipe entra com ela por **Mais → Acesso da equipe**.
- Ele só é criado se a instalação ainda não tiver um editor ativo e se o nome estiver livre. O nome padrão é `editor`. Para escolher outro, informe `ATLAS_ADMIN_USER` no comando do item 3.
- Se o e-mail escolhido já pertencer a um estudante, mesmo com maiúsculas e minúsculas diferentes, nenhuma das duas contas é criada.
- Se o nome editorial pertencer a uma conta desativada e não houver editor ativo, escolha outro nome e gere um novo plano.

Depois disso, o administrador muda os cargos pela área editorial, como explica o guia de [contas e acesso](accounts.md).

## 9. Conferir o site que os estudantes recebem

1. Abra o endereço de `WEB_DOMAIN` numa janela privada.
2. No terminal, consulte a saúde da API, trocando o domínio do exemplo pelo seu:

   ```sh
   curl -i https://estudos.example.org/api/health
   ```

   Deve aparecer **HTTP 200**, com `status` igual a `ok`, `services.database` igual a `up` e `services.storage` igual a `configured`. Isso mostra que o backend lê o D1 e encontra o R2. Abra uma imagem conhecida para confirmar também a leitura de um arquivo.

3. Confira o que mudou:
   - **Numa atualização**, abra os links de aula, prova e imagem guardados no passo 4. Confira o total de aulas e busque um título conhecido. No seu navegador de sempre, confira seu caderno.
   - **Numa instalação nova**, entre com o administrador do passo 8. O acervo pode estar vazio.
   - **Em qualquer caso**, abra uma aula no celular e no computador, abra o menu e vá até uma página com imagem. Isso confirma que o JavaScript, o CSS, as fontes e as imagens chegam ao navegador.

## Quero registrar falhas ou receber avisos

A instalação funciona sem nenhum monitoramento. Para registrar as falhas no Workers Logs da Cloudflare, use a variável `ATLAS_MONITORING=1` na forma de publicação escolhida e publique de novo. Para receber avisos num webhook, configure o destino e os monitores no Cloudflare Alerts.

| Depois da publicação | Guia |
| --- | --- |
| Gerenciar estudantes e escolher quem edita o acervo | [Contas e acesso](accounts.md) |
| Ligar os registros, escolher os limites dos avisos e desligar o monitoramento | [Monitoramento e avisos](monitoring.md) |
| Guardar as chaves, manter arquivos extras e ensaiar a recuperação | [Operação e recuperação](operations.md) |

## Se algo der errado

| O que aparece | O que fazer |
| --- | --- |
| `bun`, `rustup` ou `worker-build` não encontrado | Feche e abra o terminal, confira as versões e rode `make install` na raiz. No Windows, use o terminal do Ubuntu. |
| `Confira a variável…` ou aviso sobre a origem HTTPS | Confira os campos do `.env`, para o terminal, ou do ambiente `production`, para o GitHub. Os dois Workers precisam de nomes diferentes, `ATLAS_D1_ID` precisa ser o UUID e `WEB_DOMAIN` precisa ser um endereço HTTPS sem nada depois do domínio. |
| A publicação para por falta de `ATLAS_NOTEBOOK_KEY` | Grave o segredo no Worker do backend, como no passo 5, e publique de novo. |
| Erro de autenticação ou de permissão no Wrangler | Compare a conta de `wrangler whoami` com a do D1. No GitHub, confira a validade, o escopo e as permissões do token gravado em `production`. |
| Uma migração falhou | Anote o arquivo e a mensagem do Wrangler. Confira qual banco foi usado e investigue a causa numa cópia. Guarde a lista de migrações aplicadas para continuar depois da correção. |
| `/api/health` responde 503, ou o site não chega à API | No Worker do frontend, confira o binding `API`. No backend, confira `DB` e `MEDIA` e leia os registros da requisição. |
| A API está saudável, mas o conteúdo sumiu | Compare o UUID do banco, o nome do bucket e o domínio com o que você anotou. Confira no próprio D1 o total de um recurso conhecido antes de pensar em importar qualquer coisa. |
| O conteúdo aparece, mas uma imagem responde 404 | Confira o caminho. As imagens do acervo dependem do arquivo no R2. As artes e as fontes do site dependem dos arquivos publicados em `dist/`. |

### Quero voltar à versão anterior do site

1. Abra **Workers & Pages → [Worker] → Deployments**.
2. Encontre a versão que estava ativa antes da atualização e use a opção de rollback.
3. Se o frontend e o backend mudaram juntos, volte os dois para versões que combinam. Confira também as tarefas agendadas do backend.
4. Repita a conferência do passo 9.

Voltar a versão de um Worker não mexe no banco nem nos arquivos.

### Quero recuperar os dados

1. Decida quais gravações aconteceram depois do bookmark. Restaurar o D1 muda o banco em uso e pode descartar o trabalho feito depois do ponto escolhido.
2. Se precisar recuperar o banco e os arquivos, use o bookmark junto com a cópia dos arquivos do R2 do mesmo momento.
3. Restaure com as mesmas chaves secretas do passo 5.
4. Anote o que decidiu e confira as aulas, as provas e as imagens depois de restaurar.

| Referência | Quando consultar |
| --- | --- |
| [Como voltar um Worker na Cloudflare](https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/) | Escolher uma versão anterior no painel. |
| [Índice dos guias](README.md) | Encontrar os demais procedimentos do Atlas. |
