import { expect, test } from "bun:test";
import { figures } from "../../../services/web/src/data/offline/download/figures";
import {
  imageRequest,
  navigation,
  shellFile,
} from "../../../services/web/src/offline/worker/routes";
import { plan } from "./packet";

test("o cache fica limitado à estante, às figuras locais e aos arquivos publicados do leitor", () => {
  expect(navigation("/caderno")).toBe(true);
  expect(navigation("/caderno/sem-rede/leitor.html")).toBe(true);

  for (const path of ["/admin", "/sincronizar", "/api/cofres", "/caderno/revisao"]) {
    expect(navigation(path)).toBe(false);
    expect(shellFile(["/caderno/sem-rede/assets/reader.js"], path)).toBe(false);
  }

  expect(imageRequest("/caderno/sem-rede/figura/aula/regua")).toEqual([
    "aula",
    "regua",
  ]);
  expect(imageRequest("/caderno/sem-rede/figura/aula/regua/outro")).toBeUndefined();
});

test("figuras repetidas entram uma única vez e uma figura essencial ausente impede o download", () => {
  const current = plan();
  const previous = Object.getOwnPropertyDescriptor(globalThis, "location");
  Object.defineProperty(globalThis, "location", {
    value: new URL("https://atlas.test"),
    configurable: true,
  });

  try {
    current.packet.lesson.lesson.content.push(...current.packet.lesson.lesson.content);
    expect(figures(current.packet)).toHaveLength(1);
    current.packet.lesson.assets = [];
    expect(() => figures(current.packet)).toThrow(/essencial/);
  } finally {
    if (previous) {
      Object.defineProperty(globalThis, "location", previous);
    } else {
      Reflect.deleteProperty(globalThis, "location");
    }
  }
});
