SHELL := /bin/bash
.DEFAULT_GOAL := help

BUN ?= bun
WEB := services/frontend
API := services/backend
TARGET := wasm32-unknown-unknown
CARGO_DENY_VERSION := 0.22.3
HTTP_THREADS ?= 2

export STATE ?= $(CURDIR)/.atlas/state
export PORT ?= 8787
export WRANGLER_SEND_METRICS := false

MAKE_MODES := $(firstword -$(MAKEFLAGS))
SIMULATION := $(strip $(foreach flag,n q t,$(findstring $(flag),$(MAKE_MODES))))
CARGO_JOBSERVER := $(if $(SIMULATION),,+)
CARGO := $(CARGO_JOBSERVER)cd $(API) &&
ATLAS := $(BUN) scripts/src/index.ts
INSTALL := $(BUN) run --bun bun install
LINT := $(BUN) "./node_modules/@biomejs/biome/bin/biome" check --error-on-warnings
TYPES := $(BUN) ./node_modules/typescript/bin/tsc --noEmit

.PHONY: help setup install install-bun install-worker install-deny chromium migrate admin \
        dev serve build build-backend build-frontend \
        check check-tree check-space check-docs check-ts check-rust check-deny check-origin \
        check-workflows audit \
        test test-unit test-frontend test-http test-browser test-operations test-recovery \
        plan deploy migrate-remote admin-plan alerts-plan alerts probe probe-health

##@ Preparação

help: ## Listar todos os comandos disponíveis.
	@awk -F ' ## ' '/^##@/ { printf "\n%s\n", substr($$0, 5) } \
		/^[a-z][a-z-]*:.* ## / { sub(/:.*/, "", $$1); printf "  make %-16s %s\n", $$1, $$2 }' \
		$(MAKEFILE_LIST)

setup: install migrate ## Instalar as dependências e preparar o banco local.

install: install-bun install-worker ## Instalar as dependências do Bun e as ferramentas Rust.

install-bun: ## Instalar as dependências JavaScript do frontend, dos scripts e dos testes.
	$(INSTALL) --cwd $(WEB) --frozen-lockfile
	$(INSTALL) --cwd scripts --frozen-lockfile
	$(INSTALL) --cwd tests --frozen-lockfile

install-worker: ## Instalar o compilador do Worker com a toolchain do backend.
	cd $(API) && rustup toolchain install --component rust-docs
	$(CARGO) cargo install --locked --debug --version 0.9.0 worker-build

install-deny: ## Instalar a versão fixada do cargo-deny para as verificações locais.
	$(CARGO) cargo install --locked --version $(CARGO_DENY_VERSION) cargo-deny

chromium: ## Instalar o Chromium usado pelos testes.
	$(BUN) run --bun --cwd tests chromium --only-shell

migrate: ## Aplicar as migrações ao D1 local.
	$(ATLAS) migrate

admin: ## Criar o administrador inicial e o editor do modo aberto no banco local.
	$(ATLAS) admin

##@ Execução local

dev: build migrate ## Compilar, preparar o banco e iniciar o site local.
	$(ATLAS) serve

serve: ## Iniciar os Workers usando a última compilação.
	$(ATLAS) serve

build: build-backend build-frontend ## Compilar o backend e o frontend.

build-backend: ## Compilar a API Rust para WebAssembly.
	$(CARGO) worker-build --release --locked
	$(BUN) scripts/src/notices/index.ts

build-frontend: ## Compilar o site e preparar as fontes.
	$(BUN) run --bun --cwd $(WEB) build

##@ Verificação

check: check-tree check-space check-docs check-rust check-deny check-ts ## Verificar código, tipos e política de dependências.

check-tree: ## Conferir a organização dos módulos e testes.
	$(ATLAS) verify tree

check-space: ## Conferir o espaçamento entre blocos de código.
	$(ATLAS) verify space

check-docs: ## Conferir se o mapa descreve os arquivos do projeto.
	$(ATLAS) verify docs

check-ts: ## Executar Biome e verificar os tipos com TypeScript.
	cd $(WEB) && $(LINT) .
	cd tests && $(LINT) . ../scripts/src ../scripts/package.json
	cd $(WEB) && $(TYPES)
	cd tests && $(TYPES)

check-rust: ## Executar rustfmt e Clippy em código nativo e WebAssembly.
	$(CARGO) cargo fmt --check
	$(CARGO) cargo clippy --locked --all-targets -- -D warnings
	$(CARGO) cargo clippy --locked --target $(TARGET) --all-targets -- -D warnings

check-deny: ## Conferir avisos, licenças, versões e origens das crates Rust.
	$(CARGO) cargo deny --locked check

check-origin: ## Comparar as fontes com as revisões de referência.
	$(ATLAS) origin $(REFERENCES)

check-workflows: ## Validar os workflows do GitHub Actions com actionlint.
	actionlint

audit: ## Consultar os avisos de segurança das dependências.
	$(CARGO) cargo audit
	$(BUN) audit --cwd $(WEB)
	$(BUN) audit --cwd scripts
	$(BUN) audit --cwd tests

##@ Testes

test: build ## Compilar e rodar as suítes de backend, frontend e navegador.
	$(CARGO) cargo test --locked
	$(MAKE) PREBUILT=1 test-http test-frontend test-operations test-recovery test-browser

test-unit: test-frontend ## Testar domínio, migrações e componentes com Rust e Bun.
	$(CARGO) cargo test --locked --lib --test catalog --test database

test-frontend: ## Rodar os testes do frontend com Bun.
	cd $(WEB) && $(BUN) test ./tests

test-http: ## Testar os contratos HTTP contra os Workers compilados.
	$(CARGO) cargo test --locked --test http -- --test-threads=$(HTTP_THREADS)

test-browser: ## Percorrer os fluxos de desktop e celular no Chromium.
	$(BUN) run --bun --cwd tests browser

test-operations: ## Conferir a publicação e a recuperação de erros do Wrangler.
	$(BUN) test --path-ignore-patterns='**/*.spec.ts' \
		--path-ignore-patterns='**/recovery/*.test.ts' ./tests/suites

test-recovery: ## Recuperar um acervo de teste em outro D1 e R2 locais.
	cd tests && $(BUN) test ./suites/platform/recovery

##@ Publicação e operação

plan: ## Simular a publicação dos dois Workers.
	$(ATLAS) plan

deploy: ## Publicar os dois Workers no ambiente configurado.
	$(ATLAS) deploy

migrate-remote: ## Aplicar as migrações ao D1 remoto configurado.
	$(ATLAS) migrate-remote

admin-plan: ## Preparar o SQL privado para o primeiro administrador de produção.
	$(ATLAS) admin-plan

alerts-plan: ## Exibir o plano local de monitoramento da conta Cloudflare.
	$(ATLAS) alerts-plan

alerts: ## Cadastrar o destino de webhook no Cloudflare Alerts.
	$(ATLAS) alerts

probe: ## Conferir uma aula e o caderno em um navegador temporário.
	$(BUN) tests/suites/platform/probe/index.ts

probe-health: ## Medir a prontidão do D1 e do R2 pelo domínio do Atlas.
	$(BUN) tests/suites/platform/probe/availability/index.ts

ifneq ($(PREBUILT),1)
plan deploy test-recovery test-http: build
endif
