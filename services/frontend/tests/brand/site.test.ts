import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  adoptSite,
  Brand,
  BrandHead,
  defaultSite,
  iconHref,
  manifestHref,
  paintHead,
  parseSite,
  SiteProvider,
  touchHref,
} from "~/ui/brand";

const icon = { key: "a1b2", url: "/api/site/icon/a1b2.png", width: 512, height: 512 };
const custom = parseSite({
  name: "Cursinho Popular da Vila",
  shortName: "Cursinho",
  icon,
  version: "7",
});

function branded(site = custom, still = false) {
  const children = createElement(Brand, { still });

  return renderToStaticMarkup(createElement(SiteProvider, { site, children }));
}

test("aceita a identidade configurada e volta ao padrão sem dados válidos", () => {
  expect(custom).toEqual({
    name: "Cursinho Popular da Vila",
    shortName: "Cursinho",
    icon,
    version: "7",
  });
  expect(parseSite(null)).toEqual(defaultSite);
  expect(
    parseSite({ name: "   ", shortName: "x".repeat(21), version: "sete dias" }),
  ).toEqual(defaultSite);
  expect(parseSite({ name: "  Escola Aberta  ", version: 12 })).toMatchObject({
    name: "Escola Aberta",
    shortName: "Atlas",
    version: "12",
  });
});

test("conta os caracteres do nome e recusa caracteres de controle", () => {
  const wide = "📚".repeat(60);

  expect(parseSite({ name: wide }).name).toBe(wide);
  expect(parseSite({ name: `${wide}📚` }).name).toBe(defaultSite.name);
  expect(parseSite({ name: "Atlas\u0007" }).name).toBe(defaultSite.name);
  expect(parseSite({ shortName: "Linha\nnova" }).shortName).toBe("Atlas");
});

test("só aceita ícones servidos pela API do próprio site", () => {
  for (const url of [
    "https://cdn.example/icone.png",
    "//cdn.example/icone.png",
    "/api/site/icon/../../admin",
    "/api/site/icon/a/b.png",
    "/api/assets/foto.png",
    "javascript:alert(1)",
    "/favicon.svg",
  ]) {
    expect(parseSite({ icon: { ...icon, url } }).icon).toBeNull();
  }

  expect(parseSite({ icon: { ...icon, width: 0 } }).icon).toBeNull();
  expect(parseSite({ icon: { ...icon, height: 5000 } }).icon).toBeNull();
  expect(parseSite({ icon: { ...icon, key: "" } }).icon).toBeNull();
});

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

test("as raízes separadas do navegador usam a identidade adotada pela página", () => {
  adoptSite(custom);

  try {
    expect(renderToStaticMarkup(createElement(Brand))).toContain("Cursinho");
    expect(branded(defaultSite)).toContain(">Atlas</span>");
  } finally {
    adoptSite();
  }

  expect(renderToStaticMarkup(createElement(Brand))).toContain(">Atlas</span>");
});

test("a identidade salva atualiza o favicon, o manifesto e os nomes da página", () => {
  const values = new Map<string, Record<string, string>>();
  const head = {
    querySelector(selector: string) {
      return {
        setAttribute(name: string, value: string) {
          values.set(selector, { [name]: value });
        },
      };
    },
  } as unknown as HTMLHeadElement;

  paintHead(custom, head);

  expect(values.get('link[rel="icon"]')).toEqual({ href: icon.url });
  expect(values.get('link[rel="manifest"]')).toEqual({
    href: "/manifest.webmanifest?v=7",
  });
  expect(values.get('meta[name="application-name"]')).toEqual({
    content: "Cursinho Popular da Vila",
  });
  expect(values.get('meta[name="apple-mobile-web-app-title"]')).toEqual({
    content: "Cursinho",
  });
});
