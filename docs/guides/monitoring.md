# Monitorar falhas e receber avisos

O Atlas funciona com os registros de aplicação e os avisos desligados. São duas escolhas independentes. O **Workers Logs** guarda os eventos emitidos pelos Workers. O **Cloudflare Alerts** avalia uma contagem e avisa o destino que você cadastrar. A plataforma Cloudflare também fornece métricas operacionais conforme a conta e o plano.

## Ativar ou desligar os registros

1. Para publicar pelo GitHub, abra o ambiente `production` em **Settings → Environments** e adicione a variável `ATLAS_MONITORING` com valor `1`. Na publicação manual, use `ATLAS_MONITORING=1` no `.env` da raiz.
2. Publique normalmente. A opção passa a valer quando a nova configuração dos Workers entra em produção.
3. No painel da Cloudflare, abra **Workers & Pages**, escolha o Worker e acesse **Observability → Logs**. Procure a categoria indicada na tabela. Um pedido concluído com sucesso não gera evento de erro do Atlas.
4. Para desligar, defina a variável como `0` e publique de novo. Os eventos já armazenados seguem a retenção da conta.

| Categoria | O que investigar |
| --- | --- |
| `api` | O backend respondeu com HTTP 5xx. O evento contém o status e um identificador aleatório gerado pelo servidor, também enviado no cabeçalho `X-Request-Id`. |
| `health` | A API de prontidão respondeu com HTTP 503. O campo `dependency` indica `database`, `storage` ou `databaseAndStorage`. |
| `maintenance` | Uma limpeza agendada de mídia ou de registros temporários de contas falhou. Confira os serviços de persistência do backend. |
| `api_binding`, `asset_binding` | O frontend não conseguiu consultar o serviço da API ou entregar um recurso estático. Confira os bindings e as versões publicadas. |
| `ssr_data`, `ssr_render` | O frontend encontrou uma falha ao preparar os dados ou renderizar a página no servidor. Confira a versão em **Deployments** e reproduza o fluxo com um acervo local. |

O código emite categoria e status. Os eventos HTTP do backend incluem também o identificador da requisição. A configuração desliga os logs de invocação, os traces e o recurso Issues, e solicita a remoção dos parâmetros de consulta. O JavaScript entregue ao estudante não instala um coletor de telemetria. A Cloudflare administra os metadados de execução, o acesso e a retenção dos registros hospedados.

### Localizar uma falha do frontend

Abra a aba **Rede** do navegador, selecione a resposta e copie o cabeçalho `X-Request-Id`. Pesquise esse valor no campo `requestId` dos registros do Worker. Quando o frontend gera a falha, ele cria o identificador. Se uma chamada a `/api/` recebe a resposta diretamente do backend, o cabeçalho conserva o identificador desse serviço. O identificador permanece disponível na resposta mesmo com os registros desligados.

Cada evento de falha do frontend contém `category`, `status`, `requestId` e `durationMs`. A duração mede os milissegundos desde o início da requisição nesse Worker até a detecção da falha. Os campos se limitam a esses quatro valores. Uma falha ao consultar a sessão pode manter o Início disponível em modo restrito com HTTP 200. Nesse caso, o cabeçalho da página permite localizar o erro da consulta.

| Documentação da Cloudflare | O que consultar |
| --- | --- |
| [Funcionamento dos Workers Logs](https://developers.cloudflare.com/workers/observability/logs/workers-logs/) | Consultar os registros e a retenção disponível para sua conta. |
| [Métricas do runtime](https://developers.cloudflare.com/workers/observability/metrics-and-analytics/) | Interpretar as métricas operacionais fornecidas pela Cloudflare. |

## Conectar um webhook

Um webhook é um endereço que aceita avisos por HTTP. Quem administra o serviço de destino deve fornecer a URL HTTPS e informar se ele usa um segredo de autenticação. Alguns serviços incluem uma credencial na própria URL. Guarde essa URL como uma senha.

1. Preencha `CLOUDFLARE_ACCOUNT_ID`, os nomes dos dois Workers e `WEB_DOMAIN` no arquivo `.env` local. Em um terminal na raiz, execute `make alerts-plan`. Ele mostra as consultas com o domínio e os Workers da sua instalação. Essa etapa é local e pode ser feita antes de cadastrar o webhook.
2. Na conta da Cloudflare, crie um token específico com a permissão **Notifications Write**. Coloque-o em `CLOUDFLARE_ALERTS_TOKEN` no `.env`. Preencha `ATLAS_ALERTS_WEBHOOK_URL` e, quando o receptor exigir uma chave, `ATLAS_ALERTS_WEBHOOK_SECRET`. O destino genérico pode conferir o cabeçalho `cf-webhook-auth`.
3. Execute `make alerts` para cadastrar o destino na Cloudflare. O comando pode ser repetido. Se houver conflito entre nome e endereço, ele informa o problema para você conferir em **Alerts → Destinations**. A Cloudflare não devolve o valor do segredo já salvo.
4. No painel, abra **Alerts → Monitors → Create a Monitor**, escolha **Threshold** e use a primeira consulta de `make alerts-plan`. Ela conta respostas HTTP 5xx no domínio público. Escolha o destino criado, o limite e a frequência. Use a prévia para confirmar que sua conta tem dados para aquele domínio. Isso também se aplica a endereços `workers.dev`.
5. Para acompanhar falhas tratadas pela aplicação, ative os registros e repita o passo anterior com a segunda consulta. Confira na descoberta de campos do seu dataset como a categoria do evento aparece. A janela sugerida é de 15 minutos. O plano e as permissões determinam quais datasets ficam disponíveis.
6. Abra o histórico em **Alerts** e confira os avisos recebidos. Se quiser testar uma entrega real, use a opção de teste do painel com o responsável pelo destino. Para desligar os avisos, desative os monitores ou retire a associação com o webhook.

As consultas retornam uma contagem agregada. O aviso pode trazer nome do monitor, estado e horário. Use os lembretes para controlar a repetição. Um evento de encerramento, quando entregue, indica recuperação. Se precisar confirmar a disponibilidade, confira o histórico, o gráfico e uma requisição a `/api/health`. Um monitor por contagem de erros precisa de tráfego para produzir sinal.

| Cloudflare Alerts | O que consultar |
| --- | --- |
| [Configuração de monitores](https://developers.cloudflare.com/notifications/monitors/) | Definir consultas, limites e frequência. |
| [Destinos de webhook](https://developers.cloudflare.com/notifications/get-started/configure-webhooks/) | Configurar o receptor das notificações. |
| [Formato dos avisos](https://developers.cloudflare.com/notifications/reference/webhook-payload-schema/) | Conferir os campos que chegam ao serviço de destino. |

## Verificar sem acionar um destino de verdade

Rode `make test-operations` para conferir configuração, colisões e respostas da API com transporte simulado. `make test` acrescenta os contratos locais dos Workers e os fluxos de uso no navegador. O deploy não chama `make alerts`. O token de notificações e a URL do destinatário ficam fora dos bundles dos Workers.

## Distinguir indisponibilidade de falha na jornada

`ATLAS_PROBE_ORIGIN=https://estudos.example.org make probe-health` mede a resposta de `/api/health` pelo frontend. Cada GET tem prazo de cinco segundos. Quando o serviço está degradado, há falha de transporte ou a borda responde 502, 503 ou 504, a sonda repete a leitura uma vez após 750 ms. O resultado `recovered` conserva a falha inicial e a confirmação bem-sucedida. Falhas persistentes, redirecionamentos e respostas incompatíveis encerram a verificação com erro.

No workflow **Disponibilidade do Atlas**, o artefato de cada execução guarda por 30 dias as amostras de prontidão e, quando a prontidão passa, o resultado da jornada. `health.json` registra horário UTC, duração por tentativa, HTTP, estado de D1/R2 e o identificador de requisição quando fornecido no formato UUID. Use esse identificador para localizar o evento nos Workers Logs. O arquivo `journey.json` registra também a duração do acesso, da abertura da aula, da persistência no caderno e da saída. Uma frequência horária pode deixar indisponibilidades curtas entre amostras.

## Conferir se um estudante consegue ler e anotar

O endpoint `GET /api/health` verifica se o D1 consegue ler a configuração básica criada pela migração e se o R2 responde a uma consulta de metadados. Ele responde com HTTP 200 quando ambos estão prontos e 503 quando algum deles falha. O acervo vazio pode estar pronto. A mídia informa `configured` quando a consulta funciona, `missing` quando falta o binding e `down` quando o armazenamento não responde à consulta. O endpoint não grava nem lista objetos. Uma aula pode responder com HTTP 200 e ainda ter um leitor que falha ao abrir ou um botão que perdeu a capacidade de salvar. A sonda verifica esses dois comportamentos com o Chromium e funciona com os registros dos Workers desligados.

Para conferir uma instalação com pelo menos uma aula publicada, execute a partir da raiz. Substitua a origem pelo endereço do seu Atlas, sem caminho, consulta nem credenciais.

```sh
make chromium
ATLAS_PROBE_ORIGIN=https://estudos.example.org make probe
```

O Chromium abre a biblioteca, escolhe um curso e uma aula e confere o texto da leitura. Como o caderno só funciona com sessão de estudante, a etapa do caderno depende da conta de teste: a sonda grava uma anotação na aula e a procura depois de recarregar o caderno. A anotação fica no perfil temporário, que é descartado no fim, e a sincronização com a conta fica bloqueada, então o caderno da conta não recebe a anotação. Sem a conta de teste, numa instalação aberta, a sonda confere só a aula e informa o caderno como `skipped`. A sonda usa a rota da sessão para identificar se a instalação aceita acesso anônimo. Uma instalação anterior à política de contas continua sendo consultada pelo fluxo público.

Use uma conta de teste dedicada com papel `student`, sem segundo fator e com e-mail confirmado quando exigido. Ela é obrigatória numa instalação restrita e, numa instalação aberta, habilita a etapa do caderno. Configure `ATLAS_PROBE_EMAIL` e `ATLAS_PROBE_PASSWORD` no `.env` local ou no ambiente do comando. A sonda confere o papel e a ausência de uma etapa pendente antes de abrir uma aula. O login e a saída ocorrem na mesma origem. O cookie fica em memória e as etapas do navegador só acessam os métodos e endereços de leitura permitidos.

| Resultado | Código de saída | Interpretação |
| --- | --- | --- |
| `ok` | 0 | A aula passou e, com a conta de teste, a anotação também. |
| `disabled` | 0 | A origem da sonda está vazia. |
| `restricted` | 1 | A instalação exige login e as credenciais opcionais estão ausentes. |
| `failed` | 1 | Uma etapa ou a preparação falhou. No login e na consulta da sessão, HTTP 408, 429 ou 5xx indica falha do serviço. Confira as etapas e suas durações no relatório. |
| `configuration` | 2 | A origem é inválida, só uma credencial foi fornecida, a conta foi recusada ou exige segundo fator. |

Uma aula publicada é necessária para a verificação. Em um teste manual no próprio computador, use uma origem de loopback como `http://127.0.0.1:8787`. No CI, a origem precisa ser HTTPS.

**Para agendar pelo GitHub**, crie a variável de repositório `ATLAS_PROBE_ORIGIN` em **Settings → Secrets and variables → Actions → Variables**. Para conferir o caderno, ou se o acervo for restrito, cadastre `ATLAS_PROBE_EMAIL` e `ATLAS_PROBE_PASSWORD` separadamente em **Secrets**, usando apenas a conta de teste. Em **Actions → Disponibilidade do Atlas**, use **Run workflow** para conferir a primeira execução. O GitHub agenda a sonda uma vez por hora. Remova a variável de origem para desligar o agendamento. O resultado inclui apenas o estado das etapas, sem endereço, credenciais ou capturas do navegador.

| Verificação | Onde consultar |
| --- | --- |
| Agendamento e etapas da sonda no GitHub | [Workflow de disponibilidade](../../.github/workflows/monitor.yml) |
| Testes locais que simulam o envio de avisos | [Verificações do projeto](verification.md) |
| Outros procedimentos de configuração e operação | [Índice dos guias](README.md) |
