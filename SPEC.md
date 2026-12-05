# Especificação do Atlas

## Execução

O Worker web é o ponto de entrada público. Ele entrega o HTML em português, hidrata a aplicação React e encaminha `/api/*` por um binding de serviço. O Worker Rust usa Axum para registrar métodos e caminhos, Tower para atender a requisição e o SDK da Cloudflare para D1 e R2. A saída de produção da API contém o módulo WebAssembly e o adaptador JavaScript gerado pelo compilador. [Roteamento do Worker](services/api/src/platform) · [Configuração web](services/web/wrangler.jsonc)

## Organização por responsabilidade

| Camada | Conteúdo |
| --- | --- |
| `services/api/src/features` | Catálogo e avaliações, mídia, edição, cofres e simulados |
| `services/api/src/platform` | Protocolo HTTP, rotas Axum, limites de entrada e primitivas de consulta |
| `services/web/src/application` | Composição do roteador e inicialização do cliente |
| `services/web/src/features` | Início, estudo, caderno, leitor offline, área editorial e simulados |
| `services/web/src/ui` | Navegação, componentes acessíveis, tipografia e estilos |
| `tests/http` e `tests/browser` | Comportamento integrado com armazenamento temporário e nos navegadores |

O índice dos módulos Rust é `mod.rs`, com `lib.rs` na raiz da crate. No TypeScript é `index.ts`. Cada grupo contém o índice e subdiretórios. Cada folha contém o índice e de um a quatro arquivos de implementação. O CI verifica essas regras e a separação entre imports, funções e métodos. [Convenções](AGENTS.md)

## Dados e contratos

As migrações criam as tabelas e as projeções públicas no D1. As questões e propostas de redação para estudantes passam pela conferência da transcrição. Os arquivos do catálogo são resolvidos pela API no R2. A carga inicial de desenvolvimento começa vazia. As massas sintéticas da suíte HTTP são inseridas exclusivamente em um estado temporário. [Migrações](services/api/migrations) · [Verificações dos contratos](tests/http)

| Endpoint | Contrato |
| --- | --- |
| `GET /api/health` | Disponibilidade da API e de seus bindings |
| `GET /api/catalog` | Instituições, assuntos, anos e contagens do acervo |
| `GET /api/lessons`, `/api/questions`, `/api/exams`, `/api/essays` | Listagens paginadas com filtros e leitura dos itens publicados |
| `GET /api/simulations` | Sorteio de até 60 questões objetivas elegíveis, com filtros opcionais `institution`, `subject` e `count`. Retorna as referências e suas revisões. |
| `GET /api/simulations/:id` | Enunciado, contexto, alternativas e arquivos necessários à leitura |
| `POST /api/simulations` | Recebe IDs, revisões e alternativas. Cada resultado identifica acerto, erro, omissão ou alteração editorial. |
| `PATCH /api/admin/questions/:id/hints` | Atualiza até duas pistas editoriais de uma questão com autenticação e proteção CSRF. |
| `GET /api/offline` e `/api/offline/:id` | Seleção de aulas elegíveis e seus pacotes de estudo com questões conferidas. |

Rotas, parâmetros e nomes de campos da API usam inglês. O corpo de `POST /api/simulations` usa `answers`, com `id`, `revision` e `choice` por questão. Para uma questão omitida, envie `choice: null`. Em `POST /api/assessments/:id`, a revisão da aferição vai em `version` e cada item de `answers` contém `id` e `choice`. As rotas de página continuam em português, por exemplo, `/questoes` consulta `/api/questions`. Aplicações que consumiam os antigos caminhos precisam usar os novos.

A área privada usa `/api/vaults` para criar o cofre, `/api/vaults/devices` para vincular aparelhos e `/api/sync/push` e `/api/sync/pull` para as alterações cifradas. Uma gravação usa os campos `vaultId`, `deviceId` e `records`. As coleções públicas aceitam paginação em `page` e `pageSize`. [Rotas do catálogo](services/api/src/platform/routes) · [Área editorial](services/api/src/platform/routes/editor) · [Estudo e sincronização](services/api/src/platform/routes/student)

O Worker web pode buscar até quatro recursos públicos durante a renderização de uma página de catálogo. Os dados da primeira resposta são reaproveitados na hidratação. O limite de 512 KiB por recurso e o prazo de três segundos preservam a navegação quando a API demora. Os arquivos de build com hash têm cache imutável.

O caderno do simulado usa questões com gabarito objetivo verificável. Referências reservadas a aferições ficam fora do sorteio. As versões por questão são opacas. Uma mudança de alternativa ou de gabarito durante a sessão invalida o item para pontuação. A API recebe a escolha do estudante quando ele encerra o simulado. As causas de erro são registros do caderno pessoal.

### Caderno e sincronização

O caderno usa IndexedDB no navegador. A frase de recuperação permite derivar as chaves e abrir o mesmo cofre em outro aparelho. O cliente usa HKDF e AES-GCM de 256 bits para os registros antes de enviá-los. A API verifica o acesso do aparelho e a revisão na gravação. A frase no formato `ATLAS1` continua válida. [Criptografia no navegador](services/web/src/features/personal/sync/cipher) · [Cofres no Worker](services/api/src/features/vault)

O estudante escolhe quais aulas baixar. O leitor confirma as mídias antes de gravar o pacote em uma transação IndexedDB. A remoção de um pacote preserva as tentativas já registradas no caderno. O service worker atende o leitor no escopo `/caderno/sem-rede`. [Leitor](services/web/src/features/offline) · [Service worker](services/web/offline)

### Área editorial

A sessão usa senha Argon2id e cookie de sessão. As escritas exigem origem correspondente e token CSRF. A edição de uma questão, aula, prova ou proposta usa sua revisão para detectar conflitos entre editores. Uma alteração do enunciado ou do gabarito exige nova conferência antes da exibição pública. O acervo pode ser transferido com os arquivos TAR.GZ da área editorial. O importador aceita os volumes com manifesto. Ao editar um registro importado, o painel preserva os blocos ricos omitidos na gravação. [API editorial](services/api/src/features/editor) · [Painel](services/web/src/features/admin)

## Operação

`make dev` compila os serviços, aplica as migrações locais e inicia o ambiente. `make serve` inicia os Workers já compilados. Use `PORT` para escolher a porta e `STATE` para escolher o diretório local de persistência. O WebAssembly da API é gerado em `services/api/build`. O Vite emite os arquivos públicos em `services/web/dist` e o Worker web em `services/web/build`.

Para preparar uma publicação, informe os nomes dos dois Workers em `ATLAS_API_WORKER` e `ATLAS_WEB_WORKER`, o identificador do D1 em `ATLAS_D1_ID` e o bucket R2 em `ATLAS_R2_BUCKET`. O Wrangler usa as credenciais Cloudflare do operador. O comando `make plan` empacota com `--dry-run`. `make migrate-remote` aplica migrações ao D1 escolhido. `make deploy` publica a API e depois o Worker web, com o binding apontando para o nome da API. Em uma instalação nova, o operador provisiona o banco e o bucket antes da publicação.

`make check` e `make test` executam as verificações do projeto. O auditor Rust consulta a base RustSec e o Bun verifica os arquivos `bun.lock` do site e dos testes. A suíte HTTP usa os Workers compilados, testa o banco vazio, carrega registros de teste no D1 e no R2 temporários e remove o estado ao terminar. [CI](.github/workflows/verify.yml) · [Referências técnicas](docs/references.md)
