# Operação e recuperação

Este guia é para quem mantém uma instalação do Atlas no ar. Ele reúne as tarefas do dia a dia depois da primeira publicação: atualizar o site, guardar as chaves secretas, configurar o envio de e-mail, voltar atrás e recuperar o acervo. Para a primeira publicação, siga antes o [guia de publicação](deployment.md), que também explica os termos usados aqui.

## Como as peças se ligam

- O **Worker do frontend** atende o endereço público do Atlas. Ele chega ao backend pelo binding `API`.
- O **Worker do backend** atende a API. Ele chega ao banco D1 pelo binding `DB` e ao bucket R2 pelo binding `MEDIA`.
- O frontend também responde no endereço principal `workers.dev`. Os endereços de prévia por versão ficam desligados nos dois Workers.

## Variáveis de configuração

As variáveis ficam no arquivo `.env`, para publicar pelo terminal, ou no ambiente `production` do GitHub, para publicar pelo GitHub Actions. Algumas aceitam um nome alternativo, usado por instalações antigas.

| Variável | O que guarda | Nomes alternativos |
| --- | --- | --- |
| `ATLAS_FRONTEND_WORKER` | Nome do Worker do site. | `WEB_WORKER_NAME`, `ATLAS_WEB_WORKER` |
| `ATLAS_BACKEND_WORKER` | Nome do Worker da API. | `API_WORKER_NAME`, `ATLAS_API_WORKER` |
| `ATLAS_D1_ID` | UUID do banco D1. | `D1_DATABASE_ID` |
| `ATLAS_R2_BUCKET` | Nome do bucket R2. | `R2_BUCKET` |
| `WEB_DOMAIN` | Endereço HTTPS do site, usado nas conferências de origem e nos links enviados por e-mail. | — |
| `STUDENT_EMAIL_FROM` | Opcional. Remetente autorizado no Cloudflare Email Service. | — |
| `ATLAS_STUDENT_REGISTRATION_OPEN` | `1` abre o cadastro público, `0` fecha. Vazio usa a escolha salva no D1. | — |
| `ATLAS_STUDENT_ACCESS_REQUIRED` | `0` deixa o acervo aberto a visitantes, `1` exige login. Vazio usa a escolha salva no D1. | — |
| `ATLAS_STUDENT_EMAIL_VERIFICATION_REQUIRED` | `1` exige confirmação de e-mail, `0` dispensa. Vazio usa a escolha salva no D1. | — |
| `ATLAS_MONITORING` | Opcional. `1` registra as falhas no Workers Logs. | — |

As chaves `ATLAS_NOTEBOOK_KEY` e `ATLAS_STUDENT_MFA_KEY` nunca entram nessa lista. Elas ficam só como segredos no Worker do backend, como explica [Quero guardar as chaves secretas](#quero-guardar-as-chaves-secretas).

## Quero publicar uma atualização pelo GitHub

Configure uma vez o ambiente `production` em **Settings → Environments** do repositório:

| Em `production` | O que cadastrar |
| --- | --- |
| Environment secrets | `CLOUDFLARE_API_TOKEN`, com permissão para publicar os Workers e aplicar as migrações no D1 da instalação. |
| Environment variables | `CLOUDFLARE_ACCOUNT_ID`, os nomes dos Workers, o UUID do D1, o nome do R2, `WEB_DOMAIN` e as opções da tabela acima que a instalação usa. |

Os valores cadastrados no Codex Cloud pertencem a outro ambiente e não valem aqui. Antes da primeira publicação, confira se o UUID do D1 e o nome do R2 apontam para o acervo existente.

Depois disso, cada publicação segue sozinha:

1. Você abre uma pull request. O GitHub roda as verificações e simula a publicação, sem mudar o site.
2. Você mescla a PR, ou envia um push direto para a `master`. O GitHub roda a verificação completa de novo.
3. Se o ambiente exigir aprovação, o GitHub espera a liberação antes de entregar o token.
4. Depois de **Pacotes de produção** passar, o job **Publicação na Cloudflare** baixa os Workers compilados, aplica as migrações pendentes no D1 e publica o backend e depois o frontend.

Uma versão que já não é a mais recente da `master` é recusada antes da migração. O GitHub guarda os pacotes compilados por sete dias.

| Publicação | O que consultar |
| --- | --- |
| [Publicação passo a passo](deployment.md) | Telas da Cloudflare e do GitHub, da primeira instalação às atualizações. |
| [Fluxo de verificação](../../.github/workflows/verify.yml) | Etapas que conferem as mudanças no repositório. |
| [Fluxo de publicação](../../.github/workflows/deploy.yml) | Migrações e publicação dos Workers na Cloudflare. |

## Quero publicar uma atualização pelo terminal

Rode os comandos na raiz do projeto.

1. Crie o arquivo de configuração, se ele ainda não existir, e preencha-o com os dados da instalação:

   ```sh
   cp -n .env.example .env
   ```

   O Bun lê esse arquivo nos comandos de publicação. Se você entrou com `wrangler login`, deixe `CLOUDFLARE_API_TOKEN` vazio. O Git ignora o arquivo.

2. Prepare a volta: entre no Wrangler pela conta certa, anote as versões ativas dos Workers e guarde o bookmark do D1 e o prazo de recuperação do seu plano. Guarde cópias das imagens do R2 e dos arquivos extras do site. O [passo 4 do guia de publicação](deployment.md#4-guardar-um-ponto-de-recuperação) mostra como.
3. Teste as migrações numa cópia local do banco. Abra nela uma aula, uma prova e uma imagem conhecidas.
4. Ensaie a publicação e confira os bindings e os nomes dos recursos:

   ```sh
   make plan
   ```

5. Com o destino confirmado, aplique as migrações e publique:

   ```sh
   make migrate-remote
   make deploy
   ```

   O primeiro comando atualiza o banco publicado. O segundo publica o backend e depois o frontend. O domínio próprio continua apontando para o frontend.

Mantenha sempre o mesmo endereço público. O navegador guarda os dados locais do estudante ligados a ele.

**Atenção à migração `0126_vault_removal.sql`.** Ela apaga para sempre as tabelas `vaults`, `vault_devices` e `vault_records` e o índice `atlas_sync_sequence`, que guardavam a antiga sincronização por frase. O caderno agora sincroniza pelas contas e essas tabelas não voltam. Antes de `make migrate-remote`, guarde o bookmark do D1 e confira o prazo de recuperação. Esse bookmark é a única forma de recuperar o que foi apagado.

| Para publicar pelo terminal | Referência |
| --- | --- |
| Conferir as variáveis esperadas no `.env` | [Modelo de configuração](../../.env.example) |
| Ligar os registros de falha ou receber avisos num webhook | [Monitoramento e avisos](monitoring.md) |

## Quero guardar as chaves secretas

O backend usa duas chaves, cada uma com 32 bytes aleatórios escritos em 64 caracteres hexadecimais. Gere cada valor com `openssl rand -hex 32` e guarde uma cópia privada, junto com as instruções de recuperação da instalação.

| Segredo no Worker do backend | Para que serve | Se faltar |
| --- | --- | --- |
| `ATLAS_NOTEBOOK_KEY` | Criptografa o caderno de cada conta no D1, com AES-256-GCM. | É obrigatório: `make deploy` para antes de publicar. Sem a chave original, os cadernos de um D1 restaurado não podem ser lidos e a API responde `503 NOTEBOOK_UNAVAILABLE`. |
| `ATLAS_STUDENT_MFA_KEY` | Protege os aplicativos autenticadores (códigos TOTP) da segunda etapa. | A segunda etapa por aplicativo não funciona. Ao restaurar um D1 com autenticadores, use a chave original. |

Para gravar uma chave, use uma destas formas:

- No painel da Cloudflare, abra o Worker do backend, vá em **Settings → Variables and Secrets** e adicione um valor do tipo **Secret**.
- No terminal, rode o comando abaixo, troque `meu-atlas-api` pelo nome do Worker do backend e cole o valor quando o Wrangler pedir:

  ```sh
  wrangler secret put ATLAS_NOTEBOOK_KEY --name meu-atlas-api
  ```

  O atalho `wrangler` é criado no [passo 2 do guia de publicação](deployment.md#2-conectar-o-wrangler-e-identificar-os-recursos).

A publicação preserva os segredos gravados. O valor nunca entra no `.env`, nas configurações geradas nem nos pacotes publicados.

No computador, o Atlas cria chaves próprias na pasta do estado local. Para preservar os autenticadores e os cadernos de uma instalação local, guarde `student-mfa.key` e `notebook.key` junto com as cópias do estado.

## Quero configurar o envio de e-mail

1. Configure o Cloudflare Email Service para o domínio do remetente.
2. Preencha `STUDENT_EMAIL_FROM` com o remetente e `WEB_DOMAIN` com o endereço do site. Os links de confirmação e de recuperação usam esse endereço.
3. Publique de novo. Com um remetente preenchido, `make plan` e `make deploy` exigem `WEB_DOMAIN` antes de chamar o Wrangler. A publicação liga o serviço de envio só ao Worker do backend e só permite o remetente configurado.
4. Confira a entrega com um cadastro de teste.
5. Só então ligue a confirmação de e-mail em **Acesso → Políticas de acesso**, na área editorial.

O guia de [contas e acesso](accounts.md#quero-exigir-a-confirmação-de-e-mail) explica as regras para estudantes e os limites do plano gratuito.

## Como o caderno se atualiza em tempo real

O backend publica a classe `NotebookRoom` como um Durable Object com SQLite, ligada pelo binding `NOTEBOOK_ROOMS`. Um Durable Object é um pequeno serviço da Cloudflare que mantém conexões abertas. A migração `notebook-rooms`, declarada no `wrangler.jsonc`, cria a classe na primeira publicação. Cada conta usa uma sala que só repassa avisos de mudança entre aparelhos e não guarda dados do caderno.

| Procedimento | Quando consultar |
| --- | --- |
| [Cloudflare Email Service](https://developers.cloudflare.com/email-service/) | Autorizar o remetente do Atlas. |
| [Segredos do Worker](https://developers.cloudflare.com/workers/configuration/secrets/) | Guardar as chaves da segunda etapa e do caderno no backend. |
| [Durable Objects com WebSocket](https://developers.cloudflare.com/durable-objects/best-practices/websockets/) | Entender como as conexões em tempo real do caderno hibernam. |
| [Contas e acesso](accounts.md) | Regras de e-mail, autenticadores e cargos. |
| [Criar o primeiro administrador](deployment.md#8-criar-o-primeiro-administrador) | Criar a conta que abre a área editorial em produção. |

## Como o backend fica perto do banco

O `wrangler.jsonc` do backend liga o **Smart Placement** (`"placement": {"mode": "smart"}`). Com ele, a Cloudflare passa a rodar o backend perto do banco D1, em vez de perto do estudante, depois de observar o tráfego por alguns minutos. O frontend continua respondendo perto do estudante e chama o backend uma vez por pedido, então as várias consultas de uma página deixam de cruzar o oceano uma a uma.

O backend também abre, em cada pedido, uma sessão do D1 que aceita cópias de leitura do banco (as réplicas). As leituras podem usar a réplica mais próxima, e as gravações vão ao banco principal. Depois de uma gravação, a resposta deixa no navegador o cookie `atlas_bookmark`, válido por dois minutos, com uma marca opaca da última gravação, sem dado da conta. As leituras seguintes do mesmo navegador levam essa marca, e o D1 só responde com uma cópia que já tenha a gravação; assim o estudante vê a própria anotação ou resposta logo depois de salvar. Uma marca inválida é ignorada.

As réplicas só existem quando a leitura replicada está ligada no banco. Se o painel da Cloudflare não mostrar a opção ligada, abra **Storage & Databases** > **D1**, escolha o banco do Atlas e ligue **Read replication** em **Settings**. Sem ela, tudo continua funcionando com o banco principal.

| Procedimento | Quando consultar |
| --- | --- |
| [Smart Placement](https://developers.cloudflare.com/workers/configuration/smart-placement/) | Entender onde o backend passa a rodar. |
| [Leitura replicada do D1](https://developers.cloudflare.com/d1/best-practices/read-replication/) | Ligar as réplicas e entender as sessões. |

## Quero voltar atrás ou recuperar dados

Existem dois tipos de volta, e eles não se substituem:

- **Voltar a versão de um Worker** troca o programa que atende o site. O banco, as migrações já aplicadas e os arquivos do bucket continuam como estão. Confira também as tarefas agendadas do backend.
- **Recuperar dados** volta o banco a um bookmark do D1. Use junto uma cópia dos arquivos do R2 do mesmo momento, e as mesmas chaves secretas.

O [guia de publicação](deployment.md#quero-voltar-à-versão-anterior-do-site) traz o passo a passo das duas.

| Recuperação | O que verificar |
| --- | --- |
| [Guardar um ponto de recuperação](deployment.md#4-guardar-um-ponto-de-recuperação) | Preparar as cópias do banco e dos arquivos antes de publicar. |
| [Versões e rollback de Workers](https://developers.cloudflare.com/workers/configuration/versions-and-deployments/rollbacks/) | Voltar a uma versão anterior do código. |
| [Time Travel do D1](https://developers.cloudflare.com/d1/reference/time-travel/) | Consultar os pontos de recuperação e restaurar o banco. |
| [Bindings de serviço](https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/) | Entender como o frontend chega ao backend. |

## Quero ensaiar a recuperação do acervo

Depois de `make install`, rode na raiz do projeto:

```sh
make test PART=recovery
```

O comando compila os Workers e cria dois ambientes locais temporários, cada um com seu banco D1 e seu bucket R2. O primeiro recebe um acervo de exemplo. O ensaio entra pela API editorial, baixa o plano de exportação e os volumes, importa tudo no segundo ambiente e confere os registros, as ligações entre eles e o conteúdo de cada arquivo pela impressão digital SHA-256. Por fim, abre o material restaurado pela API pública.

O ensaio falha se faltar qualquer parte do acervo ou se o conteúdo de um arquivo mudar, mesmo com o mesmo tamanho. Um resultado positivo mostra que esta versão consegue recuperar o acervo pela exportação editorial. Numa instalação real, guarde também as cópias do D1 e do R2, porque as contas e os cadernos ficam fora da exportação.

Pacotes exportados antes das categorias de disciplina continuam aceitos. Se uma disciplina ou um assunto do pacote citar uma área sem categoria, a importação cria a categoria com o identificador como nome provisório e lista esses identificadores em `createdAreas`, no recibo. Depois, revise o nome, a posição e o ícone dessas categorias na área editorial.

Um pacote também pode trazer aulas que este site não tem e que chegam sem etapa, como as de um volume de aulas exportado sem as etapas. A importação cria essas aulas como rascunho na etapa **Aulas importadas** da disciplina que cita a aula na ordem de estudo, ou na disciplina compartilhada **Aulas importadas**. Ela cria as disciplinas e etapas que faltarem, na categoria provisória `importadas`, e uma etapa provisória para cada etapa citada que não está no site. Para recuperar um pacote assim:

1. Importe todos os volumes de uma vez, na ordem do plano de exportação. Os volumes que já entraram podem ser enviados de novo sem duplicar registros nem trocar as etapas das aulas criadas.
2. No recibo, siga os links para revisar as disciplinas, as etapas e as aulas criadas.
3. Dê nome à categoria `importadas` ou mova as disciplinas para as categorias certas.
4. Mova as aulas para as etapas definitivas e publique cada rascunho.

## Quero manter arquivos extras do site entre publicações

O Wrangler publica o conteúdo de `services/frontend/dist/`. A compilação gera ali as artes, as fontes, o JavaScript, o CSS e o leitor sem internet. Ela não traz arquivos extras de uma antiga pasta `public/`.

Para manter esses arquivos sem guardá-los no Git:

1. Guarde uma cópia completa fora do repositório, por exemplo num bucket R2 privado, com uma lista dos caminhos e das impressões digitais.
2. Antes de empacotar o frontend, copie os arquivos para `services/frontend/dist/` e confira a lista.
3. Resolva os conflitos com os arquivos gerados pela compilação.
4. Use a mesma etapa no GitHub Actions e na publicação pelo terminal. Na publicação automática, os arquivos precisam estar disponíveis no job de compilação. Um arquivo guardado só no seu computador fica fora do pacote do GitHub.

A API da Cloudflare também oferece a opção `keep_assets` para atualizar só o código do Worker. Ela mantém o conjunto anterior de arquivos inteiro. Uma publicação que traz módulos novos para o navegador precisa enviar o conjunto novo, com esses módulos.

| Documentação da Cloudflare | O que consultar |
| --- | --- |
| [Assets no Wrangler](https://developers.cloudflare.com/workers/wrangler/configuration/#assets) | Configurar os arquivos servidos pelo frontend. |
| [Atualizar um Worker pela API](https://developers.cloudflare.com/api/resources/workers/subresources/scripts/methods/update/) | Conferir o parâmetro `keep_assets`. |
