# Créditos e licenças

| Material | Condições de uso e distribuição |
| --- | --- |
| [Código do Atlas (licença MIT)](../../LICENSE) | Você pode usar, modificar e redistribuir o código, inclusive em produtos comerciais. Inclua o aviso de autoria e o texto da licença ao distribuir uma cópia ou uma parte substancial do código. |
| Materiais de terceiros | Cada obra conserva as condições indicadas por seus autores. |

## Ilustrações e capa

Os 49 itens do catálogo de ilustrações são de **Stickers**, no Flaticon. A licença gratuita para uso na web pede um link visível com o nome do autor e do Flaticon. O Início apresenta essa atribuição em **Sobre o Atlas** e oferece a lista das obras. O README também identifica a ilustração usada na capa. Em uma instalação própria, a ficha completa fica em `/art/credits.txt`.

Ao usar o mesmo catálogo em outro site, mantenha a atribuição visível. Para oferecer as imagens isoladas para download, como em um pacote de ícones, é preciso obter autorização que cubra essa distribuição.

| Ilustrações | O que consultar |
| --- | --- |
| [Licença gratuita](https://www.flaticon.com/license/license.pdf) | Conferir as condições de uso gratuito e de atribuição. |
| [Termos do Flaticon](https://www.flaticon.com/terms-of-use) | Verificar as condições para distribuir as imagens. |
| [Catálogo do Atlas](../../services/frontend/scripts/assets/catalog/stickers.tsv) | Identificar cada ilustração e encontrar a página da obra. |

## Fontes, ícones e bibliotecas

O Atlas usa Schibsted Grotesk nos textos e nos campos e Instrument Sans nos títulos, na navegação e nos rótulos, sem modificar os arquivos. A SIL Open Font License 1.1 permite incorporar e distribuir essas fontes com o aviso de autoria e a licença. Os arquivos correspondentes ficam em `/fonts/instrument/OFL.txt` e `/fonts/schibsted/OFL.txt`. Os ícones da interface reproduzem os desenhos do pacote `@carbon/icons` do IBM Carbon Design System, distribuídos sob a Apache License 2.0, cuja cópia fica em `/icons/LICENSE.txt` e é citada nos créditos e em `/licenses.txt`. Preserve também os avisos das bibliotecas e das fontes matemáticas ao distribuir os pacotes compilados.

O build do frontend reúne os avisos das bibliotecas incorporadas em `/licenses.txt`. O navegador pode abrir esse arquivo diretamente. Os termos das fontes matemáticas do KaTeX acompanham os TTF em `/math/fonts/OFL.txt`. O Swagger UI leva seus avisos e a relação das bibliotecas da distribuição em `/api/docs/components.txt` junto com `license.txt`, `notice.txt` e `swagger-ui-bundle.js.LICENSE.txt`. A documentação da API segue a política de acesso da instalação.

O build lê os avisos dos pacotes instalados. Para os textos que faltam, baixa uma cópia identificada por versão e confere sua integridade. Esses arquivos ficam em `services/frontend/.atlas/notices`. Ao visitar o site, o estudante recebe os avisos já preparados pelo próprio Atlas.

| Fonte ou biblioteca | Referência |
| --- | --- |
| [Origem das fontes](../../services/frontend/scripts/assets/catalog/fonts.ts) | Endereços e versões usados na compilação do Atlas. |
| [Texto oficial da OFL](https://openfontlicense.org/open-font-license-official-text/) | Condições para incorporar, modificar e distribuir fontes. |
| [Schibsted Grotesk](https://github.com/schibsted/schibsted-grotesk) | Projeto da fonte do texto corrido e dos campos. |
| [Instrument Sans](https://github.com/Instrument/instrument-sans) | Fonte sem serifa dos títulos, da navegação e dos rótulos. |
| [IBM Carbon Icons](https://github.com/carbon-design-system/carbon/tree/main/packages/icons) | Origem dos ícones da interface, sob a Apache License 2.0. |
| [Distribuição do Swagger UI](https://github.com/swagger-api/swagger-ui/tree/v5.36.0) | Arquivos da versão do Swagger UI distribuída com o Atlas. |

## Worker do backend

`make build-backend` cria `services/backend/build/notices/`. A pasta acompanha o Worker compilado no artefato de CI. Inclua-a ao redistribuir o JavaScript e o WebAssembly. A licença autoral do Atlas fica em `LICENSE-ATLAS`. As licenças e atribuições das crates do grafo WebAssembly, incluindo `passkey-auth`, ficam em `THIRD_PARTY_NOTICES.txt`. Os avisos da biblioteca padrão seguem na pasta `rust/`. A pasta de avisos acompanha o artefato e fica fora dos módulos usados pelo Worker.

O gerador usa as dependências instaladas nas versões registradas em `services/backend/Cargo.lock` e lê os avisos da biblioteca padrão no componente `rust-docs`, instalado por `make install-worker`. O gerador Utoipa é usado no build. O metaesquema OpenAPI usado nos testes mantém sua própria atribuição e licença.

| Backend | O que consultar |
| --- | --- |
| [Gerador de avisos](../../scripts/src/notices/index.ts) | Como a compilação reúne os avisos do backend. |
| [Proveniência do OpenAPI](api.md) | Gerador do contrato, revisão do metaesquema e licença da cópia de teste. |

## Ao publicar material de estudo

As aulas, as questões, as imagens de enunciados e os anexos inseridos pelo painel ficam no acervo da instalação. A licença do software não concede direitos sobre esse material. Antes de publicar conteúdo de terceiros, registre a fonte, o titular e a permissão ou licença aplicável ao uso pretendido. Guarde esse registro com o material editorial.
