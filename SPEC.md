# Arquitetura do Atlas de Estudos

O Atlas tem um único endereço para o navegador. O Worker web renderiza a interface React e encaminha as chamadas de `/api` para o Worker Rust pelo binding `API`. O roteador Axum associa cada método e caminho a um handler. Os dados do acervo ficam no D1 e o conteúdo dos arquivos, no R2.

```mermaid
flowchart LR
    browser["Navegador"] --> web["Worker web · React"]
    browser --> local["IndexedDB · caderno e aulas baixadas"]
    web -->|ASSETS| files["HTML, fontes, estilos e bundles"]
    web -->|API| api["Worker da API · Rust e Axum"]
    api -->|DB| d1["D1 · catálogo, sessões e registros de sincronização"]
    api -->|MEDIA| r2["R2 · arquivos do acervo"]
```

## Da página à resposta

1. Ao abrir `/questoes`, o Worker web reconhece a rota e renderiza a página a partir do template. Para páginas de catálogo, ele pode buscar até quatro recursos públicos em paralelo. Cada resposta tem limite de 512 KiB e prazo de três segundos. O HTML inclui os dados obtidos para o navegador reaproveitá-los na hidratação. [Renderização e pré-carregamento](services/web/worker)
2. Ao consultar `/api/questions`, o Worker web repassa a requisição à API. O Worker Rust usa Tower para executar o roteador Axum. O handler valida os parâmetros e chama o módulo que consulta a projeção pública no D1. Os endereços das páginas estão em português. As rotas, os parâmetros e os campos JSON da API estão em inglês. [Entrada Rust](services/api/src/lib.rs) · [Rotas HTTP](services/api/src/platform/routes) · [Referência da API](docs/api.md)
3. Fontes, estilos e scripts vêm do binding `ASSETS`. Arquivos com hash em `/assets/` recebem cache imutável de um ano. Para uma mídia do acervo, a API confere a referência no catálogo antes de buscar o objeto no R2. [Entrega de estáticos](services/web/worker/delivery.ts) · [Leitura de mídia](services/api/src/features/media/reading)

## Onde alterar o código

| Responsabilidade | Ponto de entrada |
| --- | --- |
| Registrar telas, navegação e componentes compartilhados | [Roteador web](services/web/src/application/router) · [Interface](services/web/src/ui) |
| Implementar uma interação de estudo, caderno ou edição | [Funcionalidades web](services/web/src/features) |
| Mudar o HTML inicial ou a entrega de páginas | [Template](services/web/templates/index.html) · [Worker web](services/web/worker) |
| Mudar uma rota, extração de parâmetros ou resposta HTTP | [Rotas por área](services/api/src/platform/routes) · [Adaptador HTTP](services/api/src/platform/http) |
| Mudar uma regra do catálogo, do editor, de mídia, de cofre ou de simulado | [Funcionalidades da API](services/api/src/features) |
| Evoluir o esquema, as projeções públicas ou os gatilhos do banco | [Migrações SQL](services/api/migrations) |

Os serviços têm manifestos e lockfiles próprios. O Makefile da raiz coordena a compilação e os testes. Consulte as convenções antes de criar ou mover módulos. [Makefile](Makefile) · [Convenções](AGENTS.md)

## Acervo e área editorial

A instalação local aplica as migrações a um banco vazio. O editor cadastra o material no painel ou importa uma exportação do Atlas. Questões e propostas de redação passam pela conferência da transcrição antes de aparecerem para o estudante. Se o editor alterar o enunciado, as alternativas ou o gabarito de uma questão já conferida, ela volta à revisão. [Painel](services/web/src/features/admin) · [Fluxo de revisão testado](tests/http/editor/review.ts)

A senha editorial é verificada com Argon2id. O navegador recebe um cookie de sessão `HttpOnly`. As escritas autenticadas conferem a origem e o token CSRF. A revisão enviada ao salvar detecta edições concorrentes. A exportação do acervo usa volumes TAR.GZ com manifesto. Ao editar material importado, o painel preserva os blocos ricos que o formulário omite. [Sessões](services/api/src/features/editor/auth) · [Formato de transferência](services/api/src/features/editor/archive) · [Testes de edição](tests/http/editor)

## O que cada fluxo de estudo guarda

| Fluxo | Persistência e comportamento |
| --- | --- |
| **Caderno pessoal** | Anotações, respostas, causas de erro e rascunhos ficam em IndexedDB, no navegador. O caderno pode ser usado antes de conectar um aparelho ao cofre. [Caderno](services/web/src/features/personal) |
| **Sincronização** | A frase de recuperação permite ao navegador derivar uma chave com HKDF e cifrar os registros com AES-GCM de 256 bits. O cliente gera frases `ATLAS1` e aceita `ATLAS1` e `ATLAS2`. A API verifica a autorização do aparelho e a revisão de cada registro na gravação. O servidor conserva os registros cifrados e os metadados necessários à sincronização. [Cifra no cliente](services/web/src/features/personal/sync/cipher) · [Cofre na API](services/api/src/features/vault) |
| **Aula sem rede** | A API seleciona aulas publicadas com cinco questões elegíveis e resoluções. O leitor baixa as mídias e grava o pacote em IndexedDB. O service worker atende o leitor em `/caderno/sem-rede`. Remover o pacote preserva as tentativas no caderno. [Seleção das aulas](services/api/src/features/catalog/training/offline.rs) · [Leitor](services/web/src/features/offline) · [Service worker](services/web/offline) |
| **Simulado por banca** | O sorteio admite até 60 questões objetivas com gabarito verificável e exclui as reservadas às aferições. A sessão sobrevive a uma recarga na mesma aba. Na correção, o cliente envia as escolhas e a revisão de cada questão. A API distingue acerto, erro, omissão e item alterado. [Seleção e correção](services/api/src/features/simulation) · [Sessão no navegador](services/web/src/features/simulation) |

## Como verificar

A suíte HTTP inicia os Workers compilados com um D1 e um R2 locais. Ela começa pelo acervo vazio, carrega dados temporários e verifica a publicação, os controles de acesso e os contratos de leitura e escrita. O Playwright navega pelo site com perfis de desktop e celular. [Testes HTTP](tests/http) · [Testes de navegador](tests/browser)

Para reproduzir as verificações, diagnosticar um Worker ou publicar uma versão, siga o guia de operação. Os comandos partem da raiz e usam os mesmos alvos do CI. [Guia de operação](docs/operations.md) · [Workflow do GitHub](.github/workflows/verify.yml) · [Referências de implementação](docs/references.md)
