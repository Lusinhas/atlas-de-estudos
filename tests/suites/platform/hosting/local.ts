import type { LaunchOptions } from "@playwright/test";

export const chromiumOptions: LaunchOptions = {
  args: ["--disable-lcd-text"],
  executablePath: Bun.env.ATLAS_CHROMIUM || undefined,
};

export const fixtureReady = "Atlas pronto para testes";

export function localOrigin(address: string) {
  const url = URL.parse(address);
  const loopback =
    url &&
    (["localhost", "[::1]"].includes(url.hostname) ||
      /^127(?:\.\d{1,3}){3}$/.test(url.hostname));

  if (
    !url ||
    !loopback ||
    !["http:", "https:"].includes(url.protocol) ||
    url.href !== `${url.origin}/`
  ) {
    throw new Error("Os testes que gravam dados precisam de uma origem de loopback.");
  }

  return url.origin;
}

export function onLocalhost(origin: string) {
  const address = new URL(origin);
  address.hostname = "localhost";

  return address.origin;
}
