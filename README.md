<p align="center">
  <a href="https://atlas.lucinhas.workers.dev/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/images/dark.webp">
      <img src="docs/images/light.webp" width="100%" alt="Atlas de Estudos">
    </picture>
  </a>
</p>

<p align="center">Um exemplo de plataforma educacional.</p>

## Começar

Instale o [Bun 1.4.5](https://bun.sh/docs/installation), o [Rust com rustup](https://www.rust-lang.org/tools/install), o GNU Make e um compilador C. No Windows, use o WSL. No primeiro uso, execute estes comandos na raiz do projeto.

```sh
make setup
make dev
```

Abra **[o Atlas local](http://127.0.0.1:8787)**. No primeiro build, o frontend baixa as fontes e as ilustrações. O catálogo de estudos começa vazio. Em outro terminal, execute `make admin` para criar o primeiro administrador. Entre na página inicial com `admin@atlas.test` e a senha exibida. A mesma sessão abre o painel para cadastrar materiais, importar um acervo e gerenciar contas.

## Explorar

| Quero… | Onde encontrar |
| --- | --- |
| Estudar | [Atlas de Estudos](https://atlas.lucinhas.workers.dev/) |
| Rodar em casa | [Instalação local](docs/guides/local.md) |
| Conhecer o código | [Arquitetura dos Workers](ARCHITECTURE.md) |
| Integrar com a API | [Referência OpenAPI e Swagger](docs/guides/api.md) |
| Consultar contratos e limites | [Especificação do Atlas](SPEC.md) |
| Verificar uma mudança | [Guia de testes](docs/guides/verification.md) |
| Publicar | [Publicação passo a passo](docs/guides/deployment.md) |

[Índice da documentação](docs/README.md)

## Licença

O código é distribuído sob a licença MIT. As fontes e ilustrações têm licenças próprias. A ilustração da capa foi criada por Stickers no Flaticon.

[Licença do código](LICENSE) · [Obra da capa no Flaticon](https://www.flaticon.com/free-sticker/student_4860827) · [Créditos das ilustrações](https://atlas.lucinhas.workers.dev/art/credits.txt) · [Licença das fontes](https://openfontlicense.org/open-font-license-official-text/)
