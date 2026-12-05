# Créditos e licenças

A licença MIT do Atlas permite usar, modificar e redistribuir o código escrito para o projeto, inclusive em produtos comerciais. Ao distribuir uma cópia ou uma parte substancial desse código, inclua o aviso de autoria e o texto da licença. Os materiais incorporados de terceiros conservam as condições indicadas por seus autores. [Licença do Atlas](../../LICENSE)

## Ilustrações e capa

Os 53 itens do catálogo de ilustrações são de **Stickers**, no Flaticon. A licença gratuita para uso na web pede um link visível com o nome do autor e do Flaticon. O Início apresenta essa atribuição em **Sobre o Atlas** e oferece a lista das obras. O README também identifica a ilustração usada na capa. Em uma instalação própria, a ficha completa fica em `/art/credits.txt`.

Ao usar o mesmo catálogo em outro site, mantenha a atribuição visível. Para oferecer as imagens isoladas para download, como em um pacote de ícones, é preciso obter autorização que cubra essa distribuição. [Licença gratuita](https://www.flaticon.com/license/license.pdf) · [Termos do Flaticon](https://www.flaticon.com/terms-of-use) · [Catálogo do Atlas](../../services/frontend/scripts/assets/catalog/stickers.tsv)

## Fontes, ícones e bibliotecas

O Atlas usa Inter e distribui a fonte modificada Atlas Incisa, derivada de Bricolage Grotesque. A SIL Open Font License 1.1 permite incorporar e distribuir essas fontes com o aviso de autoria e a licença. Os arquivos correspondentes ficam em `/fonts/inter/OFL.txt` e `/fonts/incisa/OFL.txt`. Preserve também os avisos das bibliotecas e das fontes matemáticas ao distribuir os pacotes compilados. [Origem das fontes](../../services/frontend/scripts/assets/catalog/fonts.ts) · [Texto oficial da OFL](https://openfontlicense.org/open-font-license-official-text/)

O build do frontend reúne os avisos das bibliotecas incorporadas em `/licenses.txt`. O navegador pode abrir esse arquivo diretamente. Os termos das fontes matemáticas do KaTeX acompanham os TTF em `/math/fonts/OFL.txt`. O Swagger UI leva seus avisos e a relação das bibliotecas da distribuição em `/api/docs/components.txt` junto com `license.txt`, `notice.txt` e `swagger-ui-bundle.js.LICENSE.txt`. A documentação da API segue a política de acesso da instalação. [Inter](https://github.com/rsms/inter) · [Bricolage Grotesque](https://github.com/ateliertriay/bricolage) · [Distribuição do Swagger UI](https://github.com/swagger-api/swagger-ui/tree/v5.36.0)

## Worker do backend

`make build-backend` cria `services/backend/build/notices/`. A pasta acompanha o Worker compilado no artefato de CI. Inclua-a ao redistribuir o JavaScript e o WebAssembly. A licença autoral do Atlas fica em `LICENSE-ATLAS`. As licenças e atribuições das crates do grafo WebAssembly e dos pacotes JavaScript incorporados, incluindo SimpleWebAuthn, ficam em `THIRD_PARTY_NOTICES.txt`. Os avisos da biblioteca padrão seguem na pasta `rust/`. A pasta de avisos acompanha o artefato e fica fora dos módulos usados pelo Worker.

O gerador usa as dependências instaladas nas versões registradas em `Cargo.lock` e `bun.lock` e lê os avisos da biblioteca padrão no componente `rust-docs`, instalado por `make install-worker`. O gerador Utoipa é usado no build. O metaesquema OpenAPI usado nos testes mantém sua própria atribuição e licença. [Gerador de avisos](../../scripts/notices/index.ts) · [Proveniência do OpenAPI](api.md)

## Ao publicar material de estudo

As aulas, as questões, as imagens de enunciados e os anexos inseridos pelo painel ficam no acervo da instalação. A licença do software não concede direitos sobre esse material. Antes de publicar conteúdo de terceiros, registre a fonte, o titular e a permissão ou licença aplicável ao uso pretendido. Guarde esse registro com o material editorial.
