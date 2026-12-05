import { localOptions } from "@scripts/local/host";
import { convertV4MiniflareOptions, Miniflare } from "@scripts/node_modules/miniflare";
import { fixture } from "~/platform/hosting";
import { type Certificate, listener } from "~/platform/tls";

import { Inbox } from "./inbox";

export async function mailSite(certificate: Certificate) {
  const socket = listener(certificate);

  try {
    const site = await fixture(0, false, true, async (options) => {
      const host = await startMailHost(options, socket.origin);
      socket.use(await host.ready);
      return host;
    });

    return {
      origin: socket.origin,
      host: site.host,
      inbox: new Inbox(certificate.cert, socket.origin),
      async [Symbol.asyncDispose]() {
        try {
          await socket[Symbol.asyncDispose]();
        } finally {
          await site.close();
        }
      },
    };
  } catch (error) {
    await socket[Symbol.asyncDispose]();
    throw error;
  }
}

export async function startMailHost(
  site: { state: string; port: number },
  webOrigin: string,
) {
  const options = await localOptions(site);
  const backend = options.workers.find((item) => item.name === "atlas-backend");
  if (!backend) {
    throw new Error("A fixture depende do Worker do backend.");
  }

  backend.email = { send_email: [{ name: "STUDENT_EMAIL" }] };
  backend.bindings = {
    ...backend.bindings,
    STUDENT_EMAIL_FROM: "atlas@example.invalid",
    WEB_ORIGIN: webOrigin,
  };
  const host = new Miniflare(
    convertV4MiniflareOptions({
      ...options,
      unsafeLocalExplorer: true,
    }),
  );
  try {
    await host.ready;
    return host;
  } catch (error) {
    await host.dispose();
    throw error;
  }
}
