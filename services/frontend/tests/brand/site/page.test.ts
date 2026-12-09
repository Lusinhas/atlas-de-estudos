import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  BrandHead,
  defaultSite,
  iconHref,
  manifestHref,
  parseSite,
  touchHref,
} from "~/ui/brand";
import { branded, custom, icon } from "./fixture";

test("aponta o favicon, o ícone de toque e o manifesto para a identidade", () => {
  expect(iconHref(defaultSite)).toBe("/favicon.svg");
  expect(touchHref(defaultSite)).toBe("/brand/180.png");
  expect(manifestHref(defaultSite)).toBe("/manifest.webmanifest");
  expect(iconHref(custom)).toBe(icon.url);
  expect(touchHref(custom)).toBe(icon.url);
  expect(manifestHref(custom)).toBe("/manifest.webmanifest?v=7");
});

test("a marca mostra o nome curto e anuncia o nome completo", () => {
  const html = branded();

  expect(html).toContain('aria-label="Cursinho Popular da Vila, início"');
  expect(html).toContain('<span class="brand-name">Cursinho</span>');
  expect(html).toContain(`src="${icon.url}"`);
  expect(branded(defaultSite)).toContain('aria-label="Atlas de Estudos, início"');
  expect(branded(defaultSite)).toContain('src="/favicon.svg"');

  const acronym = parseSite({ name: "Cursinho Pré-Vestibular", shortName: "CPV" });

  expect(branded(acronym)).toContain(
    'aria-label="CPV, Cursinho Pré-Vestibular, início"',
  );

  const still = branded(custom, true);

  expect(still).toContain(`<span class="brand"><img src="${icon.url}"`);
  expect(still).not.toContain("<a ");
});

test("o cabeçalho do documento leva o nome, o ícone e o manifesto", () => {
  const html = renderToStaticMarkup(createElement(BrandHead, { site: custom }));

  expect(html).toContain(
    '<meta name="application-name" content="Cursinho Popular da Vila"/>',
  );
  expect(html).toContain(
    '<meta name="apple-mobile-web-app-title" content="Cursinho"/>',
  );
  expect(html).toContain(
    '<meta property="og:site_name" content="Cursinho Popular da Vila"/>',
  );
  expect(html).toContain(`<link rel="icon" href="${icon.url}"/>`);
  expect(html).toContain(`<link rel="apple-touch-icon" href="${icon.url}"/>`);
  expect(html).toContain('<link rel="manifest" href="/manifest.webmanifest?v=7"/>');
});
