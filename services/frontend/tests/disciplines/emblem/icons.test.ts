import { expect, test } from "bun:test";
import { createElement } from "react";
import { Emblem, emblemIcon, neutralIcon } from "~/ui/emblem";
import { flask, globe, markup, photo } from "./fixture";

test("o ícone da disciplina vem antes do ícone da categoria e do ícone neutro", () => {
  expect(emblemIcon(flask, globe)).toEqual(flask);
  expect(emblemIcon(null, globe)).toEqual(globe);
  expect(emblemIcon(undefined, photo)).toEqual(photo);
  expect(emblemIcon(null, null)).toEqual(neutralIcon);
  expect(neutralIcon).toEqual({ kind: "preset", name: "book" });
});

test("formatos inesperados da API passam para a próxima opção", () => {
  const unknown = { kind: "preset", name: "foguete" };
  const blank = { kind: "image", key: " ", alt: "Sem chave" };

  expect(emblemIcon(unknown, globe)).toEqual(globe);
  expect(emblemIcon(blank, "flask", 3)).toEqual(neutralIcon);
  expect(emblemIcon({ kind: "image", key: "a.png" })).toEqual({
    kind: "image",
    key: "a.png",
    alt: "",
  });
});

test("um ícone predefinido vira um objeto 3D parado com o nome em português", () => {
  const named = markup(createElement(Emblem, { sources: [flask], size: 56 }));
  const decorative = markup(
    createElement(Emblem, { sources: [flask], size: 40, decorative: true }),
  );

  expect(named).toContain('data-emblem="flask" data-size="56"');
  expect(named).toContain('role="img" aria-label="Frasco de laboratório"');
  expect(named).toContain('data-still=""');
  expect(decorative).toContain('aria-hidden="true"');
  expect(decorative).not.toContain("aria-label");
  expect(decorative).not.toContain("data-label");
});

test("uma imagem própria ocupa a mesma caixa com a chave codificada", () => {
  const named = markup(createElement(Emblem, { sources: [photo], size: 64 }));
  const decorative = markup(
    createElement(Emblem, { sources: [photo], size: 64, decorative: true }),
  );

  expect(named).toContain('style="--emblem-size:64px" data-kind="image"');
  expect(named).toContain('src="/api/assets/media/tubo%20de%20ensaio.png"');
  expect(named).toContain('alt="Tubo"');
  expect(named).toContain('width="64" height="64"');
  expect(decorative).toContain('alt=""');
});
