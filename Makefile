SHELL := /bin/bash
.DEFAULT_GOAL := help
BUN ?= bun
WEB := services/frontend
API := services/backend
TARGET := wasm32-unknown-unknown
LINT := ./node_modules/@biomejs/biome/bin/biome
INSTALL := $(BUN) run --bun bun install
export STATE ?= $(CURDIR)/.atlas/state
export PORT ?= 8787
export VISUAL_REFERENCE ?= http://127.0.0.1:8800
export VISUAL_CANDIDATE ?= http://127.0.0.1:$(PORT)
export VISUAL_POSITION ?= top
export VISUAL_SCREENS
export WRANGLER_SEND_METRICS := false

.PHONY: help install setup build build-frontend build-backend dev serve admin migrate \
        check check-tree check-space check-origin check-rust check-ts test test-unit \
        test-http test-browser chromium visual audit plan deploy migrate-remote

help: ## Listar todos os comandos disponíveis.
	@awk -F ' ## ' '/^[a-z][a-z-]*:/ { sub(/:.*/, "", $$1); printf "  make %-16s %s\n", $$1, $$2 }' $(MAKEFILE_LIST)

install: ## Instalar as dependências do Bun e as ferramentas Rust.
	$(INSTALL) --cwd $(WEB) --frozen-lockfile
	$(INSTALL) --cwd scripts --frozen-lockfile
	$(INSTALL) --cwd tests --frozen-lockfile
	cd $(API) && rustup target add $(TARGET)
	cd $(API) && rustup component add rustfmt clippy
	cd $(API) && cargo install --locked --version 0.9.0 worker-build

setup: install migrate ## Instalar as dependências e preparar o banco local.

migrate: ## Aplicar as migrações ao D1 local.
	$(BUN) scripts/index.ts migrate

admin: ## Criar uma conta editorial no banco local.
	$(BUN) scripts/index.ts admin

serve: ## Iniciar os Workers usando a última compilação.
	$(BUN) scripts/index.ts serve

dev: build migrate ## Compilar, preparar o banco e iniciar o site local.
	$(BUN) scripts/index.ts serve

build: build-backend build-frontend ## Compilar o backend e o frontend.

build-backend: ## Compilar a API Rust para WebAssembly.
	cd $(API) && worker-build --release --locked

build-frontend: ## Compilar o site e preparar fontes e ilustrações.
	$(BUN) run --bun --cwd $(WEB) build

check: check-tree check-space check-rust check-ts ## Verificar estrutura, espaçamento, formatação e tipos.

check-tree: ## Conferir a organização dos módulos e testes.
	$(BUN) scripts/index.ts verify tree

check-space: ## Conferir o espaçamento entre blocos de código.
	$(BUN) scripts/index.ts verify space

check-origin: ## Comparar as fontes com as revisões de referência.
	$(BUN) scripts/index.ts origin $(REFERENCES)

check-rust: ## Executar rustfmt e Clippy em código nativo e WebAssembly.
	cd $(API) && cargo fmt --check
	cd $(API) && cargo clippy --locked --all-targets -- -D warnings
	cd $(API) && cargo clippy --locked --target $(TARGET) --all-targets -- -D warnings

check-ts: ## Executar Biome e verificar os tipos com TypeScript.
	cd $(WEB) && $(BUN) "$(LINT)" check .
	cd tests && $(BUN) "$(LINT)" check . ../scripts
	cd $(WEB) && $(BUN) ./node_modules/typescript/bin/tsc --noEmit
	cd tests && $(BUN) ./node_modules/typescript/bin/tsc --noEmit

test: build test-unit ## Compilar e rodar as suítes de backend, frontend e navegador.
	$(MAKE) test-http test-browser

test-unit: ## Testar domínio, migrações e componentes com Rust e Bun.
	cd $(API) && cargo test --locked --lib --test catalog --test database
	cd $(WEB) && $(BUN) test ./tests

test-http: ## Testar os contratos HTTP contra os Workers compilados.
	cd $(API) && cargo test --locked --test http

test-browser: ## Percorrer os fluxos de desktop e celular no Chromium.
	$(BUN) run --bun --cwd tests browser

chromium: ## Instalar o Chromium usado pelos testes.
	$(BUN) run --bun --cwd tests chromium --only-shell

visual: ## Comparar as telas de duas instâncias do Atlas.
	$(BUN) tests/visual/index.ts "$$VISUAL_REFERENCE" "$$VISUAL_CANDIDATE" \
		"--position=$$VISUAL_POSITION" $$VISUAL_SCREENS

audit: ## Consultar os avisos de segurança das dependências.
	cd $(API) && cargo audit
	$(BUN) audit --cwd $(WEB)
	$(BUN) audit --cwd scripts
	$(BUN) audit --cwd tests

plan: build ## Simular a publicação dos dois Workers.
	$(BUN) scripts/index.ts plan

deploy: build ## Publicar os dois Workers no ambiente configurado.
	$(BUN) scripts/index.ts deploy

migrate-remote: ## Aplicar as migrações ao D1 remoto configurado.
	$(BUN) scripts/index.ts migrate-remote
