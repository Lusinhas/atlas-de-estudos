import { afterEach, beforeEach, describe, expect, it } from "bun:test";
import {
  mkdirSync,
  readFileSync,
  realpathSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { loadMedia, loadPackage } from "../../src/source";
import { SourceFixture } from "./fixture";

const asset = {
  key: "media/mapa.png",
  sourcePath: "assets/mapa.png",
  bytes: 12,
  alt: "Mapa de relevo",
  mime: "image/png",
};

describe("índice de mídia", () => {
  let fixture: SourceFixture;
  beforeEach(() => {
    fixture = new SourceFixture(["assets"]);
    fixture.setAssets([asset]);
  });
  afterEach(() => fixture.remove());

  it("carrega somente a mídia mesmo sem as tabelas de estudo", () => {
    const { root, manifest, assets } = loadMedia(fixture.root);

    expect(root).toBe(realpathSync(fixture.root));
    expect(manifest.assets).toEqual({ count: 1, bytes: 12 });
    expect(assets).toEqual([asset]);
  });

  it("lê apenas manifestos regulares com codificação UTF-8 íntegra", () => {
    const path = join(fixture.root, "manifest.json");
    const json = readFileSync(path, "utf8").trimEnd().slice(0, -1);
    const bytes = Buffer.concat([
      Buffer.from(`${json},"extra":"`),
      Buffer.from([255]),
      Buffer.from('"}'),
    ]);
    writeFileSync(path, bytes);
    expect(() => loadMedia(fixture.root)).toThrow();

    unlinkSync(path);
    mkdirSync(path);
    expect(() => loadMedia(fixture.root)).toThrow(/Arquivo regular/);
  });

  it("recusa um índice de mídia alterado", () => {
    writeFileSync(join(fixture.root, "assets.ndjson"), "");

    expect(() => loadMedia(fixture.root)).toThrow(/Checksum/);
  });

  it("valida os caminhos das imagens mesmo com o checksum correto", () => {
    fixture.setAssets([{ ...asset, sourcePath: "../mapa.png" }]);

    expect(() => loadMedia(fixture.root)).toThrow(/assets\.ndjson:1/);
  });

  it("reserva o prefixo físico das gerações nas chaves do deploy", () => {
    fixture.setAssets([{ ...asset, key: "@atlas/generation" }]);

    expect(() => loadMedia(fixture.root)).toThrow(/assets\.ndjson:1/);
  });

  it("rejeita o índice vazio quando o manifesto declara ativos", () => {
    fixture.setAssets([], { count: 100, bytes: 1200 });

    expect(() => loadMedia(fixture.root)).toThrow(/Quantidade de ativos/);
    expect(() => loadPackage(fixture.root)).toThrow(/Quantidade de ativos/);
  });

  it("compara a soma dos tamanhos com o total em bytes do manifesto", () => {
    const second = { ...asset, key: "media/corte.png", bytes: 3 };
    fixture.setAssets([asset, second], { count: 2, bytes: 15 });
    expect(loadMedia(fixture.root).assets).toHaveLength(2);

    fixture.setAssets([asset, second], { count: 2, bytes: 16 });
    expect(() => loadMedia(fixture.root)).toThrow(/Total de bytes/);
  });

  it("rejeita chaves repetidas mesmo quando quantidade e bytes coincidem", () => {
    fixture.setAssets([asset, { ...asset, sourcePath: "assets/outro.png" }]);

    expect(() => loadMedia(fixture.root)).toThrow(/Chave de ativo repetida/);
  });
});
