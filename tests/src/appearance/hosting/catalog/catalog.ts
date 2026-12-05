import { Response as WorkerResponse } from "@scripts/node_modules/miniflare";
import {
  PublicFiles,
  production,
  publicUrl,
  type Transfer,
} from "~/appearance/hosting/resources";

export class PublicCatalog {
  private legacy?: Promise<boolean>;
  private readonly files: PublicFiles;

  constructor(transfer: Transfer = fetch) {
    this.files = new PublicFiles(transfer);
  }

  async read(request: Pick<Request, "method" | "url">) {
    if (request.method !== "GET") {
      return new WorkerResponse(null, { status: 405, headers: { Allow: "GET" } });
    }

    const local = new URL(request.url);
    if (local.pathname === "/api/student/session" && !local.search) {
      return WorkerResponse.json({
        authenticated: false,
        pendingMfa: false,
        methods: [],
        accessRequired: false,
        registrationOpen: false,
        emailVerificationRequired: false,
      });
    }

    const image = this.files.images.find(local);

    try {
      const url = image ?? (await this.address(local));

      if (!url) {
        return new WorkerResponse(null, { status: 403 });
      }

      const { body, type, status } = await this.files.get(url, !!image);

      return new WorkerResponse(body, {
        status,
        headers: { "content-type": type, "x-content-type-options": "nosniff" },
      });
    } catch {
      return new WorkerResponse(
        JSON.stringify({ error: "Acervo público indisponível." }),
        {
          status: 502,
          headers: { "content-type": "application/json" },
        },
      );
    }
  }

  private async address(local: URL) {
    const current = publicUrl(local, false);

    if (!current) {
      return null;
    }

    this.legacy ??= this.detect().catch((error) => {
      this.legacy = undefined;

      throw error;
    });

    return (await this.legacy) ? publicUrl(local, true)?.href : current.href;
  }

  private async detect() {
    const first = await this.files.get(`${production}/api/lessons?pageSize=1`);
    const legacy = first.status === 404;
    const listing = legacy
      ? await this.files.get(`${production}/api/aulas?porPagina=1`)
      : first;

    if (listing.status !== 200 || !listing.hasItems) {
      throw new Error("O catálogo publicado é incompatível com o frontend.");
    }

    return legacy;
  }
}
