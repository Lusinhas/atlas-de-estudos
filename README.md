<h1 align="center">
  <a href="https://atlas.lucinhas.workers.dev/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/images/cover-dark.webp">
      <img src="docs/images/cover.webp" alt="Atlas de Estudos" width="100%">
    </picture>
  </a>
</h1>

<p align="center">
  <strong>Aulas, questões comentadas e provas dos vestibulares brasileiros.</strong><br>
  Resolva um simulado, entenda seus erros e retome a revisão no seu caderno.
</p>

<p align="center">
  <a href="https://atlas.lucinhas.workers.dev/"><strong>Abrir a plataforma</strong></a> ·
  <a href="docs/study.md">Guia de estudo</a> ·
  <a href="#rodar-no-seu-computador">Instalação local</a> ·
  <a href="docs/README.md">Documentação</a>
</p>

## Do simulado à revisão

Em **Provas → Explorar simulados**, escolha a banca, a disciplina, o número de questões e a duração. Você pode deixar itens em branco. Ao corrigir, o Atlas mostra os acertos, as omissões e o tempo por questão. Se errar, registre o motivo e volte ao assunto pelo **Caderno de erros**.

<picture>
  <source media="(max-width: 540px)" srcset="docs/images/simulation-mobile.webp">
  <img src="docs/images/simulation.webp" alt="Formulário do simulado com filtros de banca e disciplina, dez questões e duração de trinta minutos" width="100%">
</picture>

[Passo a passo do simulado](docs/study.md#fazer-um-simulado-por-banca) · [Agendar uma revisão](docs/study.md#rever-um-erro-e-agendar-revisão)

**Para estudar sem internet**, baixe uma aula com cinco questões, resoluções e mídias. **Para continuar o caderno em outro aparelho**, conecte os dois navegadores com a frase de sincronização. [Leitura sem rede](docs/study.md#preparar-uma-aula-sem-rede) · [Sincronizar aparelhos](docs/study.md#levar-o-caderno-a-outro-aparelho)

## Rodar no seu computador

Você precisa de **Bun 1.4.5**, **rustup**, **GNU Make** e um compilador C com linker. No Windows, use o WSL. [Instalar Bun](https://bun.com/docs/installation) · [Instalar Rust](https://www.rust-lang.org/tools/install)

```sh
git clone --branch rewrite/rust-api https://github.com/Lusinhas/atlas-de-estudos.git
cd atlas-de-estudos
make setup
make dev
```

Quando o terminal mostrar `Ready on http://127.0.0.1:8787`, abra **[o Atlas local](http://127.0.0.1:8787)**. Para conferir a comunicação entre os dois Workers, execute o comando abaixo em outro terminal.

```sh
curl -fsS http://127.0.0.1:8787/api/health
```

Com o D1 acessível e o binding R2 configurado, a resposta traz `"status":"ok"`. O primeiro build pode levar alguns minutos.

> [!TIP]
> **O acervo local começa vazio.** Rode `make admin` na raiz do projeto e entre no painel com a senha exibida. Você pode cadastrar seu primeiro material ou importar um acervo do Atlas. [Painel local](http://127.0.0.1:8787/admin) · [Guia editorial](docs/editorial.md)

## Verificar uma alteração

Prepare o Chromium uma vez. Depois, use os mesmos alvos de verificação e teste do CI.

```sh
bun run --cwd tests chromium --only-shell
make check
make test
```

`make check` inclui Biome, TypeScript e Clippy para WebAssembly. `make test` compila o site e a API, verifica os contratos HTTP com D1 e R2 e percorre os fluxos de estudo em desktop e celular. [Executar um teste específico](docs/development.md#escolher-e-repetir-uma-verificação)

## Contribuir com o Atlas

- **Conteúdo escolar.** Consulte o fluxo de conferência antes de publicar questões, pistas ou propostas. [Guia editorial](docs/editorial.md)
- **Código.** Acompanhe uma requisição real da tela do simulado até o Axum e o D1. [Guia de desenvolvimento](docs/development.md) · [Convenções do projeto](AGENTS.md)
- **Integração e operação.** Consulte os contratos da API, o armazenamento e a sequência de publicação dos Workers. [API](docs/api.md) · [Armazenamento](docs/storage.md) · [Operação](docs/operations.md)

Ilustração da capa por Stickers, no Flaticon. [Créditos de arte e tipografia](services/web/public/art/credits.txt)
