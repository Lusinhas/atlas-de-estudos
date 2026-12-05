# Operar os Workers do Atlas

O Worker público atende o domínio do Atlas. Seu binding `API` chama o backend. O backend usa os bindings `DB` e `MEDIA` para acessar o banco D1 e o bucket R2 da mesma instalação.

| Variável | Valor |
| --- | --- |
| `ATLAS_FRONTEND_WORKER` | Nome do Worker público. Também aceita `WEB_WORKER_NAME` ou `ATLAS_WEB_WORKER`. |
| `ATLAS_BACKEND_WORKER` | Nome do Worker interno. Também aceita `API_WORKER_NAME` ou `ATLAS_API_WORKER`. |
| `ATLAS_D1_ID` | Identificador do D1. Também aceita `D1_DATABASE_ID`. |
| `ATLAS_R2_BUCKET` | Nome do bucket. Também aceita `R2_BUCKET`. |
| `WEB_DOMAIN` | Domínio HTTPS do frontend para as verificações de origem. |

Autentique o Wrangler na conta Cloudflare correspondente. Em automação, guarde o token de API e demais credenciais no mecanismo de segredos do ambiente.

## Preparar a publicação

1. Anote as versões ativas dos Workers e confirme a janela de recuperação do D1. Preserve uma cópia dos objetos de mídia do R2 correspondente ao catálogo.
2. Aplique as migrações em uma cópia local do banco existente. Abra uma aula, uma prova e uma imagem conhecida nessa cópia. Use o mesmo domínio público ao atualizar a instalação para conservar o acesso ao armazenamento do navegador.
3. Execute `make plan`. O Wrangler empacota os Workers em modo de simulação. Confira os bindings e os nomes dos recursos.
4. Com o destino confirmado, `make migrate-remote` aplica o esquema e `make deploy` publica os serviços na ordem backend, frontend. O domínio personalizado aponta para o frontend.

## Recuperação

Uma reversão de Worker troca a versão que atende as requisições. Verifique também os agendamentos ativos do backend. A reversão de código mantém as migrações aplicadas e os objetos do bucket. Para restaurar dados, use um ponto de D1 e um conjunto de objetos R2 compatíveis.

[Versões e reversão de Workers](https://developers.cloudflare.com/workers/configuration/versions-and-deployments/rollbacks/) · [Recuperação do D1](https://developers.cloudflare.com/d1/reference/time-travel/) · [Bindings de serviço](https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/)
