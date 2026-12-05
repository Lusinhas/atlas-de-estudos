# Guia de desenvolvimento

Use este guia para localizar o código de uma funcionalidade e escolher a verificação que cobre a mudança. Parta de um ambiente com as dependências instaladas e execute os comandos na raiz do repositório. [Configuração inicial](../README.md#rodar-no-seu-computador) · [Convenções do repositório](../AGENTS.md)

## Da página do simulado ao D1

1. Ao abrir `/simulados`, o roteador React monta a área de simulados. O formulário coleta banca, assunto e quantidade. Ao iniciar, a sessão pede à API um caderno e guarda as referências das questões sorteadas junto com o estado da tentativa. [Rotas do site](../services/frontend/app/routes.ts) · [Campos do formulário](../services/frontend/src/features/practice/simulation/setup/fields.tsx) · [Operações da sessão](../services/frontend/src/features/practice/simulation/session/operations.ts)
2. O cliente envia `GET /api/simulations?institution=…&subject=…&count=…` e busca cada questão por `GET /api/simulations/{id}`. O Worker do frontend encaminha essas requisições ao Worker do backend pelo binding `API`. O Axum associa cada método ao seu handler, que obtém o binding `DB` e chama a funcionalidade. [Cliente HTTP](../services/frontend/src/features/practice/simulation/data/requests.ts) · [Worker do frontend](../services/frontend/worker/index.ts) · [Handlers Axum](../services/backend/src/platform/routes/student/simulation.rs)
3. A API valida os filtros, vincula os valores à consulta D1 e sorteia as questões elegíveis. O sorteio e a leitura compartilham regras de elegibilidade com a correção. [Consulta de sorteio e leitura](../services/backend/src/features/simulation/paper.rs) · [Regras compartilhadas](../services/backend/src/features/simulation/mod.rs) · [Instruções preparadas](../services/backend/src/platform/database/records.rs)
4. Ao corrigir, o cliente envia `POST /api/simulations` com o ID, a revisão e a escolha de cada questão, usando `null` para uma resposta omitida. A correção compara a revisão recebida com a do acervo atual e devolve o resultado ao navegador. O caso HTTP cobre uma questão alterada entre o sorteio e a correção. [Correção na API](../services/backend/src/features/simulation/grading.rs) · [Revisões no D1](../services/backend/migrations/0005_simulations.sql) · [Cenário HTTP](../tests/http/public/simulation.ts)

### Onde fazer a alteração

| Tipo de mudança | Onde começar |
| --- | --- |
| Rótulo, campo, mensagem ou interação | Edite o formulário ou a tela que apresenta a etapa. Para mudanças na tentativa salva, leia primeiro o armazenamento local. [Formulário](../services/frontend/src/features/practice/simulation/setup/fields.tsx) · [Fluxo](../services/frontend/src/features/practice/simulation/flow/workspace.tsx) · [Armazenamento](../services/frontend/src/features/practice/simulation/data/storage.ts) |
| Parâmetro de busca ou formato da resposta | Confira o contrato, o cliente HTTP e a leitura dos parâmetros na API. Uma mudança de contrato pode exigir ajustes nos dois serviços. [Referência da API](api.md) · [Cliente HTTP](../services/frontend/src/features/practice/simulation/data/requests.ts) · [Sorteio](../services/backend/src/features/simulation/paper.rs) |
| Regra de seleção ou correção | Altere a regra no domínio Rust. Por exemplo, para mudar o limite de questões, confira o formulário, o sorteio e a validação da tentativa, que usa o mesmo limite. [Limites do simulado](../services/backend/src/features/simulation/mod.rs) · [Validação da tentativa](../services/backend/src/features/simulation/grading.rs) · [Testes de entrada](../services/backend/tests/simulation/inputs.rs) |
| Esquema ou atualização de revisão | Leia a migração existente e verifique o comportamento em uma base com registros. [Revisões do simulado](../services/backend/migrations/0005_simulations.sql) · [Teste de reaplicação de migrações](../tests/http/migrations.ts) |

## Escolher e repetir uma verificação

| Quero verificar | Comando |
| --- | --- |
| Validação da tentativa em Rust | `(cd services/backend && cargo test --locked --lib simulation::inputs)` |
| Contrato HTTP, elegibilidade e revisões com D1 local | `make build && make test-backend` |
| Fluxo do simulado no Chromium, da escolha da banca até o registro do erro | `make build && bun run --bun --cwd tests browser browser/simulation.spec.ts --project=desktop` |
| Formatação, lint e tipos do frontend | `make check-frontend` |
| Formatação, lint e tipos dos testes e scripts | `make check-scripts` |
| Verificações completas antes da revisão | `make check` |

O teste Rust compila a biblioteca para rodar os casos de entrada. `make test-backend` e o comando do Playwright usam os Workers já compilados. Se só um serviço mudou e o outro já está compilado, rode `make build-backend` ou `make build-frontend` antes de repetir o teste. `make test` compila os dois Workers e executa os testes Rust, das bibliotecas Bun, HTTP e de navegador em desktop e celular. [Makefile](../Makefile)

Os testes HTTP e Playwright iniciam um servidor local e criam dados temporários próprios. O Playwright usa a porta 8790 por padrão e requer o Chromium preparado conforme o guia inicial. Acrescente `--list` ao comando focado para conferir a seleção de testes ou troque `--project=desktop` por `--project=mobile` para repetir o caso no projeto para celular. [Preparar o Chromium](../README.md#verificar-uma-alteração) · [Configuração do Playwright](../tests/playwright.config.ts) · [Teste de navegador do simulado](../tests/browser/simulation.spec.ts)
