.DEFAULT_GOAL := help
WEB := services/web
API := services/api
WRANGLER := $(WEB)/node_modules/.bin/wrangler
BIOME := $(WEB)/node_modules/.bin/biome
STATE ?= $(CURDIR)/.atlas/local
PORT ?= 8787
BUN ?= bun
TARGET := wasm32-unknown-unknown
RUST := cd $(API) &&

.PHONY: help install setup migrate admin build build-api build-web serve dev check \
        check-tree check-space check-rust check-web check-scripts check-node \
        audit test test-api test-browser

help:
	@echo 'make setup        Instalar ferramentas e preparar o banco local'
	@echo 'make dev          Compilar e iniciar o site e a API'
	@echo 'make admin        Criar um acesso editorial local'
	@echo 'make check        Conferir estrutura, espaços, lint, formatação e tipos'
	@echo 'make test         Rodar os testes de Rust, HTTP e navegador'
	@echo 'make audit        Verificar os lockfiles contra avisos de segurança'

install:
	$(BUN) install --cwd $(WEB) --frozen-lockfile
	$(BUN) install --cwd tests --frozen-lockfile
	$(RUST) rustup target add $(TARGET)
	$(RUST) rustup component add rustfmt clippy
	$(RUST) cargo install --locked --version 0.9.0 worker-build

setup: install migrate

migrate:
	$(BUN) $(WRANGLER) d1 migrations apply DB --config $(API)/wrangler.jsonc \
		--local --persist-to "$(STATE)"

admin:
	$(BUN) scripts/editor/index.ts "$(STATE)"

build: build-api build-web

build-api:
	$(RUST) worker-build --release --locked

build-web:
	$(BUN) run --bun --cwd $(WEB) build

serve:
	$(WRANGLER) dev --config $(WEB)/wrangler.jsonc --config $(API)/wrangler.jsonc \
		--local --ip 127.0.0.1 --port $(PORT) --persist-to "$(STATE)"

dev: build migrate
	$(MAKE) serve

check: check-tree check-space check-rust check-web check-scripts

check-tree:
	$(BUN) scripts/structure/index.ts

check-space:
	$(BUN) scripts/spacing/index.ts
	$(BUN) test ./tests/spacing/index.ts

check-rust:
	$(BUN) scripts/imports/index.ts
	$(RUST) cargo fmt --all --check
	$(RUST) cargo clippy --locked --target $(TARGET) --all-targets -- -D warnings

check-web:
	$(BUN) $(BIOME) check scripts $(WEB)/src $(WEB)/worker $(WEB)/offline \
		$(WEB)/vite.config.ts tests
	$(BUN) run --bun --cwd $(WEB) check

check-node: check-scripts

check-scripts:
	$(BUN) $(WEB)/node_modules/.bin/tsc --project tests/tsconfig.json

audit:
	$(RUST) cargo audit
	$(BUN) audit --cwd $(WEB) --audit-level=high
	$(BUN) audit --cwd tests --audit-level=high

test: build
	$(RUST) cargo test --locked --lib
	$(MAKE) test-api test-browser

test-api:
	$(BUN) run --cwd tests http

test-browser:
	$(BUN) run --cwd tests browser

.PHONY: deploy plan
deploy: build
	$(BUN) scripts/release/index.ts

plan: build
	$(BUN) scripts/release/index.ts --dry-run

.PHONY: migrate-remote
migrate-remote:
	$(BUN) scripts/release/index.ts --migrate
