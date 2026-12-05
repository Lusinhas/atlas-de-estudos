import { join } from "node:path";
import { worker } from "@scripts/local/service";
import {
  convertV4MiniflareOptions,
  Miniflare,
  Response as WorkerResponse,
} from "@scripts/node_modules/miniflare";
import { fixture } from "~/platform/hosting";
import { PublicCatalog } from "./catalog";

import type { PublishedPolicy } from "./policy";

export { isPublicRead, production } from "./resources/contract";

export async function startCandidate() {
  const { folder, options, value } = await worker("frontend");
  const assets = value.assets;

  if (!assets) {
    throw new Error("O frontend precisa do binding ASSETS para a comparação.");
  }

  const catalog = new PublicCatalog();
  options.serviceBindings = { API: (request) => catalog.read(request) };
  options.outboundService = () => new WorkerResponse(null, { status: 403 });
  options.assets = {
    directory: join(folder, assets.directory),
    binding: assets.binding,
    run_worker_first: true,
    routerConfig: { has_user_worker: true, invoke_user_worker_ahead_of_assets: true },
    assetConfig: { html_handling: assets.html_handling ?? "auto-trailing-slash" },
  };

  const host = new Miniflare(
    convertV4MiniflareOptions({ host: "127.0.0.1", port: 0, workers: [options] }),
  );

  try {
    const { origin } = await host.ready;

    return {
      origin,
      close: () => host.dispose(),
      async read(path: string): Promise<unknown> {
        const url = new URL(path, origin);
        if (url.origin !== origin) {
          throw new Error("O roteiro precisa consultar a API local de comparação.");
        }

        const response = await catalog.read({ method: "GET", url: url.href });
        if (!response.ok) {
          throw new Error(
            `Falha ao consultar o acervo em ${path} (HTTP ${response.status}).`,
          );
        }

        return response.json();
      },
    };
  } catch (error) {
    await host.dispose();

    throw error;
  }
}

export async function startRestricted(policy: PublishedPolicy) {
  const site = await fixture(0, false, true);

  try {
    const db = await site.host.getD1Database("DB", "atlas-backend");
    await db
      .prepare(
        "UPDATE student_settings SET registration_open=?,email_verification_required=? WHERE id=1",
      )
      .bind(Number(policy.registrationOpen), Number(policy.emailVerificationRequired))
      .run();

    return { origin: site.origin, close: site.close };
  } catch (error) {
    await site.close();

    throw error;
  }
}
