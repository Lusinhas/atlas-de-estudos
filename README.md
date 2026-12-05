<h1 align="center">
  <a href="https://atlas.lucinhas.workers.dev/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/images/cover-dark.webp">
      <img src="docs/images/cover.webp" alt="Atlas de Estudos" width="100%">
    </picture>
  </a>
</h1>

<p align="center">
  O Atlas de Estudos é um exemplo de plataforma educacional.
</p>

<p align="center">
  <a href="https://atlas.lucinhas.workers.dev/"><strong>Abrir a plataforma</strong></a> ·
  <a href="docs/study.md">Guia de estudo</a> ·
  <a href="#rodar-no-seu-computador">Instalação local</a> ·
  <a href="docs/README.md">Documentação</a>
</p>

## Rodar no seu computador

No Windows, use o WSL. Instale os requisitos antes de rodar os comandos.

- [Bun 1.4.5](https://bun.com/docs/installation)
- [Rust via rustup](https://www.rust-lang.org/tools/install)
- GNU Make e um compilador C com linker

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
> **O acervo local começa vazio.** Rode `make admin` na raiz do projeto e entre com a senha exibida. Você pode cadastrar seu primeiro material ou importar um acervo do Atlas.
>
> - [Abrir o painel editorial local](http://127.0.0.1:8787/admin)

## Verificar uma alteração

Prepare o Chromium uma vez. Depois, use os mesmos alvos de verificação e teste do CI.

```sh
bun run --cwd tests chromium --only-shell
make check
make test
```

`make check` inclui Biome, TypeScript e Clippy para WebAssembly. `make test` compila o frontend e o backend, verifica os contratos HTTP com D1 e R2 e percorre os fluxos de estudo em desktop e celular.

## Contribuir com o Atlas

| Tarefa | Consulte |
| --- | --- |
| Cadastrar, conferir ou importar conteúdo | [Guia editorial](docs/editorial.md) |
| Alterar o código | [Guia de desenvolvimento](docs/development.md) · [Convenções do projeto](AGENTS.md) |
| Rodar um teste específico | [Escolher e repetir uma verificação](docs/development.md#escolher-e-repetir-uma-verificação) |
| Integrar um cliente HTTP | [Referência da API](docs/api.md) |
| Entender onde os dados ficam | [Guia de armazenamento](docs/storage.md) |
| Operar ou publicar os Workers | [Guia de operações](docs/operations.md) |

## Licença e créditos

O código do Atlas é distribuído sob a licença MIT. As ilustrações, fontes e materiais do acervo seguem os termos de seus respectivos titulares.

- [Licença MIT](LICENSE)
- Ilustração da capa por Stickers, no Flaticon.
- [Créditos de arte e tipografia](services/frontend/public/art/credits.txt)
