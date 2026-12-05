# Arquitetura do Atlas de Estudos

O estudante entra em um único domínio. O Worker do frontend entrega HTML com os títulos, os textos e os links da página. O navegador hidrata a interface para registrar respostas, abrir o caderno e editar materiais. O frontend consulta o Worker Rust por um binding de serviço. Os clientes usam `/api/*` no domínio público do frontend.

```text
Navegador ── HTTPS ── Frontend ── binding API ── Backend Rust / Axum
    │                   │                              ├── DB   · Cloudflare D1
    │                   └── assets, fontes e arte      └── MEDIA · Cloudflare R2
    ├── IndexedDB · caderno e leituras
    └── Service Worker · leitor sem rede
```

## Onde fazer uma mudança

| Necessidade | Código responsável |
| --- | --- |
| Navegação, página inicial, busca ou painel editorial | [Frontend](services/frontend/src) |
| Markdown, matemática ou componentes compartilhados | [Conteúdo rico](services/frontend/src/ui/content) e [componentes](services/frontend/src/ui/elements) |
| Curso, leitura, exercícios e treino | [Estudo](services/frontend/src/features/study) |
| Provas, questões, correção e redação | [Prática](services/frontend/src/features/practice) |
| Anotações, revisão, leituras sem rede e aparelhos | [Caderno](services/frontend/src/features/notebook) |
| Consultas públicas e validação das respostas de simulado | [Funcionalidades do backend](services/backend/src/features) |
| HTTP, persistência e respostas de erro | [Infraestrutura do backend](services/backend/src/platform) |
| Sessões editoriais, importação e sincronização | [Contas](services/backend/src/features/account), [editor](services/backend/src/features/editor), [arquivo](services/backend/src/features/archive) e [cofres](services/backend/src/features/vault) |
| Desenvolvimento local e publicação dos Workers | [Comandos do Bun](scripts) |

Cada serviço tem seu manifesto e lockfile. No frontend, `application/` compõe a aplicação no Worker e no navegador, `features/` reúne os fluxos de estudo e `ui/` reúne a apresentação compartilhada. No backend, `features/` concentra as regras do produto, `platform/` concentra a infraestrutura comum e `migrations/` evolui o esquema persistido.

## Persistência e consultas

O D1 guarda o acervo, as relações entre cursos, provas e questões, as contas editoriais e os registros cifrados de sincronização. O R2 guarda os arquivos de mídia. As migrações preservam as tabelas e os identificadores do acervo existente. Os testes de integração semeiam um banco temporário.

A consulta de um curso combina os módulos, os vínculos editoriais e a ordem de estudo. Projeta os campos dos cartões e carrega o texto integral no detalhe da aula. Os sete grupos de filtros do banco consultam uma única seleção de questões verificadas. Os gatilhos atualizam os índices de busca quando mudam os campos pesquisáveis.

O navegador usa IndexedDB para o caderno e a leitura offline. Um Service Worker com escopo restrito ao caminho do leitor offline prepara os recursos que a leitura precisa acessar sem conexão. O build com Bun distribui o JavaScript por seção. O HTML antecipa módulos via `modulepreload`, e arquivos com hash no nome podem usar cache imutável.

## Fronteiras de acesso

A API editorial verifica as sessões e a expiração no backend. O servidor armazena o hash da senha e verifica a origem e o token CSRF nas gravações do navegador. Os registros sujeitos a edição concorrente usam revisões para detectar alterações.

A chave AES-GCM e a credencial de acesso ao cofre são derivadas no navegador a partir da frase de sincronização. O serviço persiste os registros cifrados e controla o acesso por cofre e aparelho. A interface oferece ao titular uma ação explícita para revelar a frase.

A configuração de publicação fica em `scripts/release/`. O Worker do frontend recebe o tráfego público e usa o binding `API` para chegar ao backend. Use o runtime local de Workers para desenvolver ou testar os dois serviços. Veja os comandos e permissões de publicação e recuperação. [Operação](docs/operations.md) · [Verificação](docs/verification.md)

## Referências de implementação

| Referência | Decisão relacionada |
| --- | --- |
| [Axum, mantido pelo projeto Tokio](https://github.com/tokio-rs/axum) | Rotas por domínio e estado da aplicação nas fronteiras HTTP. |
| [Workers Rust SDK da Cloudflare](https://github.com/cloudflare/workers-rs) | Execução da API em WebAssembly e acesso aos bindings D1 e R2. |
| [Cloudflare Service Bindings](https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/) | Comunicação interna entre o frontend e o backend. |
| [Índices no D1](https://developers.cloudflare.com/d1/best-practices/use-indexes/) e [índices parciais no SQLite](https://www.sqlite.org/partialindex.html) | Índices restritos a publicações verificadas e inspeção das consultas com `EXPLAIN QUERY PLAN`. |
| [React DOM Server](https://react.dev/reference/react-dom/server) | HTML inicial com conteúdo antes da hidratação. |
| [web.dev sobre movimento reduzido](https://web.dev/articles/prefers-reduced-motion) | Respeito à preferência de movimento do sistema. |
