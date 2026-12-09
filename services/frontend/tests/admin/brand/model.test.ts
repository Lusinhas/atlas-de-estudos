import { expect, test } from "bun:test";
import {
  defaultDraft,
  draftOf,
  patchOf,
  problemsOf,
  standard,
} from "~/features/admin/brand/model";
import { defaultSite } from "~/ui/brand";
import { squareSizes } from "~/ui/media";
import { custom, upload } from "./fixture";

test("a gravação envia só os campos alterados, sem espaços nas pontas", () => {
  const draft = draftOf(custom);

  expect(patchOf(custom, draft)).toEqual({});
  expect(patchOf(custom, { ...draft, name: "  Escola Aberta " })).toEqual({
    name: "Escola Aberta",
  });
  expect(patchOf(custom, { ...draft, icon: upload })).toEqual({ icon: upload });
  expect(patchOf(custom, defaultDraft)).toEqual({
    name: "Atlas de Estudos",
    shortName: "Atlas",
    icon: null,
  });
  expect(patchOf(defaultSite, { ...defaultDraft, icon: null })).toEqual({});
});

test("recusa nomes vazios ou acima dos limites antes de enviar", () => {
  expect(problemsOf(draftOf(custom))).toEqual({});
  expect(
    problemsOf({ ...defaultDraft, name: "  ", shortName: "x".repeat(21) }),
  ).toEqual({
    name: "Escreva o nome completo com 1 a 60 caracteres.",
    shortName: "Escreva o nome curto com 1 a 20 caracteres.",
  });
  expect(problemsOf({ ...defaultDraft, name: "📚".repeat(60) })).toEqual({});
});

test("reconhece o padrão para desligar Restaurar padrão", () => {
  expect(standard(defaultDraft)).toBe(true);
  expect(standard({ ...defaultDraft, name: " Atlas de Estudos " })).toBe(true);
  expect(standard(draftOf(custom))).toBe(false);
  expect(standard({ ...defaultDraft, icon: upload })).toBe(false);
});

test("reduz o ícone a um quadrado de até 512 px sem ampliar imagens pequenas", () => {
  expect(squareSizes(2000)).toEqual([512, 384, 256, 192]);
  expect(squareSizes(300)).toEqual([300, 256, 192]);
  expect(squareSizes(192)).toEqual([192]);
  expect(squareSizes(191)).toEqual([]);
});
