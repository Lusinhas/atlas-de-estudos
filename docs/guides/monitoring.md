# Monitoramento e avisos

Este guia é para quem mantém uma instalação do Atlas e quer saber quando algo falha. Tudo aqui é opcional: o Atlas funciona com o monitoramento desligado.

Há quatro ferramentas, independentes entre si:

| Ferramenta | O que faz | Seção |
| --- | --- | --- |
| **Workers Logs** | Guarda na Cloudflare um registro de cada falha dos Workers. | [Quero registrar as falhas](#quero-registrar-as-falhas) |
| **Cloudflare Alerts** | Conta as falhas e avisa um endereço seu, chamado webhook. | [Quero receber avisos num webhook](#quero-receber-avisos-num-webhook) |
| **Sonda de prontidão** | Mede se a API, o banco e o armazenamento respondem. | [Quero saber se o site está no ar](#quero-saber-se-o-site-está-no-ar) |
| **Sonda de jornada** | Abre uma aula e grava uma anotação num navegador de verdade. | [Quero conferir se um estudante consegue ler e anotar](#quero-conferir-se-um-estudante-consegue-ler-e-anotar) |

A Cloudflare também mostra métricas de uso no painel, conforme a conta e o plano.

## Quero registrar as falhas

1. Ligue a opção:
   - **Pelo GitHub**, abra o ambiente `production` em **Settings → Environments** e adicione a variável `ATLAS_MONITORING` com o valor `1`.
   - **Pelo terminal**, escreva `ATLAS_MONITORING=1` no `.env` da raiz do projeto.
2. Publique normalmente, como explica o [guia de publicação](deployment.md). A opção vale a partir da nova publicação.
3. No painel da Cloudflare, abra **Workers & Pages**, escolha o Worker e vá em **Observability → Logs**.
4. Procure a categoria da falha na tabela abaixo. Um pedido que deu certo não gera registro.
5. Para desligar, mude a variável para `0` e publique de novo. Os registros já guardados seguem o prazo de retenção da conta.

| Categoria | O que aconteceu e o que investigar |
| --- | --- |
| `api` | O backend respondeu com um erro HTTP 5xx. O registro traz o status e um identificador aleatório da requisição, também enviado no cabeçalho `X-Request-Id`. |
| `health` | A rota de prontidão respondeu HTTP 503. O campo `dependency` diz o que falhou: `database`, `storage` ou `databaseAndStorage`. |
| `maintenance` | Falhou uma limpeza agendada de imagens ou de registros temporários de contas. Confira o banco e o armazenamento do backend. |
| `api_binding`, `asset_binding` | O frontend não conseguiu falar com a API ou entregar um arquivo do site. Confira os bindings e as versões publicadas. |
| `ssr_data`, `ssr_render` | O frontend falhou ao buscar os dados ou ao montar a página no servidor. Confira a versão em **Deployments** e repita o caminho numa [instalação local](local.md). |

### O que fica registrado

O Atlas registra só a categoria e o status, mais o identificador da requisição nos erros HTTP do backend. A configuração desliga os registros de cada chamada, os rastreamentos e o recurso Issues, e pede para remover os parâmetros dos endereços. O site entregue ao estudante não coleta dados de uso. A Cloudflare cuida dos dados de execução, do acesso e da retenção dos registros.

### Quero achar a falha que um estudante viu

1. No navegador, abra as ferramentas do desenvolvedor, vá à aba **Rede** e selecione a resposta com problema.
2. Copie o valor do cabeçalho `X-Request-Id`.
3. Nos registros do Worker, procure esse valor no campo `requestId`.

Quando a falha nasce no frontend, ele mesmo cria o identificador. Quando uma chamada a `/api/` recebe a resposta direto do backend, o cabeçalho traz o identificador do backend. O cabeçalho aparece mesmo com os registros desligados.

Cada registro de falha do frontend tem só quatro campos: `category`, `status`, `requestId` e `durationMs`. A duração conta os milissegundos desde o começo da requisição nesse Worker até a falha. Uma falha ao consultar a sessão pode deixar o **Início** aberto, com HTTP 200, numa instalação restrita. Nesse caso, use o cabeçalho da página para achar o erro.

| Documentação da Cloudflare | O que consultar |
| --- | --- |
| [Funcionamento dos Workers Logs](https://developers.cloudflare.com/workers/observability/logs/workers-logs/) | Consultar os registros e o prazo de retenção da sua conta. |
| [Métricas do runtime](https://developers.cloudflare.com/workers/observability/metrics-and-analytics/) | Entender as métricas mostradas pela Cloudflare. |

## Quero receber avisos num webhook

Um webhook é um endereço na internet que recebe avisos automáticos, por exemplo de um chat da equipe. Quem administra esse serviço fornece a URL HTTPS e diz se ele pede uma chave de autenticação. Alguns serviços colocam a credencial na própria URL: guarde-a como uma senha.

1. No `.env` da raiz, preencha `CLOUDFLARE_ACCOUNT_ID`, `ATLAS_FRONTEND_WORKER`, `ATLAS_BACKEND_WORKER` e `WEB_DOMAIN`. Depois rode:

   ```sh
   make alerts-plan
   ```

   O comando roda só no seu computador e mostra as consultas de alerta já com o domínio e os Workers da sua instalação. Você pode fazer isso antes de ter um webhook.

2. Na Cloudflare, crie um token só para isso, com a permissão **Notifications Write**. No `.env`, preencha:
   - `CLOUDFLARE_ALERTS_TOKEN` com esse token;
   - `ATLAS_ALERTS_WEBHOOK_URL` com a URL do webhook;
   - `ATLAS_ALERTS_WEBHOOK_SECRET` com a chave, se o serviço pedir uma. O serviço pode conferi-la no cabeçalho `cf-webhook-auth`.

3. Cadastre o destino na Cloudflare:

   ```sh
   make alerts
   ```

   Pode rodar de novo sem problema. Se já existir um destino com o mesmo nome e outro endereço, o comando avisa para você conferir em **Alerts → Destinations**. A Cloudflare não mostra de volta a chave já salva.

4. No painel, abra **Alerts → Monitors → Create a Monitor** e escolha **Threshold**. Cole a primeira consulta de `make alerts-plan`, que conta as respostas HTTP 5xx no domínio público. Escolha o destino criado, o limite e a frequência. Use a prévia para conferir se há dados para o domínio, inclusive se ele for um endereço `workers.dev`.
5. Para acompanhar também as falhas registradas pelo Atlas, ligue os registros, como explica [Quero registrar as falhas](#quero-registrar-as-falhas), e repita o item 4 com a segunda consulta. Confira como a categoria aparece nos campos do seu conjunto de dados. A janela sugerida é de 15 minutos. O plano e as permissões definem quais conjuntos de dados estão disponíveis.
6. Abra o histórico em **Alerts** e confira os avisos. Para testar uma entrega de verdade, use a opção de teste do painel, combinando antes com o responsável pelo destino.

Para desligar os avisos, desative os monitores ou desligue o webhook deles.

**Como ler um aviso:** as consultas contam erros, sem detalhes de cada um. O aviso traz o nome do monitor, o estado e o horário. Use os lembretes para controlar a repetição. Um aviso de encerramento, quando chega, indica que o problema passou. Um monitor por contagem só funciona quando o site tem visitas. Para confirmar se o site está no ar, confira o histórico, o gráfico e a rota `/api/health`.

O token de notificações e a URL do webhook nunca entram nos pacotes publicados, e `make deploy` não roda `make alerts`.

| Cloudflare Alerts | O que consultar |
| --- | --- |
| [Configuração de monitores](https://developers.cloudflare.com/notifications/monitors/) | Definir consultas, limites e frequência. |
| [Destinos de webhook](https://developers.cloudflare.com/notifications/get-started/configure-webhooks/) | Configurar o serviço que recebe os avisos. |
| [Formato dos avisos](https://developers.cloudflare.com/notifications/reference/webhook-payload-schema/) | Conferir os campos que chegam ao destino. |

## Quero testar sem disparar um aviso de verdade

```sh
make test PART=operations
```

O comando confere a configuração, os conflitos de destino e as respostas da API com um envio simulado. Para incluir os contratos dos Workers e os fluxos no navegador, rode `make test`, como explica o guia de [verificação](verification.md).

## Quero saber se o site está no ar

A rota `GET /api/health` confere se o D1 lê a configuração básica do banco e se o R2 responde a uma consulta simples. Ela não grava nem lista arquivos.

| Resposta | Significado |
| --- | --- |
| HTTP 200 | Banco e armazenamento estão prontos. Um acervo vazio também pode estar pronto. |
| HTTP 503 | O banco ou o armazenamento falhou. |
| `services.storage` igual a `configured` | O armazenamento respondeu. |
| `services.storage` igual a `missing` | Falta o binding do R2. |
| `services.storage` igual a `down` | O armazenamento não respondeu. |

Para medir pelo endereço público, troque a origem do exemplo pela sua:

```sh
ATLAS_PROBE_ORIGIN=https://estudos.example.org make probe PART=health
```

O comando consulta `/api/health` pelo frontend, com prazo de cinco segundos. Se o serviço estiver degradado, a conexão falhar ou a resposta for 502, 503 ou 504, ele tenta de novo uma vez, 750 ms depois. O resultado `recovered` mostra que a primeira tentativa falhou e a segunda deu certo. Falhas que continuam, redirecionamentos e respostas inesperadas encerram o comando com erro.

## Quero conferir se um estudante consegue ler e anotar

Uma aula pode responder HTTP 200 e mesmo assim não abrir no leitor, ou o botão de salvar pode parar de funcionar. A sonda de jornada confere isso com o navegador Chromium, mesmo com os registros desligados. A instalação precisa ter pelo menos uma aula publicada.

1. Crie uma conta de teste só para a sonda: cargo `student`, sem segunda etapa e com o e-mail confirmado, se a instalação exigir. Ela é obrigatória numa instalação restrita. Numa instalação aberta, ela permite conferir também o caderno.
2. Preencha `ATLAS_PROBE_EMAIL` e `ATLAS_PROBE_PASSWORD` no `.env` da raiz, ou passe as duas no próprio comando.
3. Na raiz do projeto, instale o Chromium e rode a sonda, trocando a origem pelo endereço do seu Atlas, sem caminho, parâmetros ou senha:

   ```sh
   make install PART=chromium
   ATLAS_PROBE_ORIGIN=https://estudos.example.org make probe
   ```

   O primeiro comando baixa o Chromium usado nos testes. O segundo abre a biblioteca, escolhe um curso e uma aula e confere o texto. Com a conta de teste, ele também grava uma anotação na aula e a procura depois de recarregar o caderno.

A anotação fica num perfil temporário do navegador, apagado no fim, e a sincronização com a conta fica bloqueada: o caderno da conta de teste não recebe nada. Sem a conta de teste, numa instalação aberta, a sonda confere só a aula e marca o caderno como `skipped`. A sonda descobre pela rota da sessão se a instalação aceita visitantes. Uma instalação anterior às contas continua sendo conferida pelo caminho público.

Antes de abrir a aula, a sonda confere se a conta é de estudante e se não há segunda etapa pendente. A entrada e a saída acontecem no mesmo endereço. O cookie da sessão, o pequeno arquivo que mantém a pessoa conectada, fica só na memória. O navegador da sonda só pode fazer pedidos de leitura nos endereços permitidos.

| Resultado | Código de saída | O que significa |
| --- | --- | --- |
| `ok` | 0 | A aula passou e, com a conta de teste, a anotação também. |
| `disabled` | 0 | `ATLAS_PROBE_ORIGIN` está vazia. |
| `restricted` | 1 | A instalação exige login e a conta de teste não foi informada. |
| `failed` | 1 | Uma etapa ou a preparação falhou. Na entrada e na consulta da sessão, HTTP 408, 429 ou 5xx indica falha do serviço. Confira as etapas e as durações no relatório. |
| `configuration` | 2 | A origem é inválida, só uma das credenciais foi informada, a conta foi recusada ou pede segunda etapa. |

Num teste no seu computador, use uma origem local como `http://127.0.0.1:8787`. No GitHub Actions, a origem precisa ser HTTPS.

## Quero rodar as sondas a cada hora pelo GitHub

1. No repositório, abra **Settings → Secrets and variables → Actions → Variables** e crie a variável `ATLAS_PROBE_ORIGIN` com o endereço do site.
2. Para conferir o caderno, ou se o acervo for restrito, cadastre `ATLAS_PROBE_EMAIL` e `ATLAS_PROBE_PASSWORD` na aba **Secrets**. Use só a conta de teste.
3. Em **Actions → Disponibilidade do Atlas**, use **Run workflow** para conferir a primeira execução.

Depois disso, o GitHub roda as sondas uma vez por hora. Para desligar, remova a variável `ATLAS_PROBE_ORIGIN`. O resultado mostra só o estado das etapas, sem endereço, credenciais ou capturas de tela.

Cada execução guarda por 30 dias um pacote com dois arquivos:

| Arquivo | O que registra |
| --- | --- |
| `health.json` | Horário em UTC, duração de cada tentativa, status HTTP, estado do D1 e do R2 e o identificador da requisição, quando vier no formato UUID. Use esse identificador para achar o registro no Workers Logs. |
| `journey.json` | Quando a prontidão passa: a duração da entrada, da abertura da aula, da gravação no caderno e da saída. |

Uma verificação por hora pode não pegar quedas curtas que acontecem entre duas execuções.

| Verificação | Onde consultar |
| --- | --- |
| Agendamento e etapas da sonda | [Fluxo de disponibilidade](../../.github/workflows/monitor.yml) |
| Testes locais que simulam os avisos | [Verificação](verification.md) |
| Outros procedimentos de configuração e operação | [Índice dos guias](README.md) |
