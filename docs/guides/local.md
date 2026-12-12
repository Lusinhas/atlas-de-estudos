# Instalação local

Este guia mostra como abrir o Atlas no seu próprio computador. Use-o para conhecer a plataforma, testar uma mudança ou ensaiar uma configuração sem mexer no site publicado.

No computador, o Atlas roda do mesmo jeito que na Cloudflare. São dois programas, chamados **Workers**: o **frontend** mostra as páginas e repassa os pedidos de `/api/` ao **backend**, que atende a API. O banco de dados (o **D1**) e os arquivos de mídia (o **R2**) ficam numa pasta do projeto, `.atlas/state`.

## Antes de começar

Você precisa de um terminal com Bash, do **Bun 1.4.5**, do **rustup** e do GNU Make. O [guia de publicação](deployment.md#1-preparar-o-computador) explica como instalar cada um no Windows, no macOS e no Linux. Não é preciso ter conta na Cloudflare para usar o Atlas localmente.

Rode todos os comandos deste guia na pasta raiz do projeto, a que contém o arquivo `Makefile`.

## Quero abrir o Atlas pela primeira vez

1. Instale as dependências e prepare o banco local:

   ```sh
   make setup
   ```

   O comando instala os pacotes exatamente nas versões registradas e cria as tabelas do banco local.

2. Crie a primeira conta de administrador:

   ```sh
   make admin
   ```

   O terminal mostra o e-mail do administrador, `admin@atlas.test`, e uma senha gerada na hora. Na primeira vez, mostra também um segundo acesso, o **editor do modo aberto**, usado na área editorial quando o acervo está aberto a visitantes. Guarde as duas senhas: elas não aparecem de novo.

3. Compile e inicie o site:

   ```sh
   make dev
   ```

   A primeira compilação precisa de internet para baixar as fontes. Quando terminar, o terminal mostra `Atlas em http://127.0.0.1:8787`.

4. Abra `http://127.0.0.1:8787` no navegador, selecione **Entrar** e use o e-mail e a senha do administrador. A mesma conta abre a **Área editorial**.

5. Para desligar o site, volte ao terminal e aperte **Ctrl+C**.

**Se algo der errado:** se `make admin` disser que não conseguiu criar o administrador, o banco já tem um administrador ou o e-mail já está em uso. Use a senha que você guardou ou crie um estado separado, como explica a seção [Quero um ambiente de teste separado](#quero-um-ambiente-de-teste-separado).

## Quero usar o Atlas de novo depois

| Comando | Quando usar |
| --- | --- |
| `make dev` | Compila de novo, aplica as mudanças do banco e inicia o site. Use depois de atualizar o código. |
| `make serve` | Inicia o site com a última compilação, sem compilar. É mais rápido. |
| `make dev PORT=8800` | Inicia o site em outra porta, aqui a 8800. |
| `make help` | Lista todos os comandos disponíveis. |

O caderno de estudos fica ligado ao endereço do site no navegador. Para reencontrá-lo, abra sempre o mesmo endereço, com o mesmo protocolo, domínio e porta.

## Quero um ambiente de teste separado

A variável `STATE` escolhe a pasta onde ficam o banco, as contas e os arquivos. Com outra pasta, você testa à vontade sem tocar nos seus estudos.

```sh
export STATE="$PWD/.atlas/ensaio"
make migrate
ATLAS_ADMIN_EMAIL=admin@atlas.test ATLAS_ADMIN_USER=editora make admin
make dev PORT=8801
```

O que cada linha faz:

1. `export STATE=…` escolhe a pasta `.atlas/ensaio` para este terminal.
2. `make migrate` cria as tabelas do banco nessa pasta.
3. `make admin` cria o administrador com o e-mail de `ATLAS_ADMIN_EMAIL` e o editor do modo aberto com o nome de `ATLAS_ADMIN_USER`. Sem essas variáveis, o e-mail é `admin@atlas.test` e o nome editorial é `editor`.
4. `make dev PORT=8801` inicia o site na porta 8801.

Abra `http://127.0.0.1:8801/` e entre com o e-mail e a senha do administrador. Se você abrir o acervo para visitantes, entre na área editorial pelo nome editorial e pela senha dele.

O comando `make admin` nunca apaga contas. Ele para sem criar nada se o e-mail já pertencer a alguém ou se já existir um administrador. Desligue o site com **Ctrl+C** antes de mover ou copiar a pasta do estado.

A pasta do estado também guarda as chaves secretas locais, `student-mfa.key` e `notebook.key`. Elas protegem os autenticadores e os cadernos. Se copiar o estado para outro lugar, copie as chaves junto.

Para abrir um estado que usa outro nome de bucket R2, informe o nome:

```sh
ATLAS_LOCAL_BUCKET=nome-do-bucket make dev
```

## Quero conferir se o site está respondendo

Com o site ligado, abra outro terminal na pasta do projeto:

```sh
curl -fsS http://127.0.0.1:8787/api/health
```

O comando consulta a saúde da API. A resposta deve trazer o campo `status` com o valor `ok`.

```sh
curl -i 'http://127.0.0.1:8787/api/questions?page=1&pageSize=10'
```

O comando pede a primeira página de questões. Na configuração inicial, a resposta é **HTTP 401**, porque o acervo exige login e o terminal não está conectado. Com o acervo aberto a visitantes, a resposta é uma lista, vazia até alguém cadastrar a primeira questão. As questões criadas pelos testes automáticos existem só durante os testes, em pastas temporárias.

## Quero compilar sem internet

Na primeira compilação, o Atlas baixa as fontes Plus Jakarta Sans, Instrument Sans e Schibsted Grotesk, as licenças delas e a licença dos ícones do IBM Carbon. Cada arquivo vem de um endereço fixo e tem a sua impressão digital (SHA-256) conferida. Os originais ficam em `services/frontend/.atlas/assets` e são copiados sem mudança para `services/frontend/dist`. As ilustrações são desenhadas pelo próprio Atlas no navegador e não passam por esse processo.

Depois da primeira compilação, você pode compilar sem internet:

```sh
ATLAS_ASSET_OFFLINE=1 make build PART=frontend
```

O comando usa só os arquivos já baixados, das fontes e dos avisos de licença, e confere cada um antes de usar.

| Variável | Para que serve |
| --- | --- |
| `ATLAS_ASSET_OFFLINE=1` | Usa só os arquivos já baixados, das fontes e dos avisos de licença. |
| `ATLAS_NOTICE_OFFLINE=1` | Usa só os avisos de licença já baixados. As fontes ainda podem ser baixadas. |
| `ATLAS_ASSET_CACHE` | Escolhe outra pasta para guardar as fontes, para reaproveitá-las entre cópias do projeto. |
| `ATLAS_NOTICE_CACHE` | Escolhe outra pasta para guardar os avisos de licença. |

Se faltar algum arquivo, compile uma vez com internet para completar a cópia.

| Referência | O que conferir |
| --- | --- |
| [Origem das fontes](../../services/frontend/scripts/assets/catalog/fonts.ts) | Endereços, versões e impressões digitais das fontes e das licenças. |
| [Texto oficial da OFL](https://openfontlicense.org/open-font-license-official-text/) | Condições para usar e distribuir as fontes. |
| [Publicar na Cloudflare](deployment.md) | Colocar o Atlas no ar depois de testar localmente. |
