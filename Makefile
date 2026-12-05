.DEFAULT_GOAL := help
FRONTEND := services/frontend
BACKEND := services/backend
WRANGLER := $(FRONTEND)/node_modules/.bin/wrangler
BIOME := $(CURDIR)/$(FRONTEND)/node_modules/.bin/biome
STATE ?= $(CURDIR)/.atlas/local
PORT ?= 8787
BUN ?= bun
BUN_INSTALL := $(BUN) run --bun bun install --frozen-lockfile
TARGET := wasm32-unknown-unknown
RUST := cd $(BACKEND) &&

.PHONY: help install setup migrate admin build build-backend build-frontend serve dev \
        check check-tree check-space check-rust check-frontend check-scripts check-libraries audit \
        test test-backend test-browser test-libraries

help:
	@echo 'make setup        Instalar ferramentas e preparar o banco local'
	@echo 'make dev          Compilar e iniciar o site e a API'
	@echo 'make admin        Criar um acesso editorial local'
	@echo 'make check        Conferir estrutura, espaços, lint, formatação e tipos'
	@echo 'make test         Rodar os testes de Rust, HTTP e navegador'
	@echo 'make audit        Verificar os lockfiles contra avisos de segurança'

install:
	$(BUN_INSTALL) --cwd packages
	$(BUN_INSTALL) --cwd $(FRONTEND)
	$(BUN_INSTALL) --cwd tests
	$(RUST) rustup target add $(TARGET)
	$(RUST) rustup component add rustfmt clippy
	$(RUST) cargo install --locked --version 0.9.0 worker-build

setup: install migrate

migrate:
	$(BUN) $(WRANGLER) d1 migrations apply DB --config $(BACKEND)/wrangler.jsonc \
		--local --persist-to "$(STATE)"

admin:
	$(BUN) scripts/editor/index.ts "$(STATE)"

build: build-backend build-frontend

build-backend:
	$(RUST) worker-build --release --locked

build-frontend:
	$(BUN) run --bun --cwd $(FRONTEND) build

serve:
	$(BUN) $(FRONTEND)/runtime/index.ts --port "$(PORT)" --persist-to "$(STATE)"

dev: build migrate
	$(MAKE) serve

check: check-tree check-space check-rust check-libraries check-frontend check-scripts

check-tree:
	$(BUN) scripts/structure/index.ts

check-space:
	$(BUN) scripts/spacing/index.ts
	$(BUN) test ./tests/spacing

check-rust:
	$(BUN) scripts/imports/index.ts
	$(RUST) cargo fmt --all --check
	$(RUST) cargo clippy --locked --target $(TARGET) --all-targets -- -D warnings

check-frontend:
	cd $(FRONTEND) && $(BUN) "$(BIOME)" check biome.json app src worker \
		runtime tooling vite.config.ts
	$(BUN) run --bun --cwd $(FRONTEND) check

check-libraries:
	cd $(FRONTEND) && $(BUN) "$(BIOME)" check ../../packages
	cd packages && $(BUN) run --bun --filter '*' typecheck

check-scripts:
	cd tests && $(BUN) "$(BIOME)" check . ../scripts
	$(BUN) $(FRONTEND)/node_modules/.bin/tsc --project tests/tsconfig.json

audit:
	$(RUST) cargo audit
	$(BUN) audit --cwd packages --audit-level=high
	$(BUN) audit --cwd $(FRONTEND) --audit-level=high
	$(BUN) audit --cwd tests --audit-level=high

test: build
	$(RUST) cargo test --locked --lib
	$(MAKE) test-libraries test-backend test-browser

test-libraries:
	cd packages && $(BUN) run --bun --filter '*' test

test-backend:
	$(BUN) run --bun --cwd tests http

test-browser:
	$(BUN) run --bun --cwd tests browser

.PHONY: deploy plan
deploy: build
	$(BUN) scripts/release/index.ts

plan: build
	$(BUN) scripts/release/index.ts --dry-run

.PHONY: migrate-remote
migrate-remote:
	$(BUN) scripts/release/index.ts --migrate

.PHONY: build-api build-web check-web test-api
build-api: build-backend
build-web: build-frontend
check-web: check-frontend
test-api: test-backend
