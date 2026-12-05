# Operar os Workers do Atlas

O Worker público atende o domínio do Atlas. Seu binding `API` chama o backend. O backend usa os bindings `DB` e `MEDIA` para acessar o banco D1 e o bucket R2 da mesma instalação.

| Variável | Valor |
| --- | --- |
| `ATLAS_FRONTEND_WORKER` | Nome do Worker público. Também aceita `WEB_WORKER_NAME` ou `ATLAS_WEB_WORKER`. |
| `ATLAS_BACKEND_WORKER` | Nome do Worker interno. Também aceita `API_WORKER_NAME` ou `ATLAS_API_WORKER`. |
| `ATLAS_D1_ID` | Identificador do D1. Também aceita `D1_DATABASE_ID`. |
| `ATLAS_R2_BUCKET` | Nome do bucket. Também aceita `R2_BUCKET`. |
| `WEB_DOMAIN` | Domínio HTTPS do frontend para as verificações de origem. |

Para seguir o processo do início ao fim, use o guia ilustrado por comandos e pelos nomes das telas da Cloudflare e do GitHub. [Publicação passo a passo](deployment.md)

## Publicação automática pelo GitHub

Um push na `master`, inclusive o merge de uma pull request, executa a verificação completa. Após o sucesso de **Pacotes de produção**, o job **Publicação na Cloudflare** baixa os mesmos arquivos, aplica as migrações pendentes ao D1 e publica o backend seguido do frontend. Pull requests chegam até a simulação do Wrangler. O GitHub guarda os pacotes por sete dias.

Configure o ambiente **production** em *Settings → Environments* do repositório. Os valores definidos no Codex Cloud pertencem a outro ambiente.

| Em `production` | O que cadastrar |
| --- | --- |
| Environment secrets | `CLOUDFLARE_API_TOKEN` com acesso para publicar os Workers e aplicar as migrações no D1 da instalação |
| Environment variables | `CLOUDFLARE_ACCOUNT_ID` e as cinco variáveis da tabela acima, com os nomes `ATLAS_*` e `WEB_DOMAIN` |

Antes da primeira publicação, confirme que o ID do D1 e o nome do R2 apontam para o acervo existente. Se o ambiente exigir aprovação, o GitHub aguarda a liberação antes de entregar o token ao job. Uma revisão que já saiu da ponta da `master` é recusada antes da migração.

[Verificação no GitHub](../../.github/workflows/verify.yml) · [Publicação com Wrangler](../../.github/workflows/deploy.yml)

## Preparar e publicar manualmente

Na raiz do repositório, crie o arquivo local se ele ainda não existir.

```sh
cp -n .env.example .env
```

Preencha `.env` com os destinos da sua instalação. O Bun lê esse arquivo ao executar os comandos de publicação do Makefile. Com uma sessão interativa do Wrangler, o campo de token pode ficar em branco. Para autenticação por token, preencha `CLOUDFLARE_API_TOKEN`. O Git ignora o arquivo local.

[Modelo de configuração](../../.env.example)

1. Autentique o Wrangler na conta de destino. Anote as versões ativas dos Workers e confirme a janela de recuperação do D1. Preserve uma cópia dos objetos de mídia do R2 correspondente ao catálogo.
2. Aplique as migrações em uma cópia local do banco existente. Abra uma aula, uma prova e uma imagem conhecida nessa cópia. Use o mesmo domínio público ao atualizar a instalação para conservar o acesso ao armazenamento do navegador.
3. Execute `make plan`. O Wrangler empacota os Workers em modo de simulação. Confira os bindings e os nomes dos recursos.
4. Com o destino confirmado, `make migrate-remote` aplica o esquema e `make deploy` publica os serviços na ordem backend, frontend. O domínio personalizado aponta para o frontend.

Para habilitar registros de falhas ou receber avisos agregados em um webhook, consulte as opções de monitoramento. [Monitoramento e avisos](monitoring.md)

## Recuperação

Uma reversão de Worker troca a versão que atende as requisições. Verifique também os agendamentos ativos do backend. A reversão de código mantém as migrações aplicadas e os objetos do bucket. Para restaurar dados, use um ponto de D1 e um conjunto de objetos R2 compatíveis.

[Versões e reversão de Workers](https://developers.cloudflare.com/workers/configuration/versions-and-deployments/rollbacks/) · [Recuperação do D1](https://developers.cloudflare.com/d1/reference/time-travel/) · [Bindings de serviço](https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/)

## Manter arquivos estáticos entre publicações

O Wrangler publica o conteúdo de `services/frontend/dist/`. O build prepara as artes e fontes do catálogo e também gera JavaScript, CSS e o leitor offline. Para conservar arquivos adicionais de uma antiga pasta `public/` sem versionar os bytes no Git, mantenha uma cópia integral fora do repositório, por exemplo em um bucket R2 privado. Mantenha com a cópia um manifesto de caminhos e hashes.

Antes de empacotar o frontend, restaure esses arquivos no diretório de saída, confira o manifesto e resolva colisões com os arquivos gerados. Use a mesma etapa no CI e na publicação manual. A publicação atual reconstitui os ativos do catálogo e depende do operador para fornecer os arquivos adicionais.

A API da Cloudflare também oferece `keep_assets` para uma atualização exclusiva do código do Worker. Essa opção conserva o conjunto anterior inteiro. Uma publicação que introduz módulos do navegador precisa enviar o novo conjunto contendo esses módulos.

[Assets no Wrangler](https://developers.cloudflare.com/workers/static-assets/configuration/) · [Atualização de um Worker pela API](https://developers.cloudflare.com/api/resources/workers/subresources/scripts/methods/update/)
