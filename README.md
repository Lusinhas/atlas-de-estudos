# Atlas de Estudos

Plataforma em português para estudar para vestibulares com aulas, provas, questões comentadas e redação. O estudante pode montar um simulado por banca, registrar por que errou uma questão e abrir as pistas preparadas pelo editor.

[Executar localmente](#executar-localmente) · [Organização](#organização) · [Verificações](#verificações) · [Referências técnicas](docs/references.md)

![Página inicial do Atlas com a navegação de estudo e a ilustração de um estudante](docs/inicio.jpg)

## Executar localmente

Instale **Bun 1.4.5**, **Node.js 24**, **rustup** e **GNU Make**. O Bun instala as dependências e executa os scripts do projeto. O Wrangler usa Node.js para servir os Workers localmente. Em Windows, os mesmos comandos funcionam em um terminal WSL. A compilação do Rust precisa de um compilador C e de um linker. [Instalar Bun](https://bun.com/docs/installation) · [Node.js](https://nodejs.org/) · [Instalar Rust](https://www.rust-lang.org/tools/install)

```sh
git clone --branch rewrite/rust-api https://github.com/Lusinhas/atlas-de-estudos.git
cd atlas-de-estudos
make setup
make dev
```

Abra **http://127.0.0.1:8787**. Na primeira execução, o Rust compila o empacotador WebAssembly e suas dependências. O desenvolvimento usa dois Workers locais com um banco D1 e um bucket R2 em `.atlas/local`. A instalação começa com o acervo vazio. Para estudar com material já publicado, acesse a [instância do Atlas](https://atlas.lucinhas.workers.dev/).

Para acessar a área editorial, execute **`make admin`** em outro terminal. O comando cria o usuário local `editor` e mostra uma senha aleatória uma vez. Use `ATLAS_ADMIN_USER=outro-editor make admin` para criar outra conta. Abra **/admin** para entrar e trabalhar com o acervo.

## Recursos de estudo

| Recurso | Como usar |
| --- | --- |
| **Simulado por banca** | Em **Provas → Simulado por banca**, escolha a banca, a disciplina, a quantidade e a duração. Ao encerrar, veja o tempo por questão, os acertos, as omissões e a correção. |
| **Caderno de erros** | Depois de um erro, registre se houve dificuldade de conceito, interpretação, cálculo ou tempo. Em **Caderno → Caderno de erros**, consulte as causas e procure outra questão do assunto. |
| **Pistas graduais** | Em uma questão com pistas editoriais, revele uma de cada vez. Na área editorial, o professor pode cadastrar até duas pistas para a questão. |

Em **Caderno → Estudar sem rede**, baixe uma aula disponível enquanto estiver conectado. O leitor guarda a aula, cinco questões, as resoluções e as mídias no aparelho. Para levar anotações e respostas a outro navegador, use **Sincronizar aparelhos** e guarde a frase de recuperação em local privado.

## Organização

| Diretório | Responsabilidade |
| --- | --- |
| [API · funcionalidades](services/api/src/features) | Catálogo, editor, mídia, cofre e simulados em Rust |
| [API · plataforma](services/api/src/platform) | Roteamento Axum, protocolo HTTP e acesso ao D1 |
| [Site · aplicação](services/web/src/application) | Inicialização, rotas e navegação |
| [Site · funcionalidades](services/web/src/features) | Telas e interações de cada área de estudo |
| [Site · interface](services/web/src/ui) | Navegação compartilhada, componentes e estilos |
| [Testes de sistema](tests) | HTTP nos Workers locais e fluxos de navegador em desktop e celular |

O navegador acessa um único endereço. O Worker web entrega o HTML, carrega os arquivos estáticos e encaminha `/api/` ao Worker Rust por um *service binding*. As consultas públicas usam conteúdo publicado no D1 e a mídia vem do R2. [Especificação](SPEC.md)

## Verificações

```sh
make check
bun run --cwd tests playwright install --only-shell chromium
make test
```

`make check` executa as regras de estrutura e espaçamento, Biome, TypeScript, rustfmt e Clippy no alvo WebAssembly. `make test` compila os dois Workers, executa os testes da API e abre o Chromium em dois tamanhos de tela. Os testes criam seus próprios dados temporários.

Para verificar dependências, instale o auditor Rust uma vez com `cargo install --locked --version 0.23.0 cargo-audit` e execute `make audit`. O comando consulta RustSec e executa `bun audit` para o site e os testes. [CI no GitHub](.github/workflows/verify.yml)
