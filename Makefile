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

INSTALLS := bun worker
BUILDS := backend frontend
CHECKS := tree space docs rust deny ts
TESTS := rust http frontend operations recovery browser
PROBES := reader

define newline


endef

steps = $(foreach part,$(or $(PART),$(2)),$(if $(value $(1)_$(part)),$($(1)_$(part))$(newline),$(error make $(1) não tem a parte PART=$(part))))

.PHONY: help setup install migrate admin dev serve build build-backend build-frontend \
        check check-tree check-space check-docs test plan deploy migrate-remote admin-plan \
        alerts-plan alerts probe

##@ Preparação

help: ## Listar os comandos. As partes de cada um são escolhidas com PART="…".
	@awk -F ' ## ' '/^##@/ { printf "\n%s\n", substr($$0, 5) } \
		/^[a-z][a-z-]*:.* ## / { sub(/:.*/, "", $$1); printf "  make %-15s %s\n", $$1, $$2 }' \
		$(MAKEFILE_LIST)

setup: install migrate ## Instalar as dependências e preparar o banco local.

install: ## Instalar dependências. PART: bun worker (padrão), deny, chromium.
	$(call steps,install,$(INSTALLS))

migrate: ## Aplicar as migrações ao D1 local.
	$(ATLAS) migrate

admin: ## Criar o administrador inicial e o editor do modo aberto no banco local.
	$(ATLAS) admin

##@ Execução local

dev: build migrate ## Compilar, preparar o banco e iniciar o site local.
	$(ATLAS) serve

serve: ## Iniciar os Workers usando a última compilação.
	$(ATLAS) serve

build: $(addprefix build-,$(or $(filter $(BUILDS),$(PART)),$(BUILDS))) ## Compilar. PART: backend frontend (padrão).

##@ Verificação e testes

check: ## Verificar. PART: tree space docs rust deny ts (padrão), origin, workflows, audit.
	$(call steps,check,$(CHECKS))

test: $(if $(PART),$(if $(PREBUILT),,$(if $(filter http recovery,$(PART)),build)),build)
test: ## Testar. PART: rust http frontend operations recovery browser (padrão).
	$(call steps,test,$(TESTS))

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

probe: ## Sondar o site publicado. PART: reader (padrão), health.
	$(call steps,probe,$(PROBES))

ifneq ($(PREBUILT),1)
plan deploy: build
endif

build-backend:
	$(CARGO) worker-build --release --out-dir ../../build crates/application --locked
	$(BUN) scripts/src/notices/index.ts

build-frontend:
	$(BUN) run --bun --cwd $(WEB) build

check-tree check-space check-docs:
	@$(MAKE) --no-print-directory check PART=$(@:check-%=%)

define install_bun
$(INSTALL) --cwd $(WEB) --frozen-lockfile
$(INSTALL) --cwd scripts --frozen-lockfile
$(INSTALL) --cwd tests --frozen-lockfile
endef

define install_worker
cd $(API) && rustup toolchain install --component rust-docs
$(CARGO) cargo install --locked --debug --version 0.9.0 worker-build
endef

install_deny = $(CARGO) cargo install --locked --version $(CARGO_DENY_VERSION) cargo-deny
install_chromium = $(BUN) run --bun --cwd tests chromium --only-shell

check_tree = $(ATLAS) verify tree
check_space = $(ATLAS) verify space
check_docs = $(ATLAS) verify docs
check_deny = $(CARGO) cargo deny --locked check
check_origin = $(ATLAS) origin $(REFERENCES)
check_workflows = actionlint

define check_rust
$(CARGO) cargo fmt --check
$(CARGO) cargo clippy --locked --all-targets -- -D warnings
$(CARGO) cargo clippy --locked -p atlas-application --test http -- -D warnings
$(CARGO) cargo clippy --locked --target $(TARGET) --all-targets -- -D warnings
endef

define check_ts
cd $(WEB) && $(LINT) .
cd tests && $(LINT) . ../scripts/src ../scripts/package.json
cd $(WEB) && $(TYPES)
cd tests && $(TYPES)
endef

define check_audit
$(CARGO) cargo audit
$(BUN) audit --cwd $(WEB)
$(BUN) audit --cwd scripts
$(BUN) audit --cwd tests
endef

test_rust = $(CARGO) cargo test --locked
test_http = $(CARGO) cargo test --locked --test http -- --test-threads=$(HTTP_THREADS)
test_frontend = cd $(WEB) && $(BUN) test ./tests
test_recovery = cd tests && $(BUN) test ./suites/platform/recovery
test_browser = $(BUN) run --bun --cwd tests browser
test_operations = $(BUN) test --path-ignore-patterns='**/*.spec.ts' --path-ignore-patterns='**/recovery/*.test.ts' ./tests/suites

probe_reader = $(BUN) tests/suites/platform/probe/index.ts
probe_health = $(BUN) tests/suites/platform/probe/availability/index.ts
