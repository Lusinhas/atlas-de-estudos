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

## Fontes

Na primeira compilação, o frontend baixa as fontes Instrument Sans e Schibsted Grotesk, as licenças OFL e a licença dos ícones do IBM Carbon de endereços públicos fixados por versão e confere cada SHA-256. Os arquivos originais ficam em `services/frontend/.atlas/assets`, e o build os copia sem modificação para `services/frontend/dist`. As ilustrações são desenhadas no navegador pelo próprio Atlas e não passam pelo build.

Depois da primeira compilação, execute `ATLAS_ASSET_OFFLINE=1 make build-frontend` para usar apenas o cache. O cache das fontes e o dos avisos de licença são independentes. Compilações seguintes verificam esses arquivos antes de usá-los. Para reaproveitar os caches entre cópias do projeto, configure `ATLAS_ASSET_CACHE` e `ATLAS_NOTICE_CACHE`, respectivamente. Para exigir o uso local apenas dos avisos, execute `ATLAS_NOTICE_OFFLINE=1 make build-frontend`. Se um arquivo faltar, faça uma compilação com acesso à internet para completar o cache.

| Referência | O que conferir |
| --- | --- |
| [Origem das fontes](../../services/frontend/scripts/assets/catalog/fonts.ts) | Endereços, versões e hashes das fontes e das licenças. |
| [Texto oficial da OFL](https://openfontlicense.org/open-font-license-official-text/) | Condições para incorporar e distribuir as fontes. |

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
