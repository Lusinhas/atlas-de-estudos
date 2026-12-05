# Atlas de Estudos

O Atlas reúne aulas, questões comentadas, provas e propostas de redação para quem estuda para vestibulares brasileiros. O estudante pode abrir uma questão no contexto da prova original, registrar a resposta no caderno e retomá-la em uma revisão. O caderno fica no navegador e pode ser sincronizado entre aparelhos por uma frase de recuperação.

[Executar localmente](#executar-localmente) · [Arquitetura](#arquitetura) · [Verificações](#verificações) · [Especificação](./SPEC.md)

## Executar localmente

Você vai precisar do Git, do **Node.js 24** e do **Bun 1.4.5**. Depois de instalar o Node.js, você pode obter a versão usada pelo projeto com `npm install --global bun@1.4.5`. Confira com `node --version` e `bun --version`. [Instalar Node.js](https://nodejs.org/pt-br/download) · [Outras formas de instalar o Bun](https://bun.com/docs/installation)

Se ainda precisa baixar o projeto, abra o terminal e execute

```sh
git clone https://github.com/Lusinhas/atlas-de-estudos.git
cd atlas-de-estudos
```

Dentro da pasta do projeto, prepare o ambiente e abra o Atlas

```sh
bun run setup
bun run dev
```

Abra **[localhost:5173](http://localhost:5173)** no navegador. O primeiro comando instala as dependências, aplica as migrações locais e cadastra oito instituições. O segundo inicia o site e a API juntos. Use **Ctrl+C** no terminal para encerrar. Nas próximas vezes, basta executar `bun run dev`. O ambiente local funciona sem credenciais da Cloudflare.

**Para trabalhar com um acervo**, execute `bun run admin:create:d1:local` em outro terminal, na mesma pasta. Escolha um usuário e uma senha de pelo menos 12 caracteres. Entre com essa conta em [localhost:5173/admin](http://localhost:5173/admin) e importe o pacote editorial. As questões e provas exibidas dependem do conteúdo importado.

**Para atualizar uma instalação local**, execute `bun run setup` novamente após baixar a nova versão. O comando instala as dependências da versão e aplica as migrações pendentes ao banco existente.

Para conferir a instalação pelo terminal, consulte a saúde da API e a lista de instituições.

```sh
curl -fsS http://localhost:5173/api/saude
curl -fsS http://localhost:5173/api/instituicoes
```

A primeira resposta deve trazer `status: "ok"`, `database: "up"` e `storage: "configured"`. Na segunda, procure a instituição `enem`.

## Arquitetura

```mermaid
flowchart LR
  Browser["Navegador do estudante"] --> Web["Worker web · React Router"]
  Browser <--> Notebook[("Caderno local · IndexedDB")]
  Web -->|"binding API"| API["Worker da API"]
  API --> D1[("D1 · catálogo e sincronização")]
  API --> R2[("R2 · arquivos do acervo")]
```

O Worker web renderiza as páginas e encaminha as requisições de `/api/` ao Worker da API. O caderno registra o trabalho no aparelho. Quando o estudante ativa a sincronização, o navegador cifra os registros antes de enviá-los.

| Onde trabalhar                                                      | Responsabilidade                                                   |
| ------------------------------------------------------------------- | ------------------------------------------------------------------ |
| [services/web](./services/web)                                      | Rotas, componentes, renderização no servidor e leitura offline     |
| [services/api](./services/api)                                      | Catálogo, área editorial, arquivos e sincronização                 |
| [core](./packages/core) e [transport](./packages/transport)         | Contratos de dados, notação e clientes da API                      |
| [database](./packages/database) e [storage](./packages/storage)     | Esquema, migrações, consultas e acesso aos objetos no R2           |
| [notebook](./packages/notebook) e [authoring](./packages/authoring) | Persistência no navegador, sincronização e edição de conteúdo      |
| [scripts](./scripts) e [tests](./tests)                             | Extração de provas, publicação e verificações entre os componentes |

## Verificações

Antes de enviar uma mudança, execute **`bun run check`** na raiz. O comando verifica a estrutura, a formatação, os tipos e os testes das bibliotecas, dos serviços e dos scripts. Para investigar uma etapa específica ou executar os testes de navegador, use os comandos abaixo.

| Comando                                      | O que verifica                                                                    |
| -------------------------------------------- | --------------------------------------------------------------------------------- |
| `bun run check:tree` e `bun run check:space` | Convenções de estrutura e legibilidade                                            |
| `bun run lint` e `bun run typecheck`         | Regras do Biome e tipos em todos os pacotes                                       |
| `bun run audit:high`                         | Avisos de segurança de gravidade alta ou crítica nas três árvores de dependências |
| `bun run test`                               | Bibliotecas, serviços, operações editoriais e scripts de publicação               |
| `bun run test:system`                        | Build dos Workers e integração de HTML, API, D1 e R2 no runtime local             |
| `bun run test:e2e`                           | Fluxos de estudo e edição em Chromium, nos perfis desktop e celular               |

Antes do primeiro teste de navegador, execute `bunx playwright install --only-shell chromium`. Em Linux, a opção adicional `--with-deps` instala as bibliotecas de sistema necessárias. Os testes de navegador usam um banco temporário. Os casos que exigem o acervo de produção ou as artes locais são ignorados quando as respectivas pastas estão ausentes.

As verificações automáticas rodam em pull requests e pushes para `master`. O fluxo usa acesso de leitura ao repositório, instala com os lockfiles congelados e executa os testes sem credenciais de produção. [Workflow do GitHub Actions](./.github/workflows/verify.yml)

Para aprofundar a implementação, consulte os contratos, as rotas e a operação de publicação na [especificação técnica](./SPEC.md). As convenções de contribuição estão em [AGENTS.md](./AGENTS.md).
