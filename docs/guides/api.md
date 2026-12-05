# Consultar a API no Swagger

A referência da API acompanha a versão do Atlas que você abriu. Depois de executar `make setup` e `make dev` na raiz, abra a interface local. Uma instalação nova exige login. Crie a primeira conta com `make admin` e entre pelo Início. Em uma instalação publicada, acrescente `/api/docs` ao domínio do site. [Abrir o Swagger local](http://127.0.0.1:8787/api/docs)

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

O documento descreve o contrato de integração do acervo. A instalação pode exigir uma sessão de estudante para consultar os dados. Quando a instalação exige login, entre pelo Início para consultar o Swagger e o documento JSON. O exemplo de download pelo terminal funciona em uma instalação com acesso público. As operações administrativas, os mecanismos internos de identidade e os dados de sincronização ficam fora do documento distribuído. [Especificação do produto](../../SPEC.md)

O JSON publicado é gerado durante a compilação a partir das operações e dos tipos do Atlas, usando Utoipa sob MIT ou Apache 2.0. O metaesquema OpenAPI 3.1 de 23 de novembro de 2025 integra apenas os testes. A cópia é idêntica à revisão publicada pela OpenAPI Initiative e conserva a licença Apache 2.0 com o aviso de copyright da Linux Foundation. [Utoipa 6.0.0](https://crates.io/crates/utoipa/6.0.0) · [Metaesquema original](https://spec.openapis.org/oas/3.1/schema/2025-11-23) · [Licença da cópia](../../services/backend/tests/http/openapi/contract/LICENSE)
