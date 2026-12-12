# Créditos e licenças

Este guia diz de quem é cada parte do Atlas e o que você precisa fazer para usar, modificar ou redistribuir o projeto. Leia-o antes de copiar o código, publicar uma versão própria ou colocar material de estudo de terceiros no acervo.

## Em resumo

| Material | O que você pode fazer |
| --- | --- |
| [Código do Atlas (licença MIT)](../../LICENSE) | Usar, modificar e redistribuir, inclusive em produtos comerciais. Ao distribuir uma cópia ou uma parte importante do código, inclua o aviso de autoria e o texto da licença. |
| Fontes, ícones e bibliotecas de terceiros | Cada um mantém as condições dos seus autores. Preserve os avisos que acompanham os arquivos. |
| Aulas, questões, imagens e anexos do acervo | A licença do software não dá nenhum direito sobre eles. Veja [Quero publicar material de estudo](#quero-publicar-material-de-estudo). |

## Ilustrações e capa

As ilustrações em traço técnico, como a pilha de livros do Início e os ícones 3D das áreas e das disciplinas, são desenhadas no navegador pelo próprio código do Atlas e seguem a licença MIT. A compilação não baixa nem distribui ilustrações de terceiros. A capa do README é a logo do Atlas, com a marca do site e o nome em Instrument Sans convertidos em imagem. A seção Telas do README mostra capturas das páginas do Atlas.

## Fontes, ícones e bibliotecas

| Item | Licença | Onde fica o aviso no site |
| --- | --- | --- |
| Plus Jakarta Sans, usada no nome da marca | SIL Open Font License 1.1 | `/fonts/jakarta/OFL.txt` |
| Schibsted Grotesk, usada no texto e nos campos | SIL Open Font License 1.1 | `/fonts/schibsted/OFL.txt` |
| Instrument Sans, usada nos títulos, na navegação e nos rótulos | SIL Open Font License 1.1 | `/fonts/instrument/OFL.txt` |
| Ícones do IBM Carbon Design System, do pacote `@carbon/icons` | Apache License 2.0 | `/icons/LICENSE.txt` |
| Fontes matemáticas do KaTeX, em arquivos TTF | SIL Open Font License 1.1 | `/math/fonts/OFL.txt` |
| Swagger UI, a página da documentação da API | Avisos da distribuição | `/api/docs/components.txt`, `license.txt`, `notice.txt` e `swagger-ui-bundle.js.LICENSE.txt` |
| Bibliotecas incorporadas ao site | Avisos de cada pacote | `/licenses.txt` |

O Atlas usa as fontes sem modificar os arquivos. A licença OFL permite incorporá-las e distribuí-las com o aviso de autoria e a licença. Ao distribuir o site compilado, preserve todos esses avisos. O arquivo `/licenses.txt` abre direto no navegador. A documentação da API segue a mesma regra de acesso da instalação.

Para montar os avisos, a compilação lê os pacotes instalados. Quando falta um texto, ela baixa uma cópia de uma versão fixa e confere se o arquivo chegou íntegro. Essas cópias ficam em `services/frontend/.atlas/notices`. Quem visita o site recebe os avisos já prontos, servidos pelo próprio Atlas.

| Fonte ou biblioteca | Referência |
| --- | --- |
| [Origem das fontes](../../services/frontend/scripts/assets/catalog/fonts.ts) | Endereços e versões usados na compilação do Atlas. |
| [Texto oficial da OFL](https://openfontlicense.org/open-font-license-official-text/) | Condições para incorporar, modificar e distribuir fontes. |
| [Plus Jakarta Sans](https://github.com/tokotype/PlusJakartaSans) | Projeto da fonte da marca. |
| [Schibsted Grotesk](https://github.com/schibsted/schibsted-grotesk) | Projeto da fonte do texto corrido e dos campos. |
| [Instrument Sans](https://github.com/Instrument/instrument-sans) | Projeto da fonte dos títulos, da navegação e dos rótulos. |
| [IBM Carbon Icons](https://github.com/carbon-design-system/carbon/tree/main/packages/icons) | Origem dos ícones da interface. |
| [Distribuição do Swagger UI](https://github.com/swagger-api/swagger-ui/tree/v5.36.0) | Arquivos da versão do Swagger UI distribuída com o Atlas. |

## Avisos do backend

O backend é o programa que atende a API. O comando abaixo, rodado na raiz do projeto, compila o backend e cria a pasta de avisos `services/backend/build/notices/`:

```sh
make build PART=backend
```

Ao redistribuir o JavaScript e o WebAssembly compilados do backend, inclua essa pasta. Ela também acompanha o pacote gerado pelo GitHub Actions e fica fora dos módulos que o backend executa.

| Arquivo ou pasta | Conteúdo |
| --- | --- |
| `LICENSE-ATLAS` | A licença do próprio Atlas. |
| `THIRD_PARTY_NOTICES.txt` | As licenças e atribuições das bibliotecas Rust compiladas no backend, incluindo `passkey-auth`. |
| `rust/` | Os avisos da biblioteca padrão do Rust. |

O gerador usa as versões registradas em `services/backend/Cargo.lock` e lê os avisos da biblioteca padrão no componente `rust-docs`, instalado por `make install PART=worker`. A biblioteca Utoipa é usada só na compilação. O metaesquema OpenAPI usado nos testes mantém a própria atribuição e licença.

| Backend | O que consultar |
| --- | --- |
| [Gerador de avisos](../../scripts/src/notices/index.ts) | Como a compilação reúne os avisos do backend. |
| [Origem do documento OpenAPI](api.md#de-onde-vem-o-documento) | Gerador do contrato, revisão do metaesquema e licença da cópia de teste. |

## Quero publicar material de estudo

As aulas, as questões, as imagens de enunciados e os anexos inseridos pela área editorial ficam no acervo da instalação. A licença do software não dá direitos sobre esse material. Antes de publicar conteúdo de outras pessoas:

1. Anote a fonte do material.
2. Anote quem é o titular dos direitos.
3. Confirme e anote a permissão ou a licença que autoriza o uso que você pretende.
4. Guarde esse registro junto com o material editorial.
