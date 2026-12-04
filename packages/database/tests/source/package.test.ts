import { afterEach, beforeEach, describe, expect, it } from "bun:test";
import { symlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { assetPath, loadPackage } from "../../src/source";
import { SourceFixture } from "./fixture";

describe("pacote de conteúdo", () => {
  let fixture: SourceFixture;
  beforeEach(() => {
    fixture = new SourceFixture();
  });
  afterEach(() => fixture.remove());

  it("lê arquivos vazios e o último registro sem quebra de linha", () => {
    const source = loadPackage(fixture.root);

    expect(source.institutions.map((row) => row.slug)).toEqual(["alfa"]);
    expect(source.questions).toEqual([]);
  });

  it("mantém linhas longas e caracteres UTF-8 divididos entre blocos", () => {
    const prefix = '{"slug":"alfa","name":"';
    const name = "x".repeat(256 * 1024 - prefix.length - 1) + "🌱".repeat(70_000);
    const first = JSON.stringify({ slug: "alfa", name, shortName: "A" });
    const second = '{"slug":"beta","name":"Árvore","shortName":"B"}';
    fixture.set("institutions", `${first}\r\n\n${second}`, 2);

    const names = loadPackage(fixture.root).institutions.map((entry) => entry.name);
    expect(names).toEqual([name, "Árvore"]);
  });

  it("indica arquivo e linha dos registros inválidos", () => {
    fixture.set("subjects", "\r\n{}\n", 1);

    expect(() => loadPackage(fixture.root)).toThrow(/subjects\.ndjson:2/);
  });

  it("detecta alteração posterior à geração do manifesto", () => {
    writeFileSync(join(fixture.root, "institutions.ndjson"), "[]");

    expect(() => loadPackage(fixture.root)).toThrow(/Checksum/);
  });

  it("recusa UTF-8 inválido e prioriza o checksum se os bytes mudam", () => {
    const raw = Buffer.concat([
      Buffer.from('\n{"slug":"x","shortName":"X","name":"'),
      Buffer.from([255]),
      Buffer.from('"}'),
    ]);
    fixture.set("institutions", raw, 1);
    expect(() => loadPackage(fixture.root)).toThrow(/institutions\.ndjson:2/);

    raw[raw.length - 3] = 254;
    writeFileSync(join(fixture.root, "institutions.ndjson"), raw);
    expect(() => loadPackage(fixture.root)).toThrow(/Checksum/);
  });

  it("compara a contagem declarada com as linhas válidas", () => {
    fixture.set("lessons", "", 1);

    expect(() => loadPackage(fixture.root)).toThrow(/Contagem divergente/);

    fixture.set("lessons", "{}", 0);
    expect(() => loadPackage(fixture.root)).toThrow(/Contagem divergente/);
  });

  it("rejeita caminhos externos no índice de ativos", () => {
    const row = { key: "x", sourcePath: "../x", bytes: 0, alt: "", mime: "image/png" };
    fixture.set("assets", JSON.stringify(row), 1);

    expect(() => loadPackage(fixture.root)).toThrow(/assets.ndjson:1/);
  });

  it("confina também o destino físico de links simbólicos", () => {
    symlinkSync(dirname(fixture.root), join(fixture.root, "outside"));

    expect(() => assetPath(fixture.root, "outside")).toThrow(/fora do pacote/);
  });
});
