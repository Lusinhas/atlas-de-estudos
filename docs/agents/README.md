# Trabalhar no código do Atlas

Leia as três referências da raiz antes de editar. As [instruções para agentes](../../AGENTS.md) estabelecem as regras de trabalho, estrutura, testes e entrega. A [especificação do produto](../../SPEC.md) define o comportamento, os contratos e os limites que as pessoas podem esperar. A [arquitetura](../../ARCHITECTURE.md) mostra como os dois Workers, o banco, o armazenamento de arquivos e o navegador se relacionam.

## Encontrar o ponto da mudança

| Preciso entender… | Onde começar |
| --- | --- |
| O caminho completo de uma ação, da tela aos dados e aos testes | [Recursos da plataforma](features.md) |
| Navegação, estudo, prática, caderno e edição no cliente e no servidor | [Árvore do frontend](frontend.md) |
| Tipografia, layout, movimento e variações por tamanho de tela | [Folhas de estilo](styles.md) |
| Geração de assets, compilação e testes próprios do frontend | [Ferramentas do frontend](frontend-tools.md) |
| Autorização do acervo, contas e sessões pendentes de segundo fator | [Acesso de estudantes](students.md) |
| Rotas Axum, domínio, consultas D1, mídias R2, migrações e suítes Rust | [Árvore do backend](backend.md) |
| Jornadas de navegador, comparações visuais e serviços usados pelos testes | [Suíte de sistema](tests.md) |
| Comandos da raiz, GitHub Actions, alertas e publicação dos Workers | [Ferramentas do repositório](repository.md) |

## Manter a árvore anotada

Cada arquivo versionado em `.github/`, `scripts/`, `services/` e `tests/` tem exatamente uma folha numa das páginas da tabela acima.

- Ao adicionar, mover ou remover um arquivo, crie, mova ou apague a folha correspondente na mesma mudança.
- Escreva a folha como um item de lista numa só linha: um link cujo texto é o nome do arquivo e cujo destino é o caminho relativo a `docs/agents/`, seguido de um travessão (—) e da descrição. Copie o formato das folhas vizinhas.
- Na descrição, registre o que o arquivo entrega aos consumidores. Numa folha de estilo, descreva também sua posição na cascata. Num teste, indique o comportamento que ele protege.
- Quando o caminho de uma ação mudar, revise também seu percurso em [Recursos da plataforma](features.md).
- Rode `make check PART=docs`. Ele aponta arquivos sem folha, folhas duplicadas ou com caminho desatualizado e links relativos quebrados nestas páginas.

- [Índice da documentação](../README.md)
- [Como verificar uma alteração](../guides/verification.md)
