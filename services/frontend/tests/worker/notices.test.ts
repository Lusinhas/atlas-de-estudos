import { expect, mock, test } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import worker from "~/application/server";
import { NoticeCache } from "../../scripts/notices/cache";
import { packageNotice } from "../../scripts/notices/packages";
import { bindings, request } from "./requests";

test("os avisos podem ser lidos com o backend indisponível", async () => {
  const files = [
    "/licenses.txt",
    "/math/fonts/OFL.txt",
    "/fonts/plex/OFL.txt",
    "/fonts/mono/OFL.txt",
    "/fonts/jersey/OFL.txt",
    "/art/credits.txt",
  ];
  const env = {
    ...bindings,
    ASSETS: {
      fetch: async (input: Request) => new Response(new URL(input.url).pathname),
    },
  };

  for (const path of files) {
    const response = await worker.fetch(request(path), env);
    expect(response.status).toBe(200);
    expect(await response.text()).toBe(path);
  }
});

test("o empacotamento prefere o aviso instalado e completa apenas os textos ausentes", async () => {
  const marker = "Aviso de teste";
  const read = mock(async (_source: { url: string; integrity: string }) =>
    new TextEncoder().encode(marker),
  );

  const react = await packageNotice("node_modules/react", { read });
  expect(react.texts.join("\n")).toContain("MIT License");
  expect(read).not.toHaveBeenCalled();

  const icons = await packageNotice("node_modules/lucide-react", { read });
  expect(icons.texts.join("\n")).toContain("Lucide Contributors");
  expect(icons.texts).toContain(marker);

  for (const name of ["remark-math", "rehype-katex"]) {
    const plugin = await packageNotice(`node_modules/${name}`, { read });
    expect(plugin.texts).toEqual([marker]);
  }

  for (const [source] of read.mock.calls) {
    expect(source.url).toMatch(
      /^https:\/\/raw\.githubusercontent\.com\/[^?]+\/[a-f0-9]{40}\/(?:LICENSE|license)$/,
    );
    expect(source.integrity).toMatch(/^sha256-/);
  }
});

test("o cache de avisos verifica o conteúdo e o modo offline nunca executa a coleta", async () => {
  const root = await mkdtemp(join(tmpdir(), "atlas-notices-"));
  const bytes = new TextEncoder().encode("Licença de teste");
  const digest = new Bun.CryptoHasher("sha512").update(bytes).digest();
  const source = {
    url: "https://registry.npmjs.org/teste/-/teste-1.0.0.tgz",
    integrity: `sha512-${digest.toString("base64")}`,
  };
  const online = new NoticeCache(root, false);
  const offline = new NoticeCache(root, true);
  const load = mock(async () => bytes);

  try {
    await Promise.all([online.read(source, load), online.read(source, load)]);
    expect(await offline.read(source, load)).toEqual(bytes);
    expect(load).toHaveBeenCalledTimes(1);

    await Bun.write(join(root, digest.toString("hex")), "dados alterados");
    await expect(offline.read(source, load)).rejects.toThrow("cópia verificada");
    expect(load).toHaveBeenCalledTimes(1);
    await expect(online.read(source, async () => new Uint8Array())).rejects.toThrow(
      "digest",
    );
    expect(await online.read(source, load)).toEqual(bytes);
    expect(await offline.read(source, load)).toEqual(bytes);
    expect(load).toHaveBeenCalledTimes(2);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
