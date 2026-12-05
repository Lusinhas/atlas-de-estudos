# Consultar a API no Swagger

A referência da API acompanha a versão do Atlas que você abriu. Escolha o endereço conforme a instalação.

| Instalação | Como abrir a referência |
| --- | --- |
| [Swagger local](http://127.0.0.1:8787/api/docs) | Execute `make setup` e `make dev` na raiz. Uma instalação nova exige login. Crie a primeira conta com `make admin` e entre pelo Início. |
| Site publicado | Acrescente `/api/docs` ao domínio do Atlas. |

## Encontrar uma operação

1. Abra a seção de cursos, questões, provas ou redações. Cada operação mostra o método HTTP, o endereço e os parâmetros que aceita.
2. Expanda **Responses** para consultar os códigos de resposta e os campos do resultado. Os nomes das rotas e campos JSON estão em inglês.
3. Use a referência para montar a requisição no seu cliente. A interface apenas apresenta o contrato. Seus arquivos e o documento OpenAPI são servidos pela própria instalação.

Para conferir a disponibilidade da instalação local, use o terminal:

```sh
curl --fail --show-error http://127.0.0.1:8787/api/health
```

Para obter a especificação usada pelo Swagger em formato legível por ferramentas:

```sh
curl --fail --show-error http://127.0.0.1:8787/api/openapi.json --output atlas-openapi.json
```

O documento descreve o contrato de integração do acervo. A instalação pode exigir uma sessão de estudante para consultar os dados. Quando a instalação exige login, entre pelo Início para consultar o Swagger e o documento JSON. O exemplo de download pelo terminal funciona em uma instalação com acesso público. As operações administrativas, os mecanismos internos de identidade e os dados de sincronização ficam fora do documento distribuído.

O JSON publicado é gerado durante a compilação a partir das operações e dos tipos do Atlas, usando Utoipa sob MIT ou Apache 2.0. O metaesquema OpenAPI 3.1 de 23 de novembro de 2025 integra apenas os testes. A cópia é idêntica à revisão publicada pela OpenAPI Initiative e conserva a licença Apache 2.0 com o aviso de copyright da Linux Foundation.

| Referência | O que consultar |
| --- | --- |
| [Especificação do produto](../../SPEC.md) | Comportamento esperado e contratos de integração do Atlas. |
| [Utoipa 6.0.0](https://docs.rs/utoipa/6.0.0/utoipa/) | Versão do gerador usado na compilação. |
| [Metaesquema original](https://spec.openapis.org/oas/3.1/schema/2025-11-23) | Revisão do esquema usada para validar o documento nos testes. |
| [Licença da cópia](../../services/backend/tests/http/openapi/contract/LICENSE) | Aviso de autoria e condições de redistribuição do metaesquema de teste. |
