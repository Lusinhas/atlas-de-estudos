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
export WRANGLER_SEND_METRICS := false

.PHONY: help install setup build build-frontend build-backend dev serve admin migrate \
        check check-tree check-space check-origin check-rust check-ts test test-unit \
        test-http test-browser audit plan deploy migrate-remote

help:
	@echo 'make setup        Instalar as dependências e preparar o acervo local'
	@echo 'make dev          Compilar e abrir os Workers locais'
	@echo 'make admin        Criar um acesso editorial no banco local'
	@echo 'make check        Verificar organização, formatação, tipos e Clippy'
	@echo 'make check-origin Comparar os fontes com as versões anteriores'
	@echo 'make test         Validar o backend, o frontend e os fluxos no Chromium'
	@echo 'make plan         Simular a publicação dos dois Workers'

install:
	$(INSTALL) --cwd $(WEB) --frozen-lockfile
	$(INSTALL) --cwd scripts --frozen-lockfile
	$(INSTALL) --cwd tests --frozen-lockfile
	cd $(API) && rustup target add $(TARGET)
	cd $(API) && rustup component add rustfmt clippy
	cd $(API) && cargo install --locked --version 0.9.0 worker-build

setup: install migrate

migrate admin serve:
	$(BUN) scripts/index.ts $@

dev: build migrate
	$(BUN) scripts/index.ts serve

build: build-backend build-frontend

build-backend:
	cd $(API) && worker-build --release --locked

build-frontend:
	$(BUN) run --bun --cwd $(WEB) build

check: check-tree check-space check-rust check-ts

check-tree:
	$(BUN) scripts/index.ts verify tree

check-space:
	$(BUN) scripts/index.ts verify space

check-origin:
	$(BUN) scripts/index.ts origin $(REFERENCES)

check-rust:
	cd $(API) && cargo fmt --check
	cd $(API) && cargo clippy --locked --all-targets -- -D warnings
	cd $(API) && cargo clippy --locked --target $(TARGET) --all-targets -- -D warnings

check-ts:
	cd $(WEB) && $(BUN) "$(LINT)" check .
	cd tests && $(BUN) "$(LINT)" check . ../scripts
	cd $(WEB) && $(BUN) ./node_modules/typescript/bin/tsc --noEmit
	cd tests && $(BUN) ./node_modules/typescript/bin/tsc --noEmit

test: build test-unit
	$(MAKE) test-http test-browser

test-unit:
	cd $(API) && cargo test --locked --lib --test catalog --test database
	cd $(WEB) && $(BUN) test ./tests

test-http:
	cd $(API) && cargo test --locked --test http

test-browser:
	$(BUN) run --bun --cwd tests browser

audit:
	cd $(API) && cargo audit
	$(BUN) audit --cwd $(WEB)
	$(BUN) audit --cwd scripts
	$(BUN) audit --cwd tests

plan deploy: build
	$(BUN) scripts/index.ts $@

migrate-remote:
	$(BUN) scripts/index.ts migrate-remote
