export const shell = "/caderno/sem-rede/leitor.html";
export const logo = "/atlas.svg";
const fontPath = /\/(?:assets\/[\w.-]+|fonts\/(?:incisa|inter)\/[a-z]+)\.woff2/g;
export const prefix = "atlas-offline-shell-";
declare const ATLAS_OFFLINE_VERSION: string;
export const version =
  typeof ATLAS_OFFLINE_VERSION === "string" ? ATLAS_OFFLINE_VERSION : "v1";
export const cacheName = prefix + version;

export async function installShell() {
  const cache = await caches.open(cacheName);
  const response = await fetch(shell, publicRequest);
  if (!response.ok || !response.headers.get("content-type")?.includes("text/html")) {
    throw new Error("O leitor local não está disponível.");
  }

  const markup = await response.clone().text();
  const assets = [...markup.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)]
    .map((match) => match[1])
    .filter((url) => /^\/assets\/[\w./-]+$/.test(url ?? ""));

  if (!assets.length) {
    throw new Error("Os arquivos do leitor não foram publicados.");
  }

  const fonts = new Set<string>();
  for (const url of new Set(assets)) {
    const asset = await publicAsset(url);

    if (url.endsWith(".css")) {
      for (const match of (await asset.clone().text()).matchAll(fontPath)) {
        fonts.add(match[0]);
      }
    }

    await cache.put(url, asset);
  }

  for (const url of [...fonts, logo]) {
    await cache.put(url, await publicAsset(url));
  }

  await cache.put(shell, response);
}

export function shellAsset(path: string) {
  return path === logo || path.startsWith("/assets/") || path.startsWith("/fonts/");
}

export async function shellResponse(request: Request, path: string) {
  const cache = await caches.open(cacheName);

  return (await cache.match(path)) ?? fetch(request);
}

async function publicAsset(path: string) {
  const response = await fetch(path, publicRequest);

  if (!response.ok) {
    throw new Error("Um arquivo do leitor não está disponível.");
  }

  return response;
}

const publicRequest: RequestInit = {
  cache: "reload",
  credentials: "omit",
  redirect: "error",
};
