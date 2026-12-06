# Trabalhar com um acervo local

O desenvolvimento usa dois Cloudflare Workers ligados entre si. O endereço do frontend aceita as mesmas rotas que o site público e encaminha os pedidos de `/api/` para o backend Rust. O D1 e o R2 locais ficam em `.atlas/state`.

## Primeira execução

| Comando | Resultado |
| --- | --- |
| `make setup` | Instala as dependências com os lockfiles do Bun e prepara o esquema local. |
| `make dev` | Compila os serviços e inicia o site em `127.0.0.1:8787`. |
| `make admin` | Cria o primeiro administrador local e prepara uma credencial independente para o painel no modo aberto. |
| `make serve` | Usa a compilação existente e inicia os Workers. |
| `make help` | Lista os comandos da raiz. |

Para mudar a porta, use `make dev PORT=8800`. O caderno pertence à origem do site no navegador. Use a mesma combinação de protocolo, domínio e porta para reabri-lo.

## Fontes e ilustrações

Na primeira compilação, o frontend baixa os arquivos identificados pelo catálogo de arte e confere cada SHA-256. Os arquivos originais ficam em `services/frontend/.atlas/assets`. O build prepara as imagens e as fontes para uso no site em `services/frontend/dist` e gera a ficha `/art/credits.txt`.

As ilustrações de Stickers no Flaticon têm licença própria. Preserve o crédito visível ao publicar o site. Para redistribuir as imagens do cache ou do build como arquivos independentes, obtenha autorização do Flaticon.

A fonte de títulos Atlas Incisa é gerada a partir da Bricolage Grotesque, distribuída sob a SIL Open Font License. O build fixa o tamanho óptico e a largura, preserva o peso variável e aplica o desenho do Atlas a seis letras. A Atlas Incisa Pixel conserva o desenho e os avanços dos glifos de destaque e refaz as curvas em uma grade de 32 células por em. As fontes necessárias vêm de endereços públicos, inclusive em uma instalação nova.

Depois da primeira compilação, execute `ATLAS_ASSET_OFFLINE=1 make build-frontend` para usar apenas o cache. O cache das fontes e ilustrações e o dos avisos de licença são independentes. O cache de recursos também guarda as variantes WebP que correspondem ao hash do catálogo. Compilações seguintes verificam esses arquivos antes de usá-los. Para reaproveitar os caches entre cópias do projeto, configure `ATLAS_ASSET_CACHE` e `ATLAS_NOTICE_CACHE`, respectivamente. Para exigir o uso local apenas dos avisos, execute `ATLAS_NOTICE_OFFLINE=1 make build-frontend`. Se um arquivo faltar, faça uma compilação com acesso à internet para completar o cache.

| Referência | O que conferir |
| --- | --- |
| [Licença com atribuição](https://media.flaticon.com/license/license.pdf) | Crédito exigido pelo uso das ilustrações. |
| [Termos de uso do Flaticon](https://www.flaticon.com/terms-of-use) | Condições para usar e redistribuir as imagens. |
| [Catálogo das ilustrações](../../services/frontend/scripts/assets/catalog/stickers.tsv) | Relação das obras e das páginas de origem. |
| [Fontes e licenças](../../services/frontend/scripts/assets/catalog/fonts.ts) | Arquivos, hashes e licenças das fontes usadas na compilação. |

## Separar uma experiência dos seus estudos

Use um caminho de estado exclusivo para manter a conta, o catálogo e os arquivos de um ensaio separados.

```sh
export STATE="$PWD/.atlas/ensaio"
make migrate
ATLAS_ADMIN_EMAIL=admin@atlas.test ATLAS_ADMIN_USER=editora make admin
make dev PORT=8801
```

Abra `http://127.0.0.1:8801/` e entre com o e-mail administrativo e a primeira senha fornecida. Essa sessão também abre o painel. O e-mail padrão local é `admin@atlas.test`. Se abrir a leitura para visitantes, use o nome editorial e a senha correspondente em `/admin`. O comando preserva as contas existentes e interrompe a criação se o e-mail já pertencer a alguém ou o administrador inicial já existir. Feche o servidor com **Ctrl+C** antes de mover o diretório de persistência.

## Conferir o serviço

```sh
curl -fsS http://127.0.0.1:8787/api/health
curl -i 'http://127.0.0.1:8787/api/questions?page=1&pageSize=10'
```

A consulta do acervo exige sessão na configuração inicial e devolve HTTP 401 ao terminal anônimo. Em modo de leitura aberta, a mesma consulta devolve uma listagem vazia até o primeiro cadastro editorial. As questões criadas pelos testes existem apenas durante a execução da suíte, em diretórios temporários.

Para abrir um estado já existente com um nome de bucket local diferente, use `ATLAS_LOCAL_BUCKET=nome-do-bucket make dev`. O diretório `STATE` continua identificando a instalação local.
