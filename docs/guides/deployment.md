# Publicar o Atlas na Cloudflare

O endereço que os estudantes abrem pertence ao **frontend**. Outro programa, o **backend**, atende à API. A Cloudflare chama esses programas de *Workers*. Eles podem ser atualizados sem trocar o banco de dados D1, que guarda o acervo, ou o bucket R2, que guarda os arquivos de mídia.

Se você já tem um Atlas no ar, mantenha a conta, o endereço público, o banco e o bucket atuais. Se vai abrir uma instalação independente, crie recursos próprios. Uma instalação nova começa com o acervo vazio.

## 1. Preparar o computador

Use um terminal com Bash. No Windows, abra o PowerShell como administrador, execute `wsl --install`, reinicie se o sistema solicitar e abra o aplicativo **Ubuntu**. Execute os próximos comandos no terminal do Ubuntu. No macOS e no Linux, use o terminal normal.

- **Ubuntu ou WSL com Ubuntu.** `sudo apt update` e `sudo apt install build-essential git curl unzip pkg-config libssl-dev` instalam o GNU Make, um compilador C e os utilitários necessários.
- **macOS.** Execute `xcode-select --install` para obter as ferramentas de compilação. Se já estiverem instaladas, siga para o próximo passo.
- **Bun e Rust.** Instale o **Bun 1.4.5** e o **rustup** pelos instaladores oficiais. O projeto seleciona a versão do Rust e o alvo WebAssembly na instalação. Reabra o terminal depois de instalar.

| O que preparar | Onde consultar |
| --- | --- |
| Ubuntu no Windows | [Instalar o WSL](https://learn.microsoft.com/pt-br/windows/wsl/install) |
| Bun e escolha de versão | [Instalação do Bun](https://bun.com/docs/installation) |
| Rust e Cargo | [Instalação pelo rustup](https://rustup.rs/) |
| Testar o Atlas no próprio computador | [Instalação local do Atlas](local.md) |

Confira as ferramentas e baixe o projeto. Se já tem uma cópia, abra a pasta que contém o `Makefile` e confira com `git status -sb` qual revisão está preparando.

```sh
bun --version
rustup --version
make --version
git clone https://github.com/Lusinhas/atlas-de-estudos.git
cd atlas-de-estudos
git status -sb
```

Se estiver avaliando uma pull request que ainda não foi mesclada, use a opção **Code → Local → Checkout with GitHub CLI** da PR ou, na pasta do clone, `gh pr checkout NUMERO` antes de `make install`. Na versão descrita neste guia, a raiz contém `Makefile`, `.env.example` e `services/`. Em repositório privado, o GitHub exige que sua conta tenha acesso.

Confira que `bun --version` mostrou `1.4.5`. Para instalar as dependências e o compilador do backend, execute na raiz do projeto o comando abaixo.

```sh
make install
```

A primeira compilação também precisa de internet para baixar fontes e ilustrações. Para experimentar o Atlas antes de configurar a Cloudflare, use um acervo local.

## 2. Identificar a conta e os destinos

O **Wrangler** é a ferramenta que conversa com a Cloudflare. Na raiz do projeto, defina este atalho de terminal para usar a versão que o Atlas instalou. Se abrir outro terminal, defina o atalho novamente na mesma pasta.

```sh
wrangler() { bun scripts/node_modules/wrangler/bin/wrangler.js "$@"; }
wrangler login
wrangler whoami
```

O primeiro comando do Wrangler abre o navegador. Entre na Cloudflare e autorize o acesso. O segundo mostra as contas disponíveis e seus identificadores. Se o navegador estiver em outra máquina, use `wrangler login --device` e siga o endereço indicado no terminal. Com uma credencial de API já configurada em `CLOUDFLARE_API_TOKEN`, use apenas `wrangler whoami` para conferir a conta.

**Se já existe uma instalação**, abra **Workers & Pages** na conta correta da Cloudflare. Escolha o Worker que atende o site e abra **Settings → Domains & Routes** para encontrar o endereço. Em **Bindings**, confira qual serviço recebe as chamadas de API. Abra esse serviço e confira os destinos de D1 e R2. Em uma versão antiga com um único Worker, procure os dois destinos no Worker que já serve o site. Preserve seu nome para o frontend e escolha outro nome para o novo backend. Use as telas **D1** e **R2** da mesma conta para confirmar o UUID do banco e o nome do bucket. Anote também o *nome* do banco, que será usado na recuperação.

**Se esta é a primeira instalação**, abra **D1** no painel da Cloudflare, crie um banco e copie o **Database ID**. Em **R2 Object Storage**, habilite o serviço na conta se for solicitado e crie um bucket. Mantenha os objetos privados. Escolha dois nomes de Workers livres na conta, por exemplo `meu-atlas` e `meu-atlas-api`. A publicação cria os Workers com esses nomes. Para usar o endereço padrão da Cloudflare, configure o subdomínio de **workers.dev** da conta e forme a origem pública como `https://meu-atlas.SEUSUBDOMINIO.workers.dev`.

Se usar domínio próprio, coloque a zona DNS na conta da Cloudflare e cadastre o endereço em **Settings → Domains & Routes → Add → Custom Domain** do frontend. Em uma instalação nova, essa opção fica disponível depois de criar o Worker. Em uma existente, confira a associação atual. Mantenha o mesmo protocolo e endereço público ao atualizar o site. O navegador associa as anotações e as leituras offline à origem em que foram criadas.

| Recurso | Onde conferir |
| --- | --- |
| Conta e identificadores | [Localizar o Account ID na Cloudflare](https://developers.cloudflare.com/fundamentals/account/find-account-and-zone-ids/) |
| Armazenamento de objetos | [Começar com o R2](https://developers.cloudflare.com/r2/get-started/) |
| Usar o subdomínio da conta | [Endereço workers.dev](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/) |
| Usar um domínio seu | [Domínio próprio](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/) |

## 3. Preencher a configuração local

Na raiz do projeto, execute `cp -n .env.example .env`. Abra o arquivo `.env` em um editor de texto. A opção `-n` preserva um arquivo que já exista. O Bun lê esse arquivo quando você roda o Makefile e o Git o ignora.

| Campo do arquivo `.env` | Preenchimento |
| --- | --- |
| `CLOUDFLARE_ACCOUNT_ID` | Account ID da conta que possui os Workers, o D1 e o R2. |
| `ATLAS_FRONTEND_WORKER` | Nome do Worker público, como `meu-atlas`. |
| `ATLAS_BACKEND_WORKER` | Nome distinto para o Worker interno, como `meu-atlas-api`. |
| `ATLAS_D1_ID` | Database ID do D1. Copie o UUID completo com os hifens. |
| `ATLAS_R2_BUCKET` | Nome exato do bucket R2 que contém ou receberá as mídias. |
| `WEB_DOMAIN` | Origem HTTPS usada pelos estudantes, por exemplo `https://estudos.example.org`, sem caminho ou parâmetros. |
| `STUDENT_EMAIL_FROM` | Endereço autorizado no Cloudflare Email Sending para enviar links de recuperação de senha e de confirmação de cadastro. Preencha se quiser oferecer esses envios. |
| `ATLAS_STUDENT_REGISTRATION_OPEN` | Variável opcional do ambiente `production`. Use `1` para abrir o cadastro público ou `0` para fechá-lo. Se a variável estiver ausente, o GitHub Actions publica um valor vazio e prevalece a preferência salva no painel. |
| `ATLAS_STUDENT_ACCESS_REQUIRED` | Variável opcional do ambiente `production`. Use `0` para liberar a leitura anônima do acervo ou `1` para exigir login. Se a variável estiver ausente, o GitHub Actions publica um valor vazio e prevalece a preferência salva no painel. |
| `ATLAS_STUDENT_EMAIL_VERIFICATION_REQUIRED` | Variável opcional do ambiente `production`. Use `1` para exigir confirmação de e-mail ou `0` para dispensá-la. Se a variável estiver ausente, o GitHub Actions publica um valor vazio e prevalece a preferência salva no painel. |
| `CLOUDFLARE_API_TOKEN` | Deixe vazio se fez login no navegador. Para publicação por automação, é o token secreto da Cloudflare. |

Rode as duas consultas abaixo. O nome e o UUID do banco e o nome do bucket devem aparecer na conta escolhida. Em uma atualização, compare esses valores com os recursos ligados ao site atual. Um UUID válido de outro banco pode levar a um site saudável com o acervo errado. A listagem de buckets exige acesso de leitura ao R2. Se o token de publicação tiver escopo mais restrito, faça essa conferência pelo painel com sua conta.

```sh
wrangler d1 list
wrangler r2 bucket list
```

## 4. Guardar um ponto de recuperação

Para atualizar um site com dados, faça este registro **antes da migração**. Guarde as cópias em local privado fora do Git. Para uma instalação com recursos recém-criados e vazios, siga para o ensaio.

1. Anote o horário com fuso e a versão ativa de cada Worker em **Workers & Pages → [nome do Worker] → Deployments**. Guarde os links de uma aula, de uma prova e de uma mídia que abrem hoje. Anote um total conhecido, como a quantidade de aulas.
2. Na raiz do projeto, execute `wrangler d1 time-travel info NOME-DO-BANCO`, substituindo o nome pelo que aparece em `wrangler d1 list`. Guarde o *bookmark*, o marcador que permite voltar ao estado daquele momento. Confirme a janela de recuperação do seu plano. Em bancos legados sem Time Travel, confira o backup disponível no painel antes de continuar.
3. Faça uma cópia dos objetos do R2 em armazenamento independente. Preserve as chaves completas, inclusive os prefixos, e confira o total de objetos e uma amostra dos arquivos. Para muitos objetos, o guia do R2 explica como configurar o rclone. Use uma cópia para um destino privado novo. Abra na cópia a mídia registrada no passo 1.
4. No painel editorial do Atlas, exporte o acervo e guarde todos os volumes e o manifesto. Em uma instalação local separada, importe os volumes na ordem do plano e abra as aulas, provas e imagens escolhidas. Esses arquivos servem para recuperar conteúdo editorial. Contas e registros de sincronização também dependem da recuperação do D1.
5. Se o frontend antigo servia arquivos estáticos adicionais, preserve os caminhos e os hashes desses arquivos. O Worker publica os arquivos presentes em `services/frontend/dist/`. Para conservar extras na publicação automática, disponibilize-os no job de compilação **antes** de arquivar os Workers. Um arquivo guardado só no seu computador fica fora do pacote do GitHub.

O Atlas usa tabelas virtuais de busca FTS5. A Cloudflare documenta que a exportação SQL integral por `d1 export` tem limitações para bancos com tabelas virtuais. Use o marcador do D1 e confira as cópias de conteúdo e mídia antes de prosseguir.

| Procedimento | Referência |
| --- | --- |
| Janela de retenção e restauração do banco | [Time Travel do D1](https://developers.cloudflare.com/d1/reference/time-travel/) |
| Limites da exportação SQL | [Importar e exportar D1](https://developers.cloudflare.com/d1/best-practices/import-export-data/) |
| Copiar objetos em lote | [Usar rclone com R2](https://developers.cloudflare.com/r2/examples/rclone/) |
| Preservar ativos adicionais do frontend | [Arquivos estáticos entre publicações](operations.md#manter-arquivos-estáticos-entre-publicações) |

## 5. Ensaiar a publicação

```sh
make plan
```

O comando compila os serviços e executa o empacotamento do Wrangler em modo de simulação para os dois Workers. Confira na saída os bindings `DB`, `MEDIA` e `API`. Um ensaio bem-sucedido confirma que os pacotes podem ser montados. Os recursos remotos, a validade das permissões e o conteúdo do acervo exigem as conferências dos passos anteriores.

Escolha **uma** forma de publicar a revisão. Pelo GitHub, as verificações e a publicação ficam registradas junto ao commit. A forma manual usa o terminal autenticado.

## 6A. Publicar pelo GitHub

1. Na Cloudflare, abra a página de tokens da conta, escolha **Create Token** e use **Edit Cloudflare Workers** como ponto de partida. Restrinja o token à conta do Atlas. Confira a permissão **Workers Scripts → Edit** para publicar os Workers e **D1 → Edit** para aplicar as migrações. Copie o token para um gerenciador de senhas.
2. No repositório do GitHub que receberá a publicação, abra **Settings → Environments → New environment**. Use o nome exato `production`. Se o ambiente já existe, abra-o.
3. Em **Environment secrets**, adicione **um segredo**, `CLOUDFLARE_API_TOKEN`. Em **Environment variables**, adicione **seis variáveis** com os valores da etapa 3. Elas se chamam `CLOUDFLARE_ACCOUNT_ID`, `ATLAS_FRONTEND_WORKER`, `ATLAS_BACKEND_WORKER`, `ATLAS_D1_ID`, `ATLAS_R2_BUCKET` e `WEB_DOMAIN`. O GitHub Actions precisa dos valores cadastrados no GitHub mesmo se você já os cadastrou no Codex Cloud. Para que os estudantes possam recuperar a senha, adicione também a variável `STUDENT_EMAIL_FROM` nesse ambiente e configure o remetente na Cloudflare.
4. Abra a pull request para `master` e acompanhe as verificações na aba **Checks**. O Wrangler simula a publicação nessa etapa. O site público continua atendendo a revisão atual.
5. Ao mesclar a PR, o push na `master` inicia o workflow **Publicar Atlas**. Um push direto nessa branch também o inicia. Em **Actions**, abra a execução do commit, espere **Verificação do Atlas** passar e acompanhe **Publicação na Cloudflare**. Se o ambiente pedir aprovação, use **Review deployments** para liberar a execução.
6. O job confere se o commit ainda é a ponta da `master`, aplica as migrações pendentes no D1 e publica primeiro o backend e depois o frontend. Um erro interrompe as etapas seguintes. Use a execução mais recente da `master` quando uma revisão for substituída por outra.

| Configuração | Referência |
| --- | --- |
| Criar e restringir o token | [Wrangler no GitHub Actions](https://developers.cloudflare.com/workers/ci-cd/external-cicd/github-actions/) |
| Segredos, variáveis e aprovações | [Ambientes de implantação do GitHub](https://docs.github.com/pt/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments) |
| Configurar o remetente e validar a entrega | [Envio de e-mail](accounts.md#confirmar-endereços-de-e-mail) |
| Sequência exata usada no Atlas | [Workflow de publicação](../../.github/workflows/deploy.yml) |

## 6B. Publicar manualmente

Execute os comandos na raiz, na revisão que você ensaiou e com o `.env` conferido. O comando seguinte **altera o banco remoto**. Leia o nome do banco apresentado e o resultado de cada migração.

```sh
make migrate-remote
```

Quando o comando terminar com sucesso, publique os dois Workers.

```sh
make deploy
```

O Wrangler mostra o resultado de cada publicação. Guarde os IDs das versões e a hora. Se o backend subir e o frontend falhar, a instalação poderá ter uma combinação de versões. Confira **Deployments** nos dois Workers antes de repetir a publicação ou reverter.

## 7. Conferir o site que os estudantes recebem

Abra o endereço de `WEB_DOMAIN` em uma janela privada. Para testar pelo terminal, substitua o domínio do exemplo pelo seu.

```sh
curl -i https://estudos.example.org/api/health
```

Espere **HTTP 200** com `status` igual a `ok`, `services.database` igual a `up` e `services.storage` igual a `configured`. A API faz uma leitura simples do D1 e confirma o binding de R2. Abra uma imagem conhecida para verificar também a leitura de um objeto.

- **Atualização do site.** Abra os links de aula, prova e mídia registrados antes da publicação. Confira o total da biblioteca e faça uma busca por um título conhecido. No navegador habitual, confira seu caderno no endereço de sempre.
- **Instalação nova.** Abra a página inicial. Para acessar a biblioteca e o painel, crie o primeiro administrador conforme a etapa 8. O acervo pode estar vazio.
- **Aparência.** Confira uma aula no celular e no computador. Abra o menu e navegue até uma página com imagem. Isso verifica a entrega de JavaScript, CSS, fontes e mídia além do estado da API.

## 8. Criar o primeiro administrador

Uma instalação com o acervo restrito usa o login da página inicial para estudar, editar e administrar. Depois de aplicar as migrações, confira no D1 se a instalação já tem um administrador. Substitua `NOME-DO-BANCO` pelo nome confirmado na etapa 2.

```sh
wrangler d1 execute NOME-DO-BANCO --remote \
  --command "SELECT id,email,disabled FROM student_users WHERE role='admin'"
```

Se a consulta retornar uma conta, procure o responsável por ela para obter acesso. Se a instalação só tiver editores antigos ou se o banco estiver vazio, escolha um endereço sob seu controle que ainda esteja livre no Atlas. A provisão inicial considera esse endereço verificado.

Em um terminal privado, substitua o endereço abaixo pelo escolhido e prepare as credenciais. O plano cria um arquivo com permissão de leitura exclusiva do operador. O SQL contém hashes Argon2id. As duas senhas geradas aparecem no terminal. Guarde-as no gerenciador de senhas junto com os identificadores exibidos.

```sh
umask 077
atlas_bootstrap=$(mktemp -d)
ATLAS_ADMIN_EMAIL='seu-endereco@example.org' \
  ATLAS_ADMIN_SQL="$atlas_bootstrap/primeiro-acesso.sql" make admin-plan
```

O plano prepara o administrador e uma credencial editorial independente para o modo de leitura aberta. O segundo cadastro só acontece se faltar um editor ativo e o nome editorial estiver livre. Para escolher esse nome, informe também `ATLAS_ADMIN_USER` ao preparar o plano. Um endereço de estudante já ocupado, mesmo com diferenças de maiúsculas e minúsculas, impede a criação de ambas as contas. Se o único nome editorial escolhido pertencer a uma conta desativada e faltar um editor ativo, escolha outro nome e gere um novo plano. Alterações de cargos posteriores são feitas pelo administrador no painel.

Confira o banco de destino antes de executar o comando que grava as contas. Em seguida, confronte o identificador exibido na consulta com o indicado no plano. O mesmo arquivo pode ser reaplicado após uma interrupção.

```sh
wrangler d1 execute NOME-DO-BANCO --remote --file "$atlas_bootstrap/primeiro-acesso.sql"
wrangler d1 execute NOME-DO-BANCO --remote \
  --command "SELECT id,email FROM student_users WHERE role='admin' AND disabled=0"
```

Entre no **Início** com o e-mail e a senha administrativa, abra o **Painel** e confira a gestão de contas. No modo de leitura aberta, o acesso a `/admin` usa a credencial editorial. Depois de verificar o acesso, exclua `primeiro-acesso.sql` e a pasta temporária.

## Monitoramento e avisos opcionais

A instalação funciona com as integrações desligadas. Para registrar falhas em Workers Logs, use a variável de ambiente `ATLAS_MONITORING=1` no método de publicação escolhido. Para receber avisos em um webhook, configure o destino e os monitores no Cloudflare Alerts.

| Após a publicação | Guia |
| --- | --- |
| Gerenciar estudantes e definir quem pode editar o acervo | [Contas e cargos](accounts.md) |
| Escolher limites, conferir o conteúdo dos avisos e desativar o monitoramento | [Monitorar falhas e configurar avisos](monitoring.md) |

## Se algo der errado

| Sintoma | Próximo passo |
| --- | --- |
| `bun`, `rustup` ou `worker-build` não encontrado | Reabra o terminal após a instalação, confira as versões e rode `make install` na raiz. No Windows, abra o Ubuntu do WSL. |
| `Confira a variável…` ou aviso sobre a origem HTTPS | Confira os campos no `.env` para a publicação manual ou no ambiente `production` para o GitHub. Use nomes de Workers distintos, o UUID do D1 e um endereço HTTPS sem caminho em `WEB_DOMAIN`. |
| Wrangler informa erro de autenticação ou de permissão | Compare a conta de `wrangler whoami` com a do D1. No GitHub, confira a validade, o escopo e as permissões do token gravado no segredo de `production`. |
| Uma migração falhou | Anote o arquivo e a mensagem do Wrangler. Confira qual D1 foi usado e investigue a causa em uma cópia. Preserve a lista de migrações aplicadas para retomar depois da correção. |
| `/api/health` retorna 503 ou o frontend não chega ao backend | No Worker do frontend, confira o binding `API`. No backend, confira `DB` e `MEDIA` e consulte os logs da requisição. |
| A API está saudável, mas o conteúdo sumiu | Compare o UUID do banco, o nome do bucket e o domínio com o registro anterior. Confira diretamente no D1 o total de um recurso conhecido antes de considerar qualquer importação. |
| O conteúdo aparece, mas uma imagem volta com 404 | Confira o caminho. Mídias editoriais dependem da chave no R2. Artes e fontes do frontend dependem do catálogo e dos arquivos efetivamente publicados em `dist/`. |

**Para reverter o código**, abra **Workers & Pages → [Worker] → Deployments**, localize a versão que estava ativa antes da atualização e use a opção de rollback. Se os dois serviços mudaram de contrato, escolha versões compatíveis do frontend e do backend. Confira também o agendamento do backend. Repita a verificação do site ao final.

**Para recuperar dados**, decida primeiro quais gravações ocorreram após o marcador. Uma restauração do D1 altera o banco em uso e pode descartar trabalho posterior ao ponto escolhido. A reversão de um Worker preserva o estado atual do D1 e do R2. Quando a recuperação precisar abranger banco e arquivos, combine o marcador do D1 com a cópia correspondente das mídias. Registre a decisão e verifique as aulas, provas e imagens depois de restaurar.

| Referência | Quando consultar |
| --- | --- |
| [Como reverter um Worker na Cloudflare](https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/) | Escolher uma versão anterior no painel. |
| [Voltar para os guias](README.md) | Consultar os demais procedimentos de operação do Atlas. |
