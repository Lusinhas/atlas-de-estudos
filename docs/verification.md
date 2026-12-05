# Verificar código, comportamento e aparência

## Verificações de desenvolvimento

```sh
bun run --cwd tests chromium --only-shell
make check
make test
```

O primeiro comando prepara o Chromium do Playwright. Em Linux sem as bibliotecas de sistema, acrescente `--with-deps`. Os testes de integração iniciam Workers isolados e usam um banco e um bucket temporários. Os testes de navegador percorrem o frontend nas dimensões de um computador e de um celular.

| Tarefa | Comando |
| --- | --- |
| Conferir a árvore de módulos ou o espaçamento | `make check-tree`, `make check-space` |
| Verificar a formatação e executar Clippy nos testes nativos e no Worker WebAssembly | `make check-rust` |
| Verificar Biome e tipos | `make check-ts` |
| Executar testes Rust de domínio e migrações e testes Bun do frontend | `make test-unit` |
| Testar a API via HTTP em Rust e a interface em Chromium após compilar | `make test-http`, `make test-browser` |
| Consultar avisos das dependências | `make audit`, com cargo-audit instalado |

## Origem da implementação

O primeiro commit da reconstrução, `e98e480`, tem somente a licença e as instruções de contribuição. Os contratos públicos, os metadados do armazenamento e a observação da plataforma orientam o código novo. As ilustrações, as fontes e o conteúdo educacional conservam sua identidade e seus créditos.

Com o histórico do repositório disponível, `make check-origin` compara arquivos de fontes e testes contra a antiga `master` e a PR de restauração. Para escolher outras revisões, use `make check-origin REFERENCES="base1 base2"`. A ferramenta compara o conteúdo completo por SHA-256 e procura sequências de 80 tokens iguais. A contagem de semelhanças depende da janela, dos arquivos e das revisões informadas. Uma correspondência merece leitura no contexto, especialmente em tipos públicos, migrações e configurações de ferramentas.

## Comparar duas interfaces

Com os dois endereços abertos sobre acervos equivalentes, execute na raiz:

```sh
bun tests/visual/index.ts http://127.0.0.1:8800 http://127.0.0.1:8787 inicio curso
```

Omitir os nomes no final percorre todas as páginas cadastradas na suíte. Para conferir o conteúdo após a rolagem, acrescente `--position=middle` ou `--position=bottom`. O padrão é `top`. O comparador abre cada tela em 1440 × 900 e 390 × 844. Ele espera as fontes e as imagens visíveis e captura a janela com movimento reduzido. As imagens de referência, a página candidata, os mapas de diferença e o relatório JSON ficam em `.atlas/visual`. O relatório separa pixels alterados de diferenças maiores que 16 níveis em algum canal de cor. O comando sinaliza falha quando uma origem não retorna o status esperado, falta o título principal, uma imagem visível não carrega, existe transbordamento horizontal ou o navegador registra um erro. O relatório identifica a origem e a posição da rolagem de cada problema.

O tamanho e o conteúdo dos catálogos afetam a comparação. Confira também a abertura e o fechamento dos painéis, a navegação por teclado e a leitura após desligar a rede. Esses comportamentos podem mudar mesmo com uma imagem estática idêntica.

[Casos visuais](../tests/visual/cases.ts) · [Fluxos Playwright](../tests/browser) · [Verificadores de origem](../scripts/origin)
