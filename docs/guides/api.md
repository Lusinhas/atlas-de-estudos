# API e Swagger

A API é a porta pela qual outros programas consultam o acervo do Atlas: cursos, questões, provas e redações. Use este guia se você quer montar uma integração ou só entender que dados o Atlas oferece. A referência fica numa página chamada **Swagger**, que lista cada operação com exemplos.

## Quero abrir a referência

| Onde está o Atlas | Endereço do Swagger |
| --- | --- |
| No seu computador | `http://127.0.0.1:8787/api/docs`, com o site ligado por `make dev`. A [instalação local](local.md) explica como chegar lá. |
| Num site publicado | O endereço do site seguido de `/api/docs`, por exemplo `https://estudos.example.org/api/docs`. |

A referência sempre corresponde à versão do Atlas que você abriu. Uma instalação nova exige login para ler o acervo, e o Swagger segue a mesma regra: entre no site pelo **Início** antes de abrir a página. No computador, crie a primeira conta com `make admin`.

## Quero encontrar uma operação

1. Abra a seção que interessa: cursos, questões, provas ou redações.
2. Escolha uma operação. Ela mostra o método HTTP (como `GET`), o endereço e os parâmetros que aceita.
3. Abra **Responses** para ver os códigos de resposta e os campos do resultado. Os nomes das rotas e dos campos estão em inglês.
4. Use essas informações para montar o pedido no seu programa. O Swagger só apresenta o contrato e é servido pela própria instalação.

## Quero testar pelo terminal

Confira se a instalação local está no ar:

```sh
curl --fail --show-error http://127.0.0.1:8787/api/health
```

O comando responde com o estado do banco e do armazenamento. Uma resposta com `status` igual a `ok` indica que tudo está pronto.

Baixe a especificação completa num arquivo que outras ferramentas sabem ler, no formato OpenAPI:

```sh
curl --fail --show-error http://127.0.0.1:8787/api/openapi.json --output atlas-openapi.json
```

O comando cria o arquivo `atlas-openapi.json` na pasta atual. Ele só funciona numa instalação com o acervo aberto a visitantes, porque o terminal não está conectado. Numa instalação restrita, entre pelo **Início** e baixe o arquivo pelo navegador.

## O que fica de fora da referência

O documento descreve apenas a integração com o acervo. As operações da área editorial, os mecanismos internos de identidade e os dados do caderno dos estudantes não aparecem nele.

## De onde vem o documento

O Atlas gera o documento OpenAPI durante a compilação, a partir das próprias operações, com a biblioteca Utoipa, distribuída sob as licenças MIT ou Apache 2.0. Os testes conferem o documento contra o metaesquema OpenAPI 3.1 de 23 de novembro de 2025. Essa cópia é idêntica à publicada pela OpenAPI Initiative, é usada só nos testes e mantém a licença Apache 2.0 com o aviso de copyright da Linux Foundation.

| Referência | O que consultar |
| --- | --- |
| [Especificação do produto](../../SPEC.md) | Comportamento esperado e contratos de integração do Atlas. |
| [Utoipa 6.0.0](https://docs.rs/utoipa/6.0.0/utoipa/) | Versão do gerador usado na compilação. |
| [Metaesquema original](https://spec.openapis.org/oas/3.1/schema/2025-11-23) | Revisão do esquema usada para validar o documento nos testes. |
| [Licença da cópia](../../services/backend/crates/application/tests/http/openapi/contract/LICENSE) | Autoria e condições de redistribuição do metaesquema de teste. |
