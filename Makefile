SHELL := /bin/bash
.DEFAULT_GOAL := help
BUN ?= bun
WEB := services/frontend
API := services/backend
LIB := packages/private
TARGET := wasm32-unknown-unknown
LINT := $(abspath tests/node_modules/.bin/biome)
TSC := $(abspath packages/node_modules/.bin/tsc)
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
	@echo 'make test         Validar as bibliotecas, a API e o site no Chromium'
	@echo 'make plan         Simular a publicação dos dois Workers'

install:
	$(BUN) install --cwd packages --frozen-lockfile
	$(BUN) install --cwd $(WEB) --frozen-lockfile
	$(BUN) install --cwd scripts --frozen-lockfile
	$(BUN) install --cwd tests --frozen-lockfile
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
	cd $(API) && cargo fmt --check && cargo clippy --locked --target $(TARGET) --all-targets -- -D warnings
	cd $(LIB) && cargo fmt --check && cargo clippy --locked --target $(TARGET) --all-targets -- -D warnings

check-ts:
	cd $(WEB) && $(BUN) "$(LINT)" check biome.json src scripts tests ../../packages
	cd tests && $(BUN) "$(LINT)" check . ../scripts
	$(BUN) "$(TSC)" -p packages/tsconfig.json
	$(BUN) "$(TSC)" -p $(WEB)/tsconfig.json
	$(BUN) "$(TSC)" -p tests/tsconfig.json

test: build test-unit
	$(MAKE) test-http test-browser

test-unit:
	cd $(API) && cargo test --locked
	cd $(LIB) && cargo test --locked
	$(BUN) test ./$(API)/tests ./packages/view/tests ./packages/study/tests ./packages/practice/tests ./packages/notebook/tests ./$(WEB)/tests

test-http:
	$(BUN) test --timeout 90000 ./tests/http

test-browser:
	$(BUN) run --bun --cwd tests browser

audit:
	cd $(API) && cargo audit
	cd $(LIB) && cargo audit
	$(BUN) audit --cwd packages
	$(BUN) audit --cwd $(WEB)
	$(BUN) audit --cwd scripts
	$(BUN) audit --cwd tests

plan deploy: build
	$(BUN) scripts/index.ts $@

migrate-remote:
	$(BUN) scripts/index.ts migrate-remote
