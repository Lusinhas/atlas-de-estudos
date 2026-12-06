import { expect, test } from "bun:test";

import { destination, hostname, installation } from "@scripts/alerts/options";
import { plan } from "@scripts/alerts/plan";

import { settings } from "./index";

test("prepara duas consultas agregadas para o host e os Workers desta instalação", () => {
  const site = installation(settings);
  const output = plan(site, hostname("https://atlas.example.org"));
  expect(output.match(/SELECT COUNT\(\*\) AS value/g)).toHaveLength(2);
  expect(output).toContain("clientRequestHttpHost = 'atlas.example.org'");
  expect(output).toContain("scriptName IN ('atlas-site', 'atlas-api')");
  for (const category of [
    "api",
    "maintenance",
    "api_binding",
    "asset_binding",
    "ssr_data",
    "ssr_render",
  ]) {
    expect(output).toContain(`attributes['category'] = '${category}'`);
  }
  expect(output).not.toContain("requestId");
  expect(output).toContain("ALERT_STATE_EVENT_END");
  expect(
    installation({ ...settings, ATLAS_BACKEND_WORKER: "atlas-stage" }).name,
  ).not.toBe(site.name);
});

test("recusa valores sem escopo válido antes da composição de SQL", () => {
  for (const value of [
    "https://site'.example.org",
    "https://u:p@example.org",
    "https://atlas.example.org/path",
    "http://atlas.example.org",
    undefined,
  ]) {
    expect(() => hostname(value)).toThrow("WEB_DOMAIN");
  }

  expect(() => installation({ ...settings, CLOUDFLARE_ACCOUNT_ID: "" })).toThrow(
    "CLOUDFLARE_ACCOUNT_ID",
  );
  expect(() =>
    installation({ ...settings, ATLAS_BACKEND_WORKER: "atlas-site" }),
  ).toThrow("ATLAS_BACKEND_WORKER");
});

test("exige o token específico de alertas e um destino HTTPS", () => {
  const token = crypto.randomUUID();
  const config = { CLOUDFLARE_ALERTS_TOKEN: token };

  expect(() => destination({ CLOUDFLARE_API_TOKEN: token })).toThrow(
    "CLOUDFLARE_ALERTS_TOKEN",
  );
  expect(() =>
    destination({ ...config, ATLAS_ALERTS_WEBHOOK_URL: "http://atlas.example.org" }),
  ).toThrow("ATLAS_ALERTS_WEBHOOK_URL");
  expect(() =>
    destination({
      ...config,
      ATLAS_ALERTS_WEBHOOK_URL: "https://atlas.example.org:80/hook",
    }),
  ).toThrow("ATLAS_ALERTS_WEBHOOK_URL");
  expect(
    destination({
      ...config,
      ATLAS_ALERTS_WEBHOOK_URL: "https://atlas.example.org:443/hook",
    }).url,
  ).toBe("https://atlas.example.org/hook");
  expect(
    destination({
      ...config,
      ATLAS_ALERTS_WEBHOOK_URL: "https://receiver.example.org/hook",
    }).secret,
  ).toBeUndefined();
});

test("recusa endereços locais e domínios inválidos no plano e no webhook", () => {
  for (const host of ["127.0.0.1", "atlas.local", "srv.internal", "-atlas.test"]) {
    expect(() => hostname(host)).toThrow("WEB_DOMAIN");
    expect(() =>
      destination({
        CLOUDFLARE_ALERTS_TOKEN: crypto.randomUUID(),
        ATLAS_ALERTS_WEBHOOK_URL: `https://${host}/receber`,
      }),
    ).toThrow("ATLAS_ALERTS_WEBHOOK_URL");
  }
});
