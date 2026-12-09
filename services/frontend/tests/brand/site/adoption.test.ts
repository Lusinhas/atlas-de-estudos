import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { adoptSite, Brand, defaultSite, paintHead } from "~/ui/brand";
import { branded, custom, icon } from "./fixture";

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
