# Operar os Workers do Atlas

O Worker público atende o domínio do Atlas. Seu binding `API` chama o backend. O backend usa os bindings `DB` e `MEDIA` para acessar o banco D1 e o bucket R2 da mesma instalação.

| Variável | Valor |
| --- | --- |
| `ATLAS_FRONTEND_WORKER` | Nome do Worker público. Também aceita `WEB_WORKER_NAME` ou `ATLAS_WEB_WORKER`. |
| `ATLAS_BACKEND_WORKER` | Nome do Worker interno. Também aceita `API_WORKER_NAME` ou `ATLAS_API_WORKER`. |
| `ATLAS_D1_ID` | Identificador do D1. Também aceita `D1_DATABASE_ID`. |
| `ATLAS_R2_BUCKET` | Nome do bucket. Também aceita `R2_BUCKET`. |
| `WEB_DOMAIN` | Domínio HTTPS do frontend para as verificações de origem. |
| `STUDENT_EMAIL_FROM` | Remetente opcional autorizado no Cloudflare Email Service para as confirmações. |
| `ATLAS_STUDENT_REGISTRATION_OPEN` | Use `1` para abrir o cadastro público ou `0` para fechá-lo. Deixe a variável vazia para aplicar a preferência salva no D1. |
| `ATLAS_STUDENT_ACCESS_REQUIRED` | Use `0` para permitir leitura anônima do acervo ou `1` para exigir login. Deixe a variável vazia para aplicar a preferência salva no D1. |
| `ATLAS_STUDENT_EMAIL_VERIFICATION_REQUIRED` | Use `1` para exigir confirmação de e-mail ou `0` para dispensá-la. Deixe a variável vazia para aplicar a preferência salva no D1. |

## Publicação automática pelo GitHub

Um push na `master`, inclusive o merge de uma pull request, executa a verificação completa. Após o sucesso de **Pacotes de produção**, o job **Publicação na Cloudflare** baixa os Workers compilados, recupera as ilustrações com o SHA-256 do catálogo, aplica as migrações pendentes ao D1 e publica o backend seguido do frontend. Pull requests chegam até a simulação do Wrangler. O GitHub guarda os pacotes por sete dias. As ilustrações avulsas ficam fora desses pacotes e do cache compartilhado.

O frontend atende pelo endereço principal em `workers.dev`. As URLs de prévia por versão ficam desativadas nos dois Workers.

Configure o ambiente **production** em *Settings → Environments* do repositório. Os valores definidos no Codex Cloud pertencem a outro ambiente.

| Em `production` | O que cadastrar |
| --- | --- |
| Environment secrets | `CLOUDFLARE_API_TOKEN` com acesso para publicar os Workers e aplicar as migrações no D1 da instalação |
| Environment variables | `CLOUDFLARE_ACCOUNT_ID`, os nomes dos Workers, do D1 e do R2, `WEB_DOMAIN` e as opções da tabela acima usadas pela instalação. |

Antes da primeira publicação, confirme que o ID do D1 e o nome do R2 apontam para o acervo existente. Se o ambiente exigir aprovação, o GitHub aguarda a liberação antes de entregar o token ao job. Uma revisão que já saiu da ponta da `master` é recusada antes da migração.

| Publicação | O que consultar |
| --- | --- |
| [Publicação passo a passo](deployment.md) | Comandos e telas da Cloudflare e do GitHub para a primeira instalação e as atualizações. |
| [Verificação no GitHub](../../.github/workflows/verify.yml) | Etapas que validam as mudanças no repositório. |
| [Publicação com Wrangler](../../.github/workflows/deploy.yml) | Migrações e publicação dos Workers na Cloudflare. |

## Preparar e publicar manualmente

Na raiz do repositório, crie o arquivo local se ele ainda não existir.

```sh
cp -n .env.example .env
```

Preencha `.env` com os destinos da sua instalação. O Bun lê esse arquivo ao executar os comandos de publicação do Makefile. Com uma sessão interativa do Wrangler, o campo de token pode ficar em branco. Para autenticação por token, preencha `CLOUDFLARE_API_TOKEN`. O Git ignora o arquivo local.

1. Autentique o Wrangler na conta de destino. Anote as versões ativas dos Workers e registre o marcador e a janela de recuperação do D1. Preserve cópias separadas das mídias do R2 e dos arquivos estáticos adicionais da versão anterior.
2. Aplique as migrações em uma cópia local do banco existente. Abra uma aula, uma prova e uma imagem conhecida nessa cópia. Use o mesmo domínio público ao atualizar a instalação para conservar o acesso ao armazenamento do navegador.
3. Execute `make plan`. O Wrangler empacota os Workers em modo de simulação. Confira os bindings e os nomes dos recursos.
4. Com o destino confirmado, `make migrate-remote` aplica o esquema e `make deploy` publica os serviços na ordem backend, frontend. O domínio personalizado aponta para o frontend.

A migração `0126_vault_removal.sql` apaga de forma definitiva as tabelas `vaults`, `vault_devices` e `vault_records` e o índice `atlas_sync_sequence`, que guardavam a antiga sincronização por frase. A sincronização do caderno passou para as contas, e essas tabelas não voltam. Antes de `make migrate-remote`, registre o marcador do D1 como no passo 1 e confirme a janela de recuperação. Esse marcador é a única forma de recuperar os registros apagados.

O backend publica a classe `NotebookRoom` como Durable Object com SQLite, ligada pelo binding `NOTEBOOK_ROOMS`. A migração `notebook-rooms` do `wrangler.jsonc` cria a classe no primeiro deploy. Cada conta usa uma sala que só repassa avisos de mudança em tempo real e não guarda dados do caderno.

| Para publicar manualmente | Referência |
| --- | --- |
| Conferir as variáveis esperadas no arquivo `.env` | [Modelo de configuração](../../.env.example) |
| Habilitar registros de falhas ou receber avisos agregados em um webhook | [Monitoramento e avisos](monitoring.md) |

## Configurar o e-mail e o segundo fator

Para confirmar endereços de e-mail, configure o Cloudflare Email Service para a origem remetente e publique com `STUDENT_EMAIL_FROM`. Os links de confirmação e de recuperação usam `WEB_DOMAIN`. Quando o remetente está configurado, a simulação e a publicação exigem essa origem antes de chamar o Wrangler. O Wrangler vincula o serviço de envio apenas ao Worker do backend e limita o remetente ao endereço configurado. No painel de estudantes, habilite a confirmação depois de validar a entrega.

Para permitir TOTP, gere 32 bytes aleatórios em hexadecimal, totalizando 64 caracteres, e salve o valor como segredo `ATLAS_STUDENT_MFA_KEY` no Worker do backend. Use **Settings → Variables and Secrets** no painel da Cloudflare ou a entrada padrão de `wrangler secret put`. Guarde uma cópia privada da chave junto das instruções de recuperação do ambiente. O deploy preserva o segredo configurado no Worker. Ao recuperar um D1 que contém autenticadores TOTP, restaure a chave original.

O caderno de cada conta fica cifrado no D1 com AES-256-GCM. Gere outros 32 bytes aleatórios em hexadecimal e salve o valor como segredo `ATLAS_NOTEBOOK_KEY` no Worker do backend, pelo mesmo painel ou por `wrangler secret put`. A configuração de publicação declara esse segredo como obrigatório, então `make deploy` para antes de publicar se ele faltar no Worker. O valor nunca entra no `.env`, nas configurações geradas nem nos bundles. Guarde uma cópia privada junto das instruções de recuperação. Sem a chave original, os cadernos de um D1 restaurado não podem ser lidos e a API responde `503 NOTEBOOK_UNAVAILABLE`.

O ambiente local gera chaves próprias no diretório de estado. Se quiser preservar os autenticadores e os cadernos de uma instalação local ao restaurar esse estado, guarde `student-mfa.key` e `notebook.key` com as cópias privadas. A primeira conta administrativa é provisionada separadamente da publicação.

| Procedimento | Quando consultar |
| --- | --- |
| [Cloudflare Email Service](https://developers.cloudflare.com/email-service/) | Autorizar o remetente do Atlas. |
| [Segredos do Worker](https://developers.cloudflare.com/workers/configuration/secrets/) | Armazenar as chaves de segunda etapa e do caderno no backend. |
| [Durable Objects com WebSocket](https://developers.cloudflare.com/durable-objects/best-practices/websockets/) | Entender a hibernação das conexões em tempo real do caderno. |
| [Configuração de contas](accounts.md) | Gerenciar políticas de e-mail, autenticadores e cargos. |
| [Criar o primeiro administrador](deployment.md#8-criar-o-primeiro-administrador) | Provisionar a conta que abre o painel em produção. |

## Recuperação

Uma reversão de Worker troca a versão que atende as requisições. Verifique também os agendamentos ativos do backend. A reversão de código mantém as migrações aplicadas e os objetos do bucket. Para restaurar dados, use um ponto de D1 e um conjunto de objetos R2 compatíveis.

| Recuperação | O que verificar |
| --- | --- |
| [Preservar e recuperar os dados da instalação](deployment.md) | Preparar as cópias do banco e das mídias antes de publicar. |
| [Versões e reversão de Workers](https://developers.cloudflare.com/workers/configuration/versions-and-deployments/rollbacks/) | Voltar a uma versão do código. |
| [Recuperação do D1](https://developers.cloudflare.com/d1/reference/time-travel/) | Consultar pontos de recuperação e restaurar o banco. |
| [Bindings de serviço](https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/) | Conferir como o frontend chega ao backend da instalação. |

### Ensaiar a recuperação de um acervo

Após `make install`, execute o ensaio a partir da raiz.

```sh
make test-recovery
```

O comando compila os Workers e prepara dois ambientes locais temporários com bancos D1 e buckets R2 distintos. No primeiro há um acervo fictício. O ensaio entra pela API editorial, baixa o plano e seus volumes, importa os arquivos no segundo ambiente e confere os registros, os vínculos e os bytes da mídia por SHA-256. Também abre os materiais restaurados pela API pública. A verificação falha se uma parte do acervo estiver ausente ou se o conteúdo da mídia mudar, mesmo que o tamanho continue igual.

Um resultado positivo demonstra que essa versão consegue recuperar o acervo de teste pelo formato de transferência editorial. Para recuperar uma instalação real, guarde cópias correspondentes do D1 e do R2, inclusive para os dados que ficam fora da exportação editorial.

Pacotes exportados antes das categorias de disciplina continuam aceitos. Quando uma disciplina ou um assunto do pacote cita uma área sem categoria, a importação cria a categoria com o identificador como nome provisório e lista esses identificadores em `createdAreas` no recibo. Depois da importação, revise o nome, a posição e o ícone dessas categorias na área editorial.

## Manter arquivos estáticos entre publicações

O Wrangler publica o conteúdo de `services/frontend/dist/`. O build prepara as artes e fontes do catálogo e também gera JavaScript, CSS e o leitor offline. Para conservar arquivos adicionais de uma antiga pasta `public/` sem versionar os bytes no Git, mantenha uma cópia integral fora do repositório, por exemplo em um bucket R2 privado. Mantenha com a cópia um manifesto de caminhos e hashes.

Antes de empacotar o frontend, restaure esses arquivos no diretório de saída, confira o manifesto e resolva colisões com os arquivos gerados. Use a mesma etapa no CI e na publicação manual. A publicação atual reconstitui os ativos do catálogo e depende do operador para fornecer os arquivos adicionais.

A API da Cloudflare também oferece `keep_assets` para uma atualização exclusiva do código do Worker. Essa opção conserva o conjunto anterior inteiro. Uma publicação que introduz módulos do navegador precisa enviar o novo conjunto contendo esses módulos.

| Documentação da Cloudflare | O que consultar |
| --- | --- |
| [Assets no Wrangler](https://developers.cloudflare.com/workers/wrangler/configuration/#assets) | Configurar o conjunto de arquivos servido pelo frontend. |
| [Atualização de um Worker pela API](https://developers.cloudflare.com/api/resources/workers/subresources/scripts/methods/update/) | Conferir o parâmetro `keep_assets` em uma atualização. |
