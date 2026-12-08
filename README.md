<p align="center">
  <a href="https://atlas.lucinhas.workers.dev/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/images/logo/dark.webp">
      <img src="docs/images/logo/light.webp" width="100%" alt="Atlas de Estudos">
    </picture>
  </a>
</p>

<p align="center">Um exemplo de plataforma educacional.</p>

## Começar

O [Atlas de Estudos](https://atlas.lucinhas.workers.dev/) pode ser aberto diretamente no navegador. Para rodar sua própria cópia, siga os passos abaixo.

Instale o [Bun 1.4.5](https://bun.sh/docs/installation), o [Rust com rustup](https://www.rust-lang.org/tools/install), o GNU Make e um compilador C. No Windows, use o WSL. No primeiro uso, execute estes comandos na raiz do projeto.

```sh
make setup
make dev
```

Abra **[o Atlas local](http://127.0.0.1:8787)**. No primeiro build, o frontend baixa as fontes. O catálogo de estudos começa vazio. Em outro terminal, execute `make admin` para criar o primeiro administrador. Entre na página inicial com `admin@atlas.test` e a senha exibida. A mesma sessão abre o painel para cadastrar materiais, importar um acervo e gerenciar contas.

## Documentação

Se esta é sua primeira instalação, comece pelo guia local. Quando já conseguir entrar e abrir uma aula, siga para a publicação. Para trabalhar em uma instalação que já tem estudantes e conteúdo, consulte primeiro o guia de operação.

### Instalar, administrar e publicar

| Guia | O que você consegue fazer |
| --- | --- |
| [Instalação local](docs/guides/local.md) | Preparar as ferramentas, criar seu primeiro acesso e conferir se o site e a API estão respondendo no computador. |
| [Contas e acesso](docs/guides/accounts.md) | Abrir o cadastro, escolher quem pode editar o acervo, configurar o envio de e-mail e entender como funcionam a segunda etapa e a recuperação de senha. |
| [Publicação passo a passo](docs/guides/deployment.md) | Identificar o banco D1 e o bucket R2 corretos, configurar o domínio e publicar na Cloudflare pelo GitHub ou pelo terminal. |
| [Operação e recuperação](docs/guides/operations.md) | Atualizar uma instalação existente, preservar os arquivos estáticos e ensaiar a recuperação do acervo. |
| [Monitoramento e webhooks](docs/guides/monitoring.md) | Ativar registros opcionais dos Workers, escolher quais falhas geram avisos e testar a configuração. |

### Desenvolver e integrar

| Referência | Quando consultar |
| --- | --- |
| [API e Swagger](docs/guides/api.md) | Para testar uma consulta ao acervo e conferir os filtros, as respostas e a exigência de autenticação. |
| [Especificação do produto](SPEC.md) | Para entender o comportamento das aulas, dos simulados, do caderno e da sincronização. |
| [Arquitetura](ARCHITECTURE.md) | Para acompanhar uma requisição do navegador até os Workers e localizar os dados no D1, no R2 ou no próprio aparelho. |
| [Sistema visual](docs/guides/design.md) | Para criar uma tela com os tokens de cor, tipografia, espaço e movimento e com os componentes compartilhados. |
| [Testes e comparação visual](docs/guides/verification.md) | Para rodar um teste isolado, conferir as regiões que devem coincidir com a produção e entender o que o CI verifica antes da publicação. |
| [Mapa do código para agentes](docs/agents/README.md) | Para localizar a implementação e os testes de um recurso a partir das árvores comentadas de arquivos. |
| [Índice da documentação](docs/README.md) | Para navegar pelos guias, pelas instruções para agentes e pelas imagens usadas na documentação. |

## Telas

O site acompanha a preferência de tema do sistema, e o painel **Aparência** permite escolher entre claro e escuro. As capturas mostram cada página nos dois temas, com o tema claro à esquerda.

<table>
  <tr>
    <th colspan="2">Início com a conta conectada</th>
  </tr>
  <tr>
    <td><img src="docs/images/screens/home/light.webp" alt="Tema claro: o Início de quem entrou, com a continuação dos estudos e os caminhos"></td>
    <td><img src="docs/images/screens/home/dark.webp" alt="Tema escuro: o Início de quem entrou, com a continuação dos estudos e os caminhos"></td>
  </tr>
  <tr>
    <th colspan="2">Biblioteca de aulas</th>
  </tr>
  <tr>
    <td><img src="docs/images/screens/library/light.webp" alt="Tema claro: a biblioteca de aulas com a barra de filtros"></td>
    <td><img src="docs/images/screens/library/dark.webp" alt="Tema escuro: a biblioteca de aulas com a barra de filtros"></td>
  </tr>
  <tr>
    <th colspan="2">Aula em etapas</th>
  </tr>
  <tr>
    <td><img src="docs/images/screens/lesson/light.webp" alt="Tema claro: uma aula em etapas, com a pergunta rápida e o painel de etapas"></td>
    <td><img src="docs/images/screens/lesson/dark.webp" alt="Tema escuro: uma aula em etapas, com a pergunta rápida e o painel de etapas"></td>
  </tr>
  <tr>
    <th colspan="2">Questão</th>
  </tr>
  <tr>
    <td><img src="docs/images/screens/question/light.webp" alt="Tema claro: uma questão com as alternativas, as dicas e as anotações"></td>
    <td><img src="docs/images/screens/question/dark.webp" alt="Tema escuro: uma questão com as alternativas, as dicas e as anotações"></td>
  </tr>
  <tr>
    <th colspan="2">Meu caderno</th>
  </tr>
  <tr>
    <td><img src="docs/images/screens/notebook/light.webp" alt="Tema claro: Meu caderno, com as anotações e os registros salvos"></td>
    <td><img src="docs/images/screens/notebook/dark.webp" alt="Tema escuro: Meu caderno, com as anotações e os registros salvos"></td>
  </tr>
  <tr>
    <th colspan="2">Área editorial</th>
  </tr>
  <tr>
    <td><img src="docs/images/screens/console/light.webp" alt="Tema claro: a visão geral da área editorial, com o acervo e a transferência"></td>
    <td><img src="docs/images/screens/console/dark.webp" alt="Tema escuro: a visão geral da área editorial, com o acervo e a transferência"></td>
  </tr>
</table>

## Licença

O código e as ilustrações em traço técnico são distribuídos sob a licença MIT. As fontes e os ícones têm licenças próprias. A logo da capa usa a marca do Atlas e a fonte Instrument Sans.

- [Créditos e condições de redistribuição do Atlas](docs/guides/licenses.md)
- [Licença do código](LICENSE)
- [Licenças incorporadas ao site](https://atlas.lucinhas.workers.dev/licenses.txt)
- [Licença das fontes](https://openfontlicense.org/open-font-license-official-text/)
