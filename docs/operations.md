# Operações do Atlas

## Estado local e verificações

Execute os alvos na raiz do repositório. `make setup` instala as ferramentas e aplica as migrações locais. `make dev` compila, migra e inicia os dois Workers em `127.0.0.1:8787`, usando `.atlas/local` para o D1 e o R2 locais. `make serve` inicia Miniflare e workerd via Bun. O Wrangler é usado pelos comandos de migração, criação da conta editorial e publicação. [Makefile](../Makefile) · [Servidor local](../services/frontend/runtime/index.ts)

Com as dependências instaladas, use um estado separado para reproduzir uma falha ou testar uma edição sem afetar seu ambiente habitual.

```sh
atlas_state=$(mktemp -d /tmp/atlas-operacao.XXXXXX)
make build
make migrate STATE="$atlas_state"
make admin STATE="$atlas_state" ATLAS_ADMIN_USER=editor-verificacao
make serve STATE="$atlas_state" PORT=8797
```

Abra `/admin` no endereço informado por `make serve`. `make admin` cria uma conta no D1 local e mostra a senha aleatória no terminal. Guarde-a em local privado. Use o mesmo `STATE` em `migrate`, `admin` e `serve`. Um estado recém-migrado começa com o acervo vazio. [Provisionamento local](../scripts/editor/account.ts)

Em outro terminal, confira a passagem pelo Worker do frontend até o backend e faça uma consulta pública.

```sh
curl -fsS http://127.0.0.1:8797/api/health
curl -fsS 'http://127.0.0.1:8797/api/lessons?page=1&pageSize=5'
```

A saúde deve retornar HTTP 200 com `database: "up"` e `storage: "configured"`. Para verificar o acesso a objetos, abra uma mídia conhecida do acervo. A saúde confirma a configuração do binding `MEDIA`. [Contrato de saúde](../services/backend/src/platform/routes/support/health.rs)

Depois de alterar os fontes, encerre o servidor com `Ctrl+C` e execute `make dev` novamente. O build atualiza o WebAssembly em `services/backend/build`, o Worker do frontend em `services/frontend/build` e os arquivos públicos em `services/frontend/dist`. Para reiniciar com esses mesmos artefatos, use `make serve`.

Use `make check` para estrutura, formatação e tipos, e `make test` para compilar e verificar os fluxos de sistema. As suítes HTTP e de navegador preparam seu próprio estado local temporário. Quando `ATLAS_TEST_URL` é definido, o Playwright usa o endereço informado. Reserve essa configuração para um ambiente de teste. [Testes HTTP](../tests/http/workers/runtime.ts) · [Playwright](../tests/playwright.config.ts)

Em Linux ou WSL sem as bibliotecas do Chromium, instale também as dependências do sistema. [Verificações da CI](../.github/workflows/verify.yml)

```sh
bun run --cwd tests chromium --with-deps --only-shell
```

Para auditar dependências, instale o `cargo-audit` uma vez e execute `make audit`.

```sh
(cd services/backend && cargo install --locked --version 0.23.0 cargo-audit)
make audit
```

O SDK Rust `worker 0.9.0` depende de `chrono 0.4.45`. O RustSec classifica essa dependência como sem manutenção e ainda não indica uma versão corrigida. O comando `cargo tree -i chrono` no backend mostra a cadeia de dependências. [Aviso RUSTSEC-2026-0543](https://rustsec.org/advisories/RUSTSEC-2026-0543.html)

## Publicação na Cloudflare

1. Confirme a conta Cloudflare autenticada no Wrangler. Crie ou identifique o banco D1 e o bucket R2 na mesma conta dos Workers. Antes de migrar um ambiente com dados, confirme o ponto de recuperação do D1 e preserve os objetos do R2 separadamente. Anote as versões dos Workers em uso. [Wrangler](https://developers.cloudflare.com/workers/wrangler/) · [D1 Time Travel](https://developers.cloudflare.com/d1/reference/time-travel/)
2. Defina no ambiente do operador as quatro variáveis abaixo. Os nomes dos Workers precisam ser distintos. Mantenha o token do Wrangler no mecanismo de credenciais do ambiente, fora dos arquivos do repositório e da linha de comando.

   | Variável | Valor |
   | --- | --- |
   | `ATLAS_BACKEND_WORKER` | Nome do Worker do backend. Aceita também `ATLAS_API_WORKER` e `API_WORKER_NAME`. |
   | `ATLAS_FRONTEND_WORKER` | Nome do Worker público do frontend. Aceita também `ATLAS_WEB_WORKER` e `WEB_WORKER_NAME`. |
   | `ATLAS_D1_ID` | UUID do banco D1 de destino. Aceita também `D1_DATABASE_ID`. |
   | `ATLAS_R2_BUCKET` | Nome do bucket R2 de destino. Aceita também `R2_BUCKET`. |

   A variável opcional `WEB_DOMAIN` define a origem HTTPS pública que o backend usa para conferir a origem das escritas.

3. Execute `make plan` primeiro e confira o resumo dos bindings. O alvo gera os dois pacotes com `--dry-run`. Depois de confirmar a conta e o banco de destino, execute `make migrate-remote`. Com as migrações concluídas, `make deploy` publica primeiro o backend e depois o frontend. As migrações são uma operação separada da publicação. [Script de publicação](../scripts/release/index.ts)
4. Aponte o domínio personalizado para o Worker do frontend. A publicação habilita o `workers.dev` do frontend e o binding `API` aponta para `ATLAS_BACKEND_WORKER`. O Worker do backend recebe as chamadas por esse binding, com `DB` e `MEDIA` associados aos recursos escolhidos. Confira `/api/health`, uma página pública e o acesso editorial no mesmo domínio HTTPS usado pelos visitantes. [Configuração do frontend](../services/frontend/wrangler.jsonc) · [Configuração do backend](../services/backend/wrangler.jsonc) · [Domínios personalizados](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/)

### Conta editorial de produção

`make admin` opera exclusivamente no D1 local. Para uma instalação nova, após migrar o D1 remoto, peça ao operador autorizado da conta para provisionar a entrada de `admin_users` pelo procedimento administrativo do ambiente. A entrada usa `id`, `username` único, `password_hash` em formato PHC Argon2id e `created_at` em ISO 8601. Use a geração local como referência de parâmetros e entregue a senha ao titular pelo gerenciador de segredos. [Tabela de usuários](../services/backend/migrations/0002_private.sql) · [Geração do hash](../scripts/editor/account.ts)

## Diagnóstico rápido

| Sintoma | O que conferir |
| --- | --- |
| O servidor não inicia | Confira `bun --version`, a porta e os artefatos de `make build`. Aguarde `Ready on` no terminal de `make serve`. Se precisar escolher uma porta livre, execute `make serve PORT=0`. |
| O servidor local responde com erro do Wrangler | Use `make serve` para iniciar Miniflare e workerd. Confira a resposta de `/api/health` nesse endereço. Se o Wrangler falhar ao gravar logs de migração ou publicação, defina `WRANGLER_LOG_PATH` em um diretório gravável. |
| `/api/health` retorna JSON com `status: "degraded"` | Confira o binding de serviço `API` no frontend e os bindings `DB` e `MEDIA` no backend. Se a saúde estiver normal e o catálogo falhar, confirme as migrações do D1 escolhido. |
| A área editorial retorna 401 ou 403 | Confirme o `STATE` local ou o D1 de produção. A API exige uma sessão válida, a mesma origem e um token CSRF nas escritas. Use o mesmo esquema, host e porta no navegador. Se a API tiver `WEB_ORIGIN` configurado, confira se ele corresponde à origem pública completa. |
| A interface abre, mas mídia ou acervo estão vazios | Confira se selecionou o D1 e o R2 da mesma instalação e se os itens estão publicados. Em um estado local novo, aplique as migrações antes de importar ou editar o acervo. |

Se precisar reverter uma publicação parcial, confira as versões dos dois Workers e o binding `API`. Confira também os agendamentos de Cron Triggers ativos na conta. A reversão do código dos Workers deixa as migrações já executadas no D1 aplicadas. [Reversão de Workers](https://developers.cloudflare.com/workers/configuration/versions-and-deployments/rollbacks/)
