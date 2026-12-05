# Referência HTTP da API

O Worker do frontend encaminha as requisições em `/api/` ao Worker do backend. Use o mesmo
endereço que serve o site. No ambiente local iniciado com `make dev`, o
endereço padrão é `http://127.0.0.1:8787`. Os caminhos e nomes de campos da API
usam inglês. Slugs do acervo, como `matematica`, e caminhos de página, como
`/questoes`, seguem a nomenclatura do site.

## Primeiras consultas

Os comandos abaixo funcionam com as migrações aplicadas e o acervo vazio.

```sh
base=http://127.0.0.1:8787

curl -fsS "$base/api/health"
curl -fsS "$base/api/catalog"
curl -fsS "$base/api/questions?page=1&pageSize=5&subjects=fracoes"
curl -fsS "$base/api/search?search=fracoes&limit=5"
```

- `GET /api/health` informa `status`, `time`, `version` e `services`. Com
  D1 acessível e R2 configurado, retorna 200 com `status: "ok"`. Se algum
  binding falhar nessa verificação, retorna 503 com `status: "degraded"`.
- `GET /api/catalog` devolve `institutions`, `areas`, `subjects`, `years` e
  `totals`. `GET /api/institutions` fornece a lista curta em `items`, com
  `slug` e `shortName`. `GET /api/dashboard` reúne contagens, recomendações do
  dia e referências ao material disponível para estudo.
- A consulta paginada de questões retorna `items: []` e `total: 0` quando
  nenhum registro corresponde aos filtros. A busca retorna `query` e as listas
  `questions`, `lessons`, `strategies` e `essays`. Informe entre 2 e 160
  caracteres em `search`. O `limit` é por lista e aceita de 1 a 20, com padrão
  de 12 quando omitido ou inválido.

## Catálogo e leitura

As listagens paginadas retornam `items`, `total`, `page` e `pageSize`.
`page` aceita de 1 a 10.000 e começa em 1. `pageSize` aceita de 1 a 100, com
padrão de 24. Valores fora dos limites retornam 400. Os filtros de múltipla
seleção, como `years` e `institutions`, aceitam valores separados por vírgulas
ou a repetição do parâmetro.

| Consulta | Uso |
| --- | --- |
| `GET /api/questions` | Filtrar por `search`, `institutions`, `years`, `phases`, `difficulties`, `kinds`, `areas`, `subjects` ou `subject` e `hasSolution=true`. A resposta inclui `facets`. Use `sort=oldest` ou `sort=difficulty` para mudar a ordenação padrão. |
| `GET /api/questions/{id}` | Abrir enunciado, contexto, alternativas, pistas e resolução disponíveis. Use `examId` para obter o contexto e a sequência da questão em um caderno específico. |
| `GET /api/exams` e `GET /api/exams/{id}` | Filtrar provas por `search`, `institutions`, `years`, `kinds` e `phases`. O detalhe devolve `exam` e `questions`, com paginação das questões. |
| `GET /api/lessons` e `GET /api/strategies` | Filtrar por `search`, `course`, `areas` e `kinds`. A resposta inclui `facets`. Abra um item por `/{id}` ou `/{course}/{slug}` abaixo da coleção. |
| `GET /api/courses/{slug}` | Obter o curso, suas etapas e as aulas complementares em `course`, `stages` e `complements`. |
| `GET /api/essays`, `GET /api/models` e `GET /api/repertoires` | Consultar propostas, modelos e repertórios. As três coleções aceitam `search` e leitura por `/{id}`. `GET /api/essay-library` reúne contagens e itens recentes. |

Uma questão ou proposta com transcrição em conferência pode retornar
`409 TRANSCRIPTION_PENDING` no detalhe. IDs ausentes retornam 404. A mídia
publicada fica em `GET /api/assets/{key}`, com suporte a `HEAD`, `Range` e
requisições condicionais. Use a URL retornada no campo `url` do arquivo. Um
intervalo válido retorna 206 e um intervalo indisponível retorna 416.

## Treino, revisão e aferições

`GET /api/training` lista as trilhas em `items`. O detalhe
`GET /api/training/{id}` devolve a trilha e suas etapas. Para uma sequência de
treino surpresa, use `GET /api/surprise-training/{course}`.

`GET /api/reviews` devolve grupos de revisão em `items`, cada um com `skill`,
`title` e até 12 questões elegíveis. Use `questionId` para consultar uma questão
específica. `GET /api/offline` lista aulas com pacote disponível e
`GET /api/offline/{id}` entrega a aula e suas cinco questões conferidas.

Para conferir o aprendizado de uma aula, abra `GET /api/assessments/{id}` e
guarde `version` e os identificadores dos três `items`. Envie ao mesmo
endereço, por `POST`, um JSON com `version` e `answers`. Cada resposta contém
`id` e `choice`. O limite do corpo é de 4 KiB.

A correção devolve `lessonId`, `version`, `correct`, `total`, `passed` e o
resultado de cada item. Com pelo menos dois acertos, inclui o gabarito e as
explicações disponíveis. Se a aferição for alterada entre a leitura e o envio,
a API retorna `409 ASSESSMENT_CHANGED`. Abra o formulário novamente antes de
reenviar.

## Simulados

1. Sorteie em `GET /api/simulations?count=10`. Os filtros `institution` e
   `subject` são opcionais e recebem slugs. `count` aceita de 1 a 60. A
   resposta pode trazer menos itens se o acervo elegível for menor.
2. Guarde `id` e `revision` de cada item. Busque enunciado, contexto,
   alternativas e mídia em `GET /api/simulations/{id}`. O gabarito é
   entregue na correção.
3. Envie `POST /api/simulations` com `answers`, cada uma contendo `id`,
   `revision` e `choice`. Envie `choice: null` para omitir uma resposta.
   São aceitas de 1 a 60 respostas com IDs distintos em um corpo de até
   20.000 bytes.

Use os valores de `id` e `revision` retornados pelo sorteio ao montar o
corpo do `POST /api/simulations`:

```json
{
  "answers": [
    {"id": "<id do item>", "revision": "<revision do item>", "choice": "A"}
  ]
}
```

O resultado inclui os totais `correct`, `incorrect`, `omitted` e `changed`.
Em `items`, o campo `status` identifica o resultado de cada questão. Se a
revisão enviada deixar de corresponder ao conteúdo elegível, o item recebe
`changed`.

## Área editorial

`POST /api/admin/login` recebe `username` e `password` em JSON, com o cabeçalho
`Origin` da própria aplicação. A resposta inclui `admin`, `expiresAt` e
`csrfToken`, além dos cookies de sessão. A sessão dura oito horas. Tentativas de login acima do limite retornam
`429 RATE_LIMIT`.
`GET /api/admin/me` consulta a sessão e `POST /api/admin/logout` a revoga.
Envie o cookie da sessão nos endpoints editoriais. Nas operações de escrita,
envie também `Origin` e `X-CSRF-Token`. Para trocar a senha, envie `currentPassword` e `newPassword` a `POST /api/admin/password`. A resposta inicia uma nova sessão e revoga a anterior.

- Para editar questões, aulas, provas ou propostas, use as coleções
  `/api/admin/questions`, `/api/admin/lessons`, `/api/admin/exams` e
  `/api/admin/essays`. `POST` na coleção cria um registro e retorna 201.
  `GET /{id}` carrega o registro. `PUT /{id}` recebe os campos alterados
  e a `revision` lida no detalhe. Se a revisão estiver desatualizada, retorne
  ao detalhe para conciliar a alteração após o 409. A escrita aceita até
  96 KiB de JSON. Use `DELETE /{id}` para remover um registro. Um vínculo que impede a exclusão resulta em 409.
- Listagens editoriais aceitam `page`, `pageSize` e `search` e incluem
  `pageCount`. O padrão é 25 itens, com máximo de 100 por página. Consulte
  `GET /api/admin/institutions` e `GET /api/admin/modules` para preencher os
  vínculos de provas e aulas.
- Para atualizar pistas, use `PATCH /api/admin/questions/{id}/hints` com
  `{"hints":["Pista 1","Pista 2"]}`. Cada pista aceita até 500 caracteres.
  Uma lista vazia limpa as pistas.
- Em `POST /api/admin/assets`, envie `file` por `multipart/form-data`. Para uma imagem PNG, JPEG ou WebP, a API pode gerar uma chave. Use `key` para indicar a chave pública e `alt` para a descrição. O envio aceita até 8 MiB. Use `PUT /api/admin/assets/{id}` com a revisão lida no detalhe para editar descrição, legenda ou crédito.
- Para transferir o acervo, consulte `GET /api/admin/export/plan` com
  `types=exams,questions,assets` ou omita `types` para todas as seções.
  Use as URLs em `parts[].url` para baixar os volumes TAR.GZ. Um 409 nessas
  URLs pede um novo plano. Para restaurar, envie um volume por vez no campo
  `file` de `POST /api/admin/import`, como `multipart/form-data`. O corpo
  aceita até 24 MiB e o conteúdo descomprimido, até 32 MiB.

## Cofre e sincronização

O navegador cifra o caderno antes de enviá-lo. `POST /api/vaults` recebe
`vaultId`, `authHash` e `device` com `id`, `name` e `platform` opcional.
O campo `authHash` contém o SHA-256 do token em hexadecimal minúsculo.
Consultas e alterações de um cofre existente usam `vaultId` na query e
`Authorization: Bearer <token>`. A frase de recuperação permanece no
navegador.

- `POST /api/vaults/authenticate` e `GET /api/vaults/me` consultam o estado do
  cofre, incluindo `devices` e `lastSyncAt`. `POST /api/vaults/devices` vincula
  um aparelho com `vaultId` e `device`. A remoção do vínculo usa
  `DELETE /api/vaults/devices/{id}`. `DELETE /api/vaults/me` exclui o cofre.
- `POST /api/sync/push` recebe `vaultId`, `deviceId` e `records`. Cada
  registro inclui `collection`, `recordId`, `deviceId`, `version`, o
  `baseVersion` opcional, `updatedAt`, `deletedAt` para exclusões, `iv` e
  `ciphertext`. A resposta classifica as entradas em `applied`, `unchanged`
  e `conflicts`. Cada conflito inclui a versão armazenada em `server`.
- `GET /api/sync/pull` devolve `records`, `hasMore` e `nextCursor`.
  Envie `nextCursor` no parâmetro `cursor` ao continuar a leitura. A página
  tem até 100 registros, mesmo quando `limit` pede mais, e pode ser menor
  pelo tamanho dos registros cifrados. Se informado, `limit` aceita um
  inteiro entre 1 e 1.000.
- O envio aceita até 500 registros em 1.500.000 bytes de JSON, com até 200.000
  caracteres de `ciphertext` por registro. Se a API retornar 413 ao montar
  os conflitos, divida o envio em lotes menores. Algumas gravações podem
  já ter sido aplicadas. O retorno `unchanged` identifica uma repetição
  idêntica. Um aparelho desvinculado recebe `403 DEVICE_REVOKED` no envio.
  Um cofre excluído retorna `410 VAULT_GONE` após autenticação válida.

## Erros e cabeçalhos

Um erro JSON traz `error.code`, `error.message` e `error.requestId`, que
também aparece no cabeçalho `X-Request-Id`. Trate o código estável e use a
mensagem para apresentação. Por exemplo, `GET /api/questions?pageSize=101`
retorna 400 com este formato:

```json
{
  "error": {
    "code": "INVALID_INPUT",
    "message": "Informe uma página válida.",
    "requestId": "<identificador da requisição>"
  }
}
```

| HTTP | Significado no fluxo |
| --- | --- |
| 400 | Corpo, filtro ou paginação inválidos. |
| 401 ou 403 | Credenciais ausentes ou inválidas, origem ou CSRF recusados, ou aparelho desvinculado. |
| 404 ou 405 | Caminho ou registro indisponível, ou método incompatível. O 405 informa os métodos aceitos em `Allow`. |
| 409 | Revisão desatualizada, vínculo em conflito ou transcrição em conferência. |
| 413 | Corpo ou volume acima do limite, ou conflitos de sincronização grandes demais para uma resposta. |

As respostas JSON usam `Cache-Control: no-store` por padrão. A mídia pode
definir cache próprio. Os caminhos são exatos. Por exemplo, `/api/lessons`
é o caminho da listagem e `/api/lessons/` retorna 404.

[Registradores Axum](../services/backend/src/platform/routes) ·
[Testes HTTP](../tests/http) · [Especificação](../SPEC.md)
