import { test as secure } from "~/platform/tls";
import { mailSite } from "./index";

export const test = secure.extend<{ site: Awaited<ReturnType<typeof mailSite>> }>({
  site: [
    async ({ localCertificate }, use) => {
      await using site = await mailSite(localCertificate);
      await use(site);
    },
    { timeout: 30_000 },
  ],
});
