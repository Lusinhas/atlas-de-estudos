# Atlas de Estudos

Plataforma em português para quem estuda para o vestibular. Consulte aulas e provas, resolva questões com pistas e leve os erros para a próxima revisão. O caderno reúne anotações, respostas e rascunhos de redação no próprio aparelho.

**[Abrir o Atlas](https://atlas.lucinhas.workers.dev/)** · [Rodar no seu computador](#rodar-no-seu-computador) · [Documentação técnica](#documentação-técnica)

![Página inicial do Atlas com a busca, as áreas de estudo e a ilustração de um estudante](docs/inicio.jpg)

## Onde estudar

| Para fazer isto | Abra no Atlas |
| --- | --- |
| Revisar uma questão depois de errar | Em **Meu caderno → Caderno de erros**, consulte as causas registradas e procure outra questão do mesmo assunto. |
| Treinar para uma banca | Em **Provas → Explorar simulados**, escolha os filtros e a duração. A correção mostra as respostas e o tempo por questão. |
| Resolver com uma pista | Em **Questões**, abra uma questão que tenha pistas editoriais. Revele uma por vez antes de consultar a resolução. |
| Levar uma aula para estudar sem internet | Em **Meu caderno → Estudar sem rede**, baixe uma das aulas disponíveis. O pacote inclui cinco questões, resoluções e mídias. |
| Continuar o caderno em outro aparelho | Em **Sincronizar aparelhos**, selecione **Criar cofre de sincronização** e guarde a frase de recuperação. No segundo aparelho, use **Conectar com a frase**. |

## Rodar no seu computador

Instale **Bun 1.4.5**, **rustup**, **GNU Make** e um compilador C com linker. No Windows, use o WSL. O Bun instala as dependências e executa as ferramentas JavaScript e TypeScript. O Rust compila a API para WebAssembly. [Instalar Bun](https://bun.com/docs/installation) · [Instalar Rust](https://www.rust-lang.org/tools/install)

```sh
git clone --branch rewrite/rust-api https://github.com/Lusinhas/atlas-de-estudos.git
cd atlas-de-estudos
make setup
make dev
```

Abra **[o site local](http://127.0.0.1:8787)**. Na primeira execução, a compilação das ferramentas Rust pode levar alguns minutos. O acervo começa vazio. Para confirmar que o site alcança a API, abra **[o diagnóstico local](http://127.0.0.1:8787/api/health)** e procure `"status": "ok"`.

### Primeiro acesso editorial

Com o site em execução, abra outro terminal na pasta do projeto e rode `make admin`. O comando cria o usuário local `editor` e exibe a senha uma vez. Entre no painel com essas credenciais. [Abrir a área editorial local](http://127.0.0.1:8787/admin)

Para publicar sua primeira proposta de redação no acervo vazio, siga o fluxo do painel.

1. Selecione **Abrir redações → Criar registro**. Preencha o identificador de URL, o ano, o título, o tema e os textos motivadores. A instituição é opcional.
2. Clique em **Criar registro**. Com o registro aberto, revise o texto e selecione **Marcar como verificada** no campo **Conferência da transcrição**.
3. Clique em **Salvar registro** e abra a lista pública. O título da proposta passa a dar acesso ao texto completo. [Redações no site local](http://127.0.0.1:8787/redacoes)

Para trazer um acervo existente, abra **Importação e exportação** no painel. O catálogo e as mídias persistem em `.atlas/local` entre reinícios. [Operação e diagnóstico](docs/operations.md)

## Verificar uma alteração

Na raiz do repositório, instale o Chromium do Playwright uma vez e execute as verificações.

```sh
bun run --cwd tests chromium --only-shell
make check
make test
```

`make check` confere estrutura, formatação, tipos e lint, incluindo Clippy para WebAssembly. `make test` compila os dois Workers, testa a API em D1 e R2 locais e percorre os fluxos de estudo no Chromium em desktop e celular. A suíte cria os próprios dados temporários. [Auditoria de dependências e outros comandos](docs/operations.md)

## Documentação técnica

| Documento | O que você encontra |
| --- | --- |
| [Arquitetura](SPEC.md) | Como uma requisição passa pelos dois Workers e onde ficam o acervo e os dados do estudante. |
| [Referência da API](docs/api.md) | Rotas em inglês, exemplos de requisições, paginação, autenticação e erros. |
| [Guia de operação](docs/operations.md) | Desenvolvimento local, diagnóstico, testes, migrações e publicação na Cloudflare. |
| [Convenções do repositório](AGENTS.md) | Organização dos módulos, espaçamento, imports Rust e critérios de revisão. |
| [Referências de implementação](docs/references.md) | Código e artigos que orientaram as decisões técnicas do Atlas. |
