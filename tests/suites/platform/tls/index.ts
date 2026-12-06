import { test as base } from "@playwright/test";
import { chromiumOptions } from "~/platform/hosting/local";
import { type Certificate, certificate } from "./certificate";

export { listener } from "./listener";
export type { Certificate };

export const test = base.extend<object, { localCertificate: Certificate }>({
  localCertificate: [
    async ({ browserName }, use) => {
      if (browserName !== "chromium") {
        throw new Error("A confiança no certificado local requer Chromium.");
      }

      await use(await certificate());
    },
    { scope: "worker" },
  ],
  launchOptions: [
    async ({ localCertificate }, use) => {
      const pin = `--ignore-certificate-errors-spki-list=${localCertificate.fingerprint}`;
      await use({ ...chromiumOptions, args: [...(chromiumOptions.args ?? []), pin] });
    },
    { scope: "worker" },
  ],
});
