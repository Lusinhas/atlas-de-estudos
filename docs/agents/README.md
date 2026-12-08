# Trabalhar no código do Atlas

Leia as três referências da raiz antes de editar. O primeiro arquivo estabelece as regras de trabalho. O segundo define o comportamento que as pessoas podem esperar. O terceiro mostra como os dois Workers, o banco, o armazenamento de arquivos e o navegador se relacionam.

- [Instruções para agentes](../../AGENTS.md)
- [Especificação do produto](../../SPEC.md)
- [Arquitetura](../../ARCHITECTURE.md)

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

Ao adicionar, mover ou remover um arquivo, atualize a folha correspondente na árvore. Registre o que o arquivo entrega aos consumidores. Se ele importa estilos, descreva sua posição na cascata. Se é um teste, indique o comportamento que ele protege. Execute `make check PART=docs` para detectar caminhos ausentes, duplicados ou desatualizados.

- [Índice da documentação](../README.md)
- [Como verificar uma alteração](../guides/verification.md)
