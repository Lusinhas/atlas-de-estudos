# ![Atlas de Estudos](docs/images/cover.webp)

**[Abrir o Atlas](https://atlas.lucinhas.workers.dev/)** · [Guia de estudo](docs/study.md) · [Instalação local](#rodar-no-seu-computador) · [Toda a documentação](docs/README.md)

O Atlas reúne aulas, questões comentadas, provas e propostas de redação dos vestibulares brasileiros. Monte um simulado por banca, descubra por que errou uma questão e leve esse assunto para a próxima revisão.

## Seu espaço de estudo

- **Pratique com uma prova.** Escolha a banca, a disciplina e o tempo disponível. A correção mostra seus acertos, as omissões e o tempo gasto em cada questão. [Fazer um simulado](docs/study.md#fazer-um-simulado-por-banca)
- **Retome o que faltou entender.** Registre a causa de um erro no caderno e procure outra questão do mesmo assunto. [Revisar um erro](docs/study.md#rever-um-erro-e-agendar-revisão)
- **Leve uma aula com você.** Baixe o texto, cinco questões com resolução e as mídias antes de ficar sem internet. [Preparar uma aula sem rede](docs/study.md#preparar-uma-aula-sem-rede)

## Rodar no seu computador

Use **Bun 1.4.5**, **rustup**, **GNU Make** e um compilador C com linker. No Windows, use o WSL. [Instalar Bun](https://bun.com/docs/installation) · [Instalar Rust](https://www.rust-lang.org/tools/install)

```sh
git clone --branch rewrite/rust-api https://github.com/Lusinhas/atlas-de-estudos.git
cd atlas-de-estudos
make setup
make dev
```

Abra **[127.0.0.1:8787](http://127.0.0.1:8787)**. O primeiro build compila as ferramentas Rust e pode levar alguns minutos.

> [!TIP]
> **O acervo local começa vazio.** Em outro terminal, na raiz do projeto, rode `make admin`. Entre no painel com a senha exibida para publicar seu primeiro material ou importar um acervo. [Abrir o painel local](http://127.0.0.1:8787/admin) · [Guia editorial](docs/editorial.md)

## Verificar uma alteração

```sh
bun run --cwd tests chromium --only-shell
make check
make test
```

O primeiro comando prepara o Chromium. As verificações cobrem TypeScript, Biome, Rust e Clippy para WebAssembly. Os testes exercitam a API em D1 e R2 locais e o site em desktop e celular. [Rodar um teste específico](docs/development.md#escolher-e-repetir-uma-verificação)

**Para trabalhar no Atlas**

[Arquitetura](SPEC.md) · [Desenvolvimento](docs/development.md) · [API](docs/api.md) · [Armazenamento](docs/storage.md) · [Operação](docs/operations.md)

Ilustração da capa por Stickers, no Flaticon. [Créditos de arte e tipografia](services/web/public/art/credits.txt)
