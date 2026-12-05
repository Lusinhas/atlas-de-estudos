import { expect, test } from "bun:test";

import { prepare } from "@scripts/alerts";
import { CloudflareAlerts } from "@scripts/alerts/client";
import { installation } from "@scripts/alerts/options";

import { settings } from "./index";

const account = settings.CLOUDFLARE_ACCOUNT_ID;
const url = "https://receiver.example.org/hook";
const authentication = () => crypto.randomUUID();
const { name } = installation(settings);

test("cadastra no endereço oficial e reutiliza o destino em uma segunda execução", async () => {
  const calls: string[] = [];
  const entries: { name: string; url: string }[] = [];
  const token = authentication();
  const secret = authentication();
  const cloud = new CloudflareAlerts(account, token, async (address, init) => {
    expect(address.href).toBe(
      `https://api.cloudflare.com/client/v4/accounts/${account}/alerting/v3/destinations/webhooks`,
    );
    expect(init.redirect).toBe("error");
    expect(init.credentials).toBe("omit");
    expect(new Headers(init.headers).get("Authorization")).toBe(`Bearer ${token}`);
    calls.push(init.method ?? "");
    if (init.method === "POST") {
      expect(JSON.parse(String(init.body))).toEqual({ name, url, secret });
      entries.push({ name, url });
      return Response.json({ success: true, result: { id: crypto.randomUUID() } });
    }

    return Response.json({ success: true, result: entries });
  });

  await prepare(cloud, name, url, secret);
  await prepare(cloud, name, url, secret);
  expect(calls).toEqual(["GET", "POST", "GET", "GET"]);
});

test("preserva destinos divergentes, ambíguos e listas incompletas", async () => {
  for (const envelope of [
    { result: [{ name, url: "https://other.example.org/" }] },
    { result: [{ name: "outro", url }] },
    { result: [{ name }] },
    {
      result: [
        { name, url },
        { name, url },
      ],
    },
    { result: [], result_info: { total_pages: 2 } },
  ]) {
    const cloud = new CloudflareAlerts(account, authentication(), async (_, init) => {
      expect(init.method).toBe("GET");
      return Response.json({ success: true, ...envelope });
    });

    await expect(prepare(cloud, name, url)).rejects.toThrow(/destino/);
  }
});

test("oculta mensagens externas, credenciais e URLs em falhas", async () => {
  const secret = authentication();
  const transports = [
    async () => {
      throw new Error(secret);
    },
    async () => new Response(secret, { status: 403 }),
    async () => Response.json({ success: false, errors: [{ message: secret }] }),
    async () => new Response(secret),
    async () => new Response(null, { status: 302, headers: { location: url } }),
  ];

  for (const transfer of transports) {
    const cloud = new CloudflareAlerts(account, secret, transfer);
    await expect(cloud.list()).rejects.toThrow(
      /^Falha ao consultar a API de alertas da Cloudflare\.( HTTP (403|302)\.)?$/,
    );
  }
});

test("não repete a criação se a API confirmar sem mostrar o destino na lista", async () => {
  const calls: string[] = [];
  const cloud = new CloudflareAlerts(account, authentication(), async (_, init) => {
    calls.push(init.method ?? "");
    const result = init.method === "POST" ? { id: crypto.randomUUID() } : [];

    return Response.json({ success: true, result });
  });

  await expect(prepare(cloud, name, url)).rejects.toThrow("antes de repetir");
  expect(calls).toEqual(["GET", "POST", "GET"]);
});
