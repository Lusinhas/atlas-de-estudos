SHELL := /bin/bash
.DEFAULT_GOAL := help
BUN ?= bun
WEB := services/frontend
API := services/backend
TARGET := wasm32-unknown-unknown
CARGO_DENY_VERSION := 0.22.3
LINT := ./node_modules/@biomejs/biome/bin/biome
INSTALL := $(BUN) run --bun bun install
MAKE_MODES := $(firstword -$(MAKEFLAGS))
SIMULATION := $(strip $(foreach flag,n q t,$(findstring $(flag),$(MAKE_MODES))))
CARGO_JOBSERVER := $(if $(SIMULATION),,+)
export STATE ?= $(CURDIR)/.atlas/state
export PORT ?= 8787
export VISUAL_REFERENCE ?= http://127.0.0.1:8800
export VISUAL_CANDIDATE ?= http://127.0.0.1:$(PORT)
export VISUAL_POSITION ?= top
export VISUAL_SCREENS
export WRANGLER_SEND_METRICS := false

.PHONY: help install install-bun install-worker install-deny setup build build-frontend build-backend art-frontend dev serve admin admin-plan migrate \
        check check-tree check-space check-docs check-origin check-rust check-deny check-ts check-workflows test test-unit \
        test-http test-browser test-frontend test-operations test-recovery chromium visual parity probe \
        audit plan deploy migrate-remote alerts alerts-plan

help: ## Listar todos os comandos disponíveis.
	@awk -F ' ## ' '/^[a-z][a-z-]*:/ { sub(/:.*/, "", $$1); printf "  make %-16s %s\n", $$1, $$2 }' $(MAKEFILE_LIST)

install: install-bun install-worker ## Instalar as dependências do Bun e as ferramentas Rust.

install-bun: ## Instalar as dependências JavaScript do frontend, dos scripts e dos testes.
	$(INSTALL) --cwd $(WEB) --frozen-lockfile
	$(INSTALL) --cwd scripts --frozen-lockfile
	$(INSTALL) --cwd tests --frozen-lockfile

install-worker: ## Instalar o compilador do Worker com a toolchain do backend.
	cd $(API) && rustup toolchain install --component rust-docs
	$(CARGO_JOBSERVER)cd $(API) && cargo install --locked --debug --version 0.9.0 worker-build

install-deny: ## Instalar a versão fixada do cargo-deny para as verificações locais.
	$(CARGO_JOBSERVER)cd $(API) && cargo install --locked --version $(CARGO_DENY_VERSION) cargo-deny

setup: install migrate ## Instalar as dependências e preparar o banco local.

migrate: ## Aplicar as migrações ao D1 local.
	$(BUN) scripts/src/index.ts migrate

admin: ## Criar o administrador inicial e o editor do modo aberto no banco local.
	$(BUN) scripts/src/index.ts admin

admin-plan: ## Preparar o SQL privado para o primeiro administrador de produção.
	$(BUN) scripts/src/index.ts admin-plan

serve: ## Iniciar os Workers usando a última compilação.
	$(BUN) scripts/src/index.ts serve

dev: build migrate ## Compilar, preparar o banco e iniciar o site local.
	$(BUN) scripts/src/index.ts serve

build: build-backend build-frontend ## Compilar o backend e o frontend.

build-backend: ## Compilar a API Rust para WebAssembly.
	$(CARGO_JOBSERVER)cd $(API) && worker-build --release --locked
	$(BUN) scripts/src/notices/index.ts

build-frontend: ## Compilar o site e preparar fontes e ilustrações.
	$(BUN) run --bun --cwd $(WEB) build

art-frontend: ## Preparar as ilustrações de um frontend já compilado.
	$(BUN) run --bun --cwd $(WEB) build --art-only

check: check-tree check-space check-docs check-rust check-deny check-ts ## Verificar código, tipos e política de dependências.

check-tree: ## Conferir a organização dos módulos e testes.
	$(BUN) scripts/src/index.ts verify tree

check-docs: ## Conferir se o mapa descreve os arquivos do projeto.
	$(BUN) scripts/src/index.ts verify docs

check-space: ## Conferir o espaçamento entre blocos de código.
	$(BUN) scripts/src/index.ts verify space

check-origin: ## Comparar as fontes com as revisões de referência.
	$(BUN) scripts/src/index.ts origin $(REFERENCES)

check-rust: ## Executar rustfmt e Clippy em código nativo e WebAssembly.
	$(CARGO_JOBSERVER)cd $(API) && cargo fmt --check
	$(CARGO_JOBSERVER)cd $(API) && cargo clippy --locked --all-targets -- -D warnings
	$(CARGO_JOBSERVER)cd $(API) && cargo clippy --locked --target $(TARGET) --all-targets -- -D warnings

check-deny: ## Conferir avisos, licenças, versões e origens das crates Rust.
	$(CARGO_JOBSERVER)cd $(API) && cargo deny --locked check

check-ts: ## Executar Biome e verificar os tipos com TypeScript.
	cd $(WEB) && $(BUN) "$(LINT)" check --error-on-warnings .
	cd tests && $(BUN) "$(LINT)" check --error-on-warnings . ../scripts/src ../scripts/package.json
	cd $(WEB) && $(BUN) ./node_modules/typescript/bin/tsc --noEmit
	cd tests && $(BUN) ./node_modules/typescript/bin/tsc --noEmit

check-workflows: ## Validar os workflows do GitHub Actions com actionlint.
	actionlint

test: build ## Compilar e rodar as suítes de backend, frontend e navegador.
	$(CARGO_JOBSERVER)cd $(API) && cargo test --locked
	$(MAKE) PREBUILT=1 test-frontend test-operations test-recovery test-browser

test-unit: test-frontend ## Testar domínio, migrações e componentes com Rust e Bun.
	$(CARGO_JOBSERVER)cd $(API) && cargo test --locked --lib --test catalog --test database

test-frontend: ## Rodar os testes do frontend com Bun.
	cd $(WEB) && $(BUN) test ./tests

test-operations: ## Conferir a publicação e a recuperação de erros do Wrangler.
	$(BUN) test --path-ignore-patterns='**/*.spec.ts' \
		--path-ignore-patterns='**/recovery/*.test.ts' ./tests/suites

test-recovery: ## Recuperar um acervo de teste em outro D1 e R2 locais.
	cd tests && $(BUN) test ./suites/platform/recovery

test-http: ## Testar os contratos HTTP contra os Workers compilados.
	$(CARGO_JOBSERVER)cd $(API) && cargo test --locked --test http

test-browser: ## Percorrer os fluxos de desktop e celular no Chromium.
	$(BUN) run --bun --cwd tests browser

chromium: ## Instalar o Chromium usado pelos testes.
	$(BUN) run --bun --cwd tests chromium --only-shell

visual: ## Comparar as telas de duas instâncias do Atlas.
	$(BUN) tests/suites/appearance/visual/index.ts "$$VISUAL_REFERENCE" "$$VISUAL_CANDIDATE" \
		"--position=$$VISUAL_POSITION" $$VISUAL_SCREENS

audit: ## Consultar os avisos de segurança das dependências.
	$(CARGO_JOBSERVER)cd $(API) && cargo audit
	$(BUN) audit --cwd $(WEB)
	$(BUN) audit --cwd scripts
	$(BUN) audit --cwd tests

ifneq ($(PREBUILT),1)
plan deploy test-recovery: build
parity parity-regions parity-interactions: build
endif

.PHONY: parity-regions parity-interactions parity-full

parity: export ATLAS_TRAVERSAL_FAIL_FAST := 1
parity: ## Medir a paridade de regiões e explorar as interações.
	+$(MAKE) PREBUILT=1 parity-regions
	+$(MAKE) PREBUILT=1 parity-interactions

parity-regions: ## Comparar as regiões públicas com a produção.
	$(BUN) tests/suites/appearance/parity/index.ts

parity-interactions: ## Explorar páginas e estados com orçamento e relatório retomável.
	$(BUN) tests/suites/appearance/parity/traversal/index.ts

parity-full: parity-interactions

probe-health: ## Medir a prontidão do D1 e do R2 pelo domínio do Atlas.
	$(BUN) tests/suites/platform/probe/availability/index.ts

.PHONY: probe-health

probe: ## Conferir uma aula e o caderno em um navegador temporário.
	$(BUN) tests/suites/platform/probe/index.ts

plan: ## Simular a publicação dos dois Workers.
	$(BUN) scripts/src/index.ts plan

deploy: ## Publicar os dois Workers no ambiente configurado.
	$(BUN) scripts/src/index.ts deploy

migrate-remote: ## Aplicar as migrações ao D1 remoto configurado.
	$(BUN) scripts/src/index.ts migrate-remote

alerts-plan: ## Exibir o plano local de monitoramento da conta Cloudflare.
	$(BUN) scripts/src/index.ts alerts-plan

alerts: ## Cadastrar o destino de webhook no Cloudflare Alerts.
	$(BUN) scripts/src/index.ts alerts
