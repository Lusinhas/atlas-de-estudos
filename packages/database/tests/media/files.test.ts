import { afterEach, beforeEach, expect, test } from "bun:test";
import {
  mkdirSync,
  mkdtempSync,
  renameSync,
  rmSync,
  symlinkSync,
  truncateSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { openAsset } from "@atlas/db/source/reader";

let directory: string;
let root: string;
let path: string;
const original = Buffer.from([12, 0, 145, 255]);

beforeEach(() => {
  directory = mkdtempSync(join(tmpdir(), "atlas-asset-"));
  root = join(directory, "source");
  path = join(root, "figure.png");
  mkdirSync(root);
  writeFileSync(path, original);
});

afterEach(() => rmSync(directory, { recursive: true, force: true }));

test("lê o mesmo arquivo aberto quando outra figura ocupa o caminho", () => {
  symlinkSync(path, join(root, "link.png"));
  using first = openAsset(root, "link.png", 4);
  renameSync(path, join(root, "previous.png"));
  const replacement = Buffer.from([0, 13, 190, 1]);
  writeFileSync(path, replacement);
  using second = openAsset(root, "figure.png", 4);

  expect(first.path).toBe(path);
  expect(first.read()).toEqual(original);
  expect(second.read()).toEqual(replacement);
});

test("recusa arquivo não regular, tamanho inicial incorreto e link externo", () => {
  expect(() => openAsset(root, "figure.png", 3)).toThrow(/tamanho divergente/);
  mkdirSync(join(root, "folder"));
  expect(() => openAsset(root, "folder", 0)).toThrow(/Arquivo regular/);
  const outside = join(directory, "other.png");
  writeFileSync(outside, original);
  symlinkSync(outside, join(root, "link.png"));

  expect(() => openAsset(root, "link.png", 4)).toThrow(/fora do pacote/);
});

test.each([2, 8])("verifica a mudança de 4 para %i bytes no descritor", (size) => {
  using opened = openAsset(root, "figure.png", 4);
  truncateSync(path, size);

  expect(() => opened.read()).toThrow(/tamanho do arquivo mudou/);
});

test("lê mídia vazia e libera o descritor uma única vez", () => {
  truncateSync(path, 0);
  const opened = openAsset(root, "figure.png", 0);
  expect(opened.read()).toEqual(Buffer.alloc(0));

  opened[Symbol.dispose]();
  using next = openAsset(root, "figure.png", 0);
  opened[Symbol.dispose]();

  expect(() => opened.read()).toThrow(/Arquivo de mídia fechado/);
  expect(next.read()).toEqual(Buffer.alloc(0));
});
