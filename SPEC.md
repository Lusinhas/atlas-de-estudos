# Arquitetura do Atlas de Estudos

O Atlas tem um único endereço para o navegador. O Worker do frontend renderiza a interface React e encaminha as chamadas de `/api` para o Worker do backend pelo binding `API`. O roteador Axum associa cada método e caminho a um handler. Os dados do acervo ficam no D1 e o conteúdo dos arquivos, no R2.

```mermaid
flowchart LR
    browser["Navegador"] --> frontend["Worker do frontend · React"]
    browser --> local["IndexedDB · caderno e aulas baixadas"]
    frontend -->|ASSETS| files["HTML, fontes, estilos e bundles"]
    frontend -->|API| backend["Worker do backend · Rust e Axum"]
    backend -->|DB| d1["D1 · catálogo, sessões e registros de sincronização"]
    backend -->|MEDIA| r2["R2 · arquivos do acervo"]
```

## Da página à resposta

1. Ao abrir `/questoes`, o React Router executa o carregador da rota no Worker e renderiza o HTML com os dados do catálogo. O navegador hidrata os controles e pode navegar para outra página sem recarregar todo o documento. O transporte converte os dados da API Rust nos modelos de apresentação compartilhados pelo servidor e pelo navegador. [Rotas](services/frontend/app/routes.ts) · [Renderização](services/frontend/app/entry.server.tsx) · [Transporte](packages/transport/src)
2. Ao consultar `/api/questions`, o Worker do frontend repassa a requisição ao backend. O Worker do backend usa Tower para executar o roteador Axum. O handler valida os parâmetros e chama o módulo que consulta a projeção pública no D1. Os endereços das páginas estão em português. As rotas, os parâmetros e os campos JSON da API estão em inglês. [Entrada Rust](services/backend/src/lib.rs) · [Rotas HTTP](services/backend/src/platform/routes) · [Referência da API](docs/api.md)
3. Fontes, estilos e scripts vêm do binding `ASSETS`. Arquivos com hash em `/assets/` recebem cache imutável de um ano. Para uma mídia do acervo, a API confere a referência no catálogo antes de buscar o objeto no R2. [Entrega de estáticos](services/frontend/worker/delivery.ts) · [Leitura de mídia](services/backend/src/features/media/reading)

## Onde alterar o código

| Responsabilidade | Ponto de entrada |
| --- | --- |
| Registrar telas, navegação e componentes compartilhados | [Roteador do frontend](services/frontend/app/routes.ts) · [Interface](services/frontend/src/ui) |
| Implementar uma interação de estudo, caderno ou edição | [Funcionalidades do frontend](services/frontend/src/features) |
| Mudar o HTML inicial ou a entrega de páginas | [Documento da aplicação](services/frontend/app/root.tsx) · [Worker do frontend](services/frontend/worker) |
| Mudar uma rota, extração de parâmetros ou resposta HTTP | [Rotas por área](services/backend/src/platform/routes) · [Adaptador HTTP](services/backend/src/platform/http) |
| Mudar uma regra do catálogo, do editor, de mídia, de cofre ou de simulado | [Funcionalidades do backend](services/backend/src/features) |
| Evoluir o esquema, as projeções públicas ou os gatilhos do banco | [Migrações SQL](services/backend/migrations) |

Os serviços têm manifestos e lockfiles próprios. O workspace Bun em `packages/` reúne contratos e criptografia em `core`, acesso à API em `transport`, persistência pessoal em `notebook` e intercâmbio editorial em `authoring`. O Makefile da raiz coordena a compilação e os testes. Consulte as convenções antes de criar ou mover módulos. [Makefile](Makefile) · [Convenções](AGENTS.md)

## Acervo e área editorial

A instalação local aplica as migrações a um banco vazio. O editor cadastra o material no painel ou importa uma exportação do Atlas. Questões e propostas de redação passam pela conferência da transcrição antes de aparecerem para o estudante. Se o editor alterar o enunciado, as alternativas ou o gabarito de uma questão já conferida, ela volta à revisão. [Painel](services/frontend/src/features/editor) · [Fluxo de revisão testado](tests/http/editor/review.ts)

A senha editorial é verificada com Argon2id. O navegador recebe um cookie de sessão `HttpOnly`. As escritas autenticadas conferem a origem e o token CSRF. A revisão enviada ao salvar detecta edições concorrentes. A exportação do acervo usa volumes TAR.GZ com manifesto. O editor aceita documentos estruturados nas questões, aulas e propostas. [Sessões](services/backend/src/features/editor/auth) · [Formato de transferência](services/backend/src/features/editor/archive) · [Testes de edição](tests/http/editor)

## O que cada fluxo de estudo guarda

| Fluxo | Persistência e comportamento |
| --- | --- |
| **Caderno pessoal** | Anotações, respostas, causas de erro e rascunhos ficam em IndexedDB, no navegador. O caderno pode ser usado antes de conectar um aparelho ao cofre. [Caderno](services/frontend/src/features/personal) |
| **Sincronização** | A frase de recuperação permite ao navegador derivar uma chave com HKDF e cifrar os registros com AES-GCM de 256 bits. O cliente gera frases `ATLAS1` e aceita `ATLAS1` e `ATLAS2`. A API verifica a autorização do aparelho e a revisão de cada registro na gravação. O servidor conserva os registros cifrados e os metadados necessários à sincronização. [Cifra no cliente](packages/core/src/vault) · [Serviço de cofre no backend](services/backend/src/features/vault) |
| **Aula sem rede** | A API seleciona aulas publicadas com cinco questões elegíveis e resoluções. O leitor baixa as mídias e grava o pacote em IndexedDB. O leitor instalado atende o endereço de leitura no escopo de `/caderno`. Remover o pacote preserva as tentativas no caderno. [Seleção das aulas](services/backend/src/features/catalog/training/study/offline.rs) · [Leitor](services/frontend/src/features/offline) · [Service worker](services/frontend/src/features/offline/worker) |
| **Simulado por banca** | O sorteio admite até 60 questões objetivas com gabarito verificável e exclui as reservadas às aferições. A sessão sobrevive a uma recarga na mesma aba. Na correção, o cliente envia as escolhas e a revisão de cada questão. A API distingue acerto, erro, omissão e item alterado. [Seleção e correção](services/backend/src/features/simulation) · [Sessão no navegador](services/frontend/src/features/practice/simulation) |

## Como verificar

A suíte HTTP inicia os Workers compilados com um D1 e um R2 locais. Ela começa pelo acervo vazio, carrega dados temporários e verifica a publicação, os controles de acesso e os contratos de leitura e escrita. O Playwright navega pelo site com perfis de desktop e celular. [Testes HTTP](tests/http) · [Testes de navegador](tests/browser) · [Comparação visual](docs/parity.md)

Para reproduzir as verificações, diagnosticar um Worker ou publicar uma versão, siga o guia de operação. Os comandos partem da raiz e usam os mesmos alvos do CI. [Guia de operação](docs/operations.md) · [Workflow do GitHub](.github/workflows/verify.yml) · [Referências de implementação](docs/references.md)
