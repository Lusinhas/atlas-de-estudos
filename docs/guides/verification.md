# Verificar código, comportamento e aparência

## O que bloqueia a publicação

O workflow **Atlas** roda nas pull requests. Em um push na `master`, o workflow de publicação chama a mesma verificação para o commit que vai ao ar. As três primeiras etapas começam em paralelo.

| Etapa | O que precisa passar |
| --- | --- |
| Código e dependências | Validação dos workflows com actionlint, estrutura e espaçamento, rustfmt, Clippy nativo e WebAssembly, Biome, TypeScript, comparação de origem, cargo-deny, cargo-audit e auditoria dos três lockfiles Bun (frontend, scripts e testes). |
| Compilação dos testes da API | Nextest compila e arquiva os executáveis das suítes Rust descobertas pelo Cargo. O Cargo também executa os testes de documentação. |
| Compilação dos Workers | Compila o backend WebAssembly em release, prepara o frontend e guarda os arquivos dos dois Workers. As ilustrações são recuperadas nos runners que as usam. |
| Contratos da API e testes Bun | Executa os binários Rust já compilados, os testes do frontend e da publicação, e recupera um acervo em outro banco D1 e bucket R2 locais. |
| Navegador no computador e Navegador no celular | Os cenários de cada dispositivo são distribuídos em duas partes. Quatro runners executam a matriz em paralelo. Cada um usa até quatro processos, de acordo com os núcleos disponíveis, e todas as partes precisam passar. Um teste Playwright marcado com `.only` faz o CI falhar. |
| Comparação com produção | Confere conteúdo, aparência, posição horizontal e semântica das regiões anônimas em duas larguras. Compara o acervo quando aberto e verifica a capa e a recusa do acervo quando restrito. |
| Pacotes de produção | Exige o sucesso de todas as etapas, baixa os mesmos Workers em um runner limpo e executa `wrangler deploy --dry-run` para o backend e o frontend. |

Os testes de renderização percorrem 33 telas e estados com um acervo temporário, incluindo as quatro abas da aula. Durante a rolagem, verificam o título, os erros de JavaScript, as requisições, as imagens e a largura da página. O botão de sincronização tem uma imagem de referência para cada tamanho de tela. Em caso de falha visual, o GitHub guarda as capturas para inspeção por sete dias.

O job de compilação dos Workers prepara o cache de pacotes do Bun para os demais runners. O GitHub identifica o cache pelo sistema, pela arquitetura, pela versão do Bun e pelos três lockfiles. Depois de uma mudança nas dependências, a instalação pode recuperar pacotes do cache anterior e busca as versões que faltam. Cada instalação continua usando `--frozen-lockfile`.

Entre execuções, o cache do Cargo reaproveita as dependências compatíveis com a toolchain e o perfil de cada job. Na mesma execução, os testes nativos viajam com suas bibliotecas já vinculadas no arquivo do Nextest. O runner de integração pode executá-los sem compilar Rust. O Worker usa bibliotecas geradas separadamente para WebAssembly. A compilação do frontend começa junto com a do backend. O CI mantém caches separados para as fontes OFL e os avisos de licença. O build verifica a integridade dos avisos recuperados e baixa as versões que faltarem. As ilustrações ficam fora do cache e do ZIP dos Workers. Os runners de integração, navegador, paridade, simulação e publicação recuperam as imagens das fontes oficiais e conferem o SHA-256 antes de usar o frontend. As auditorias consultam os avisos disponíveis a cada execução. O pacote aprovado é o que segue para a publicação na `master`.

| Referência | O que consultar |
| --- | --- |
| [Workflow de verificação](../../.github/workflows/verify.yml) | Etapas executadas pelo CI, suas dependências e os artefatos gerados. |
| [Configuração da produção](operations.md) | Variáveis e sequência de publicação dos Workers. |

## Verificações de desenvolvimento

```sh
make chromium
make install-deny
make check
make test
```

Os dois primeiros comandos preparam o Chromium do Playwright e instalam a versão fixada do cargo-deny. Em Linux sem as bibliotecas de sistema, use `bun run --cwd tests chromium --only-shell --with-deps`. Os testes de integração iniciam Workers isolados e usam um banco e um bucket temporários. Os testes de navegador percorrem o frontend nas dimensões de um computador e de um celular.

| Tarefa | Comando |
| --- | --- |
| Verificar se cada arquivo do projeto tem uma entrada no mapa para agentes | `make check-docs` |
| Conferir a árvore de módulos ou o espaçamento | `make check-tree`, `make check-space` |
| Verificar a formatação e executar Clippy nos testes nativos e no Worker WebAssembly | `make check-rust` |
| Conferir avisos, licenças, versões e origens das crates do backend | `make check-deny` |
| Verificar Biome e tipos | `make check-ts` |
| Executar testes Rust de domínio e migrações e testes Bun do frontend | `make test-unit` |
| Testar a API via HTTP em Rust e a interface em Chromium após compilar | `make test-http`, `make test-browser` |
| Conferir a sintaxe e as expressões do GitHub Actions | `make check-workflows`, com actionlint instalado |
| Testar a ordem de publicação, os bindings e a interrupção após falha | `make test-operations` |
| Exportar, restaurar e verificar um acervo de teste em dois ambientes locais | `make test-recovery` |
| Testar só um dispositivo | `bun run --cwd tests browser --project=celular` ou `--project=computador` |
| Consultar avisos das dependências | `make audit`, com cargo-audit instalado |

O cenário de recuperação de senha usa o executável `openssl` para emitir um certificado de curta duração para `127.0.0.1`. O navegador reconhece a chave desse cenário e o cliente da caixa de saída verifica o certificado. Os Workers e as mensagens do Miniflare ficam no computador do teste.

## Política de dependências Rust

`make check` inclui `make check-deny`. A política examina o grafo resolvido a partir do lockfile do backend e rejeita vulnerabilidades, versões retiradas do registro, licenças fora da lista permitida, versões declaradas com curinga e registros ou repositórios Git fora da lista aprovada. As versões transitivas duplicadas geram avisos. No lockfile atual, elas vêm de gerações distintas das dependências criptográficas, do roteador Axum e de macros Rust. No CI, o arquivo binário oficial do cargo-deny fica em cache e tem seu SHA-256 conferido antes de cada uso.

`make audit` continua consultando o RustSec com cargo-audit e os três lockfiles Bun. O aviso de manutenção do Chrono, dependência do Workers Rust SDK, continua aparecendo em cargo-audit. A política do cargo-deny registra somente a exceção desse aviso até que o SDK deixe de depender do Chrono ou haja outra versão que resolva o aviso.

| Dependências | O que conferir |
| --- | --- |
| [Política do backend](../../services/backend/deny.toml) | Regras e exceções aplicadas às dependências Rust do Atlas. |
| [Release do cargo-deny](https://github.com/EmbarkStudios/cargo-deny/releases/tag/0.22.3) | Versão e binários oficiais usados no CI. |
| [Aviso RUSTSEC-2026-0543](https://rustsec.org/advisories/RUSTSEC-2026-0543.html) | Aviso sobre a manutenção do Chrono. |

## Origem da implementação

O primeiro commit da reconstrução tem somente a licença e as instruções de contribuição. Os contratos públicos, os metadados do armazenamento e a observação da plataforma orientam o código novo. As ilustrações, as fontes e o conteúdo educacional conservam sua identidade e seus créditos.

`make check-origin` compara arquivos de fontes e testes contra duas revisões fixas, a antiga `master` e a PR de restauração. Em um clone raso, o comando busca em `origin` apenas as revisões que faltam. Para escolher outras revisões, use `make check-origin REFERENCES="base1 base2"`. A ferramenta compara o conteúdo completo por SHA-256 e procura sequências de 80 tokens iguais. A contagem de semelhanças depende da janela, dos arquivos e das revisões informadas. Uma correspondência merece leitura no contexto, especialmente em tipos públicos, migrações e configurações de ferramentas.

## Conferir o que deve continuar igual à produção

A partir da raiz do projeto, com as dependências instaladas e acesso à internet, execute a comparação usada pelas pull requests. A primeira linha prepara o navegador.

```sh
make chromium
make parity PARITY_BASE=origin/master
```

O Chromium abre o frontend desta revisão e o Atlas publicado em `atlas.lucinhas.workers.dev`, a 1440 × 900 e 390 × 844. O roteiro consulta de forma anônima a política publicada antes de escolher o escopo.

- `public-catalog` compara as páginas selecionadas com o mesmo acervo público. Esse também é o escopo para a versão antiga, em que a rota de política ainda não existe.
- `public-home` compara os títulos, ilustrações, navegação, cartões, caderno e perguntas frequentes que a capa disponibiliza a visitantes. Abre uma pergunta frequente e confere se o catálogo e o OpenAPI devolvem HTTP 401 e se a biblioteca encaminha o visitante ao Início. O candidato usa os dois Workers compilados com um D1 local descartável. `make parity` prepara ambos localmente. O CI instala as dependências e reaproveita os artefatos da revisão com `PREBUILT=1`.

A comparação não usa cookies, login ou segredos da versão publicada. Erros de rede, política inválida ou divergência na recusa do acervo fazem a execução falhar. O log e o campo `scope` do relatório registram a cobertura. As jornadas autenticadas e as operações de escrita passam pelos Workers locais em `make test`. A sonda opcional verifica a disponibilidade publicada com uma conta de teste quando necessário.

No escopo `public-catalog`, a base de comparação indica quais arquivos mudaram. O roteiro sempre verifica regiões protegidas, como a navegação para aulas, as etapas de curso e o texto de um capítulo. Ele também verifica as regiões cadastradas dos componentes que a mudança preserva. Além das rotas fixas, a verificação consulta o catálogo para escolher cursos e aulas de Linguagens, Ciências Humanas e Ciências da Natureza, cadernos de bancas diferentes, questões e propostas de redação. Confere trechos do material nas duas páginas, o que permite identificar uma aula errada mesmo que o layout seja igual. Para executar **todo o inventário**, inclusive as regiões de componentes modificados, use `make parity` sem indicar uma base.

Depois de abrir a página, o roteiro também aciona os controles cadastrados de cada lado e espera o estado resultante. Ele inclui o sumário, exemplos, raciocínio de exercício, anotações, Aula rápida bloqueada, filtros, etapas de curso e treino, resolução de questão, comentários de modelo e ajuda de sincronização. A capa inclui uma pergunta frequente aberta e os estados de ponteiro em telas de desktop. A busca, o caderno e a estante offline têm verificações de foco.

As medições entre componentes usam a distância do fim da primeira caixa ao início da segunda e falham quando a diferença passa de 0,5 px. Elas incluem as notas da aula antes e depois de abrir, o botão de conclusão, o caderno e as listas adjacentes aos filtros. A largura intermediária de 900 px também percorre essas medições. O sumário da aula também é comparado a 900 e 320 px para detectar recortes em diferentes larguras da coluna de leitura. A captura de uma faixa por divisória detecta uma linha de um pixel mesmo quando a diferença ocupa uma parte pequena da janela.

Para incluir a gravação e a reabertura de uma anotação sintética, forneça a interface antiga já executando em uma origem de loopback. O relatório identifica essa etapa local. Ela trabalha com o armazenamento descartável de um contexto do Chromium e mantém a restrição de tráfego a GET.

```sh
make parity PARITY_LOCAL_REFERENCE=http://127.0.0.1:8788
```

Os fluxos de conta, a documentação OpenAPI e o caderno de erros têm verificações das próprias telas. As jornadas que precisam de sessão, rede desativada ou escrita no servidor usam as suítes locais equivalentes. No painel redesenhado do Arquivo de provas, o seletor de banca mantém o nome, o destino, o foco e o estado selecionado nas duas versões. O novo controle tem área mínima de 44 × 44 px dentro do painel. Os cadernos e as regiões preservadas continuam na comparação de imagem.

Um endereço inacessível, uma região ausente, uma mudança de texto visível ou de estrutura acessível ou um deslocamento horizontal superior a meio pixel faz a comparação falhar. A verificação de imagem admite até 1% de pixels diferentes por região. O Chromium suaviza as letras em tons de cinza nas capturas sem monitor físico. O comparador mede a geometria original e alinha os dois recortes à grade de pixels antes de fotografar. O relatório registra o caminho da página, o dispositivo e a região. As imagens de referência, as capturas da candidata e os mapas de diferença ficam em `.atlas/parity/`. Em caso de falha no CI, baixe o artefato **comparacao-producao-…** na página da execução.

| Comparação com produção | O que verificar |
| --- | --- |
| [Inventário das regiões](../../tests/suites/appearance/parity/selection/) | Quais partes de cada tela entram na comparação. |
| [Estados internos](../../tests/suites/appearance/parity/states/) | Quais ações precisam ser executadas antes de comparar a região. |
| [Descoberta de materiais](../../tests/suites/appearance/catalog/) | Como o roteiro seleciona cursos, aulas, provas, questões e redações. |
| [Leitura do acervo público](../../tests/suites/appearance/hosting/) | Como a versão em teste consulta o acervo público da versão de referência. |
| [Monitoramento](monitoring.md) | Como executar a sonda opcional de leitura e anotação na versão publicada. |

## Comparar duas interfaces por página inteira

Use duas instâncias com acervos equivalentes. O exemplo compara a página inicial e a de curso.

```sh
make visual VISUAL_REFERENCE=http://127.0.0.1:8800 \
  VISUAL_CANDIDATE=http://127.0.0.1:8787 VISUAL_SCREENS="inicio curso"
```

Sem `VISUAL_SCREENS`, o comando percorre todas as páginas cadastradas na suíte. Para conferir o conteúdo após a rolagem, use `VISUAL_POSITION=middle` ou `VISUAL_POSITION=bottom`. O padrão é `top`. O comparador abre cada tela em 1440 × 900 e 390 × 844. Ele espera as fontes e as imagens visíveis e captura a janela com movimento reduzido. As imagens de referência, a página candidata, os mapas de diferença e o relatório JSON ficam em `.atlas/visual`. O relatório separa pixels alterados de diferenças maiores que 16 níveis em algum canal de cor. O comando sinaliza falha quando uma origem não retorna o status esperado, falta o título principal, uma imagem visível não carrega, existe transbordamento horizontal ou o navegador registra um erro. O relatório identifica a origem e a posição da rolagem de cada problema.

O tamanho e o conteúdo dos catálogos afetam a comparação. Confira também a abertura e o fechamento dos painéis, a navegação por teclado e a leitura após desligar a rede. Esses comportamentos podem mudar mesmo com uma imagem estática idêntica.

| Suíte ou ferramenta | O que consultar |
| --- | --- |
| [Casos visuais](../../tests/suites/appearance/visual/cases/) | Telas e estados percorridos na captura. |
| [Jornadas dos estudantes](../../tests/suites/features/) | Fluxos de uso exercitados no navegador. |
| [Verificadores de origem](../../scripts/origin) | Critérios usados para comparar o código com revisões anteriores. |

## Explorar as interações automaticamente

`make parity` executa a comparação de regiões e a exploração de interações. A exploração começa após a aprovação das regiões. Se a comparação falhar, o comando termina e preserva o relatório dessa etapa. Para executar só uma parte, use `make parity-regions` ou `make parity-interactions`.

A etapa publicada abre páginas sem credenciais e permite apenas leituras. As etapas descartáveis usam Workers históricos e da candidata, com D1 e R2 novos por caminho explorado e dados fictícios equivalentes nos fluxos comuns. O navegador abre um contexto independente para cada lado. As URLs e os cookies são válidos apenas até o descarte do par.

Prepare o checkout histórico em outro diretório. O CI fixa a versão `a3e90d47f0beec4a4e6c1baeb6804b29be0534ab`. Nesse checkout, compile sem aplicar migrações ou carregar dados de produção.

```sh
bun run install:all
bun run --bun build
```

Na raiz da candidata, configure as duas entradas e execute a exploração. O checkout histórico não inclui a distribuição de ilustrações e fontes. Assim como no CI, compartilhe esses recursos do build local sem sobrescrever arquivos do checkout histórico, mantendo seus Workers e migrações originais. O logotipo histórico vem do commit em que esse arquivo foi publicado no Git. Pedidos antigos ao CDN de ilustrações recebem a obra correspondente do catálogo local quando há correspondência exata de URL.

```sh
export ATLAS_LEGACY_ROOT=/caminho/do/checkout-historico
export ATLAS_LEGACY_REVISION=a3e90d47f0beec4a4e6c1baeb6804b29be0534ab
make build
git fetch --no-tags --depth=1 origin c1df92f98d92de1d8e7010b5f3d04c6802f9c422
git show c1df92f98d92de1d8e7010b5f3d04c6802f9c422:services/web/public/atlas.svg \
  > "$ATLAS_LEGACY_ROOT/services/web/build/client/atlas.svg"
for directory in art fonts; do
  destination="$ATLAS_LEGACY_ROOT/services/web/build/client/$directory"
  mkdir -p "$destination"
  cp -an "services/frontend/dist/$directory/." "$destination/"
done
make PREBUILT=1 parity-interactions
```

| Configuração | Efeito |
| --- | --- |
| `ATLAS_TRAVERSAL_OUT` | Diretório dos relatórios e evidências. O padrão é `.atlas/traversal`. |
| `ATLAS_TRAVERSAL_RESUME=1` | Retoma a fila registrada para a mesma revisão e configuração. |
| `ATLAS_TRAVERSAL_STAGE` | Limita a execução a `published`, `public`, `editor`, `student` ou `simulation`. As últimas quatro etapas usam somente Workers locais. |
| `ATLAS_TRAVERSAL_STATES`, `ATLAS_TRAVERSAL_ACTIONS` e `ATLAS_TRAVERSAL_MS` | Controlam o orçamento adicional por etapa, dispositivo e preferência de movimento. Sem essas variáveis, a execução local continua até esgotar a fila. O CI define 80 estados, 300 ações e 120.000 ms para cada combinação. |

O relatório inclui os estados visitados, a fila restante, as ações sem par, os destinos acessíveis e as diferenças de layout e movimento. O comando sinaliza pendência se houver diferenças, fila por explorar ou uma referência indisponível. A exploração usa entradas representativas. Contas de estudante e simulados podem existir somente na candidata. A execução registra a ausência histórica e mantém essas interações como cobertura sem comparação. Fluxos que exigem transferência de arquivos, serviços externos ou Service Worker precisam de testes específicos.

### Como ler as diferenças de movimento

Cada ação descoberta pode produzir movimento no controle, num painel irmão ou em outro elemento da página. O relatório traz as trajetórias dos dois lados, o intervalo em milissegundos e a propriedade que mudou. Os casos dirigidos também repetem abertura e fechamento, entrada e saída do ponteiro e foco e perda de foco. A preferência por movimento reduzido é definida antes de abrir a página.

O Chromium amostra as mudanças entre 0 e 850 ms, com mais pontos para efeitos CSS ou Web Animations que duram além desse intervalo. Os números são variações em relação à primeira amostra. Por exemplo, uma translação que começa em −4 px e termina em 0 px aparece como 0 a 4 px. O teste verifica os valores intermediários para detectar mudanças na curva mesmo quando as duas trajetórias chegam ao mesmo ponto.

| Medição | Tolerância |
| --- | --- |
| Duração declarada | 3 ms |
| Opacidade e escala | 0,04 |
| Rotação | 0,3 grau |
| Canais RGB e alfa | 5 unidades de cor e 0,035 de alfa |
| Posição e dimensão | 1,25 px |

Quando a ação carrega uma nova página, o comparador aguarda a resposta GET nos dois lados para medir a saída. Ele libera a leitura e mede a entrada no destino. Assim, o relatório distingue uma animação do link ou da barra de carregamento de uma animação da página que acabou de abrir.

A inspeção acompanha estilos computados, animações nativas e mudanças do DOM durante a interação. Animações desenhadas em canvas e quadros internos de vídeos e imagens animadas exigem uma verificação visual específica.
