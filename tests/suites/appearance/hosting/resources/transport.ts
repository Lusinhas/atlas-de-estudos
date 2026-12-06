import { PublishedImages } from "./media";

export type Transfer = (url: string, init: RequestInit) => Promise<Response>;
type Resource = { body: ArrayBuffer; type: string; status: number; hasItems: boolean };

export class PublicFiles {
  readonly images = new PublishedImages();
  private readonly entries = new Map<string, Promise<Resource>>();

  constructor(private readonly transfer: Transfer) {}

  get(url: string, image = false) {
    let pending = this.entries.get(url);

    if (!pending) {
      pending = this.download(url, image).catch((error) => {
        this.entries.delete(url);

        throw error;
      });
      this.entries.set(url, pending);
    }

    return pending;
  }

  private async download(url: string, image: boolean): Promise<Resource> {
    const options: RequestInit = {
      method: "GET",
      credentials: "omit",
      redirect: "error",
      headers: { Accept: image ? "image/*" : "application/json" },
      signal: AbortSignal.timeout(12_000),
    };
    const response = await this.request(url, options);

    if (response.status !== 200 && response.status !== 404) {
      throw new Error(`O acervo público respondeu com HTTP ${response.status}.`);
    }

    const type = response.headers.get("content-type")?.split(";")[0] ?? "";
    const accepted = image
      ? /^image\/(?:png|jpeg|webp|gif|avif)$/.test(type)
      : type === "application/json";

    if (!accepted) {
      throw new Error("A API pública devolveu um tipo de conteúdo inesperado.");
    }

    const body = await response.arrayBuffer();
    let hasItems = false;

    if (!image && response.ok) {
      const payload: unknown = JSON.parse(new TextDecoder().decode(body));

      if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
        throw new Error("A API pública não devolveu um documento do Atlas.");
      }

      hasItems = "items" in payload && Array.isArray(payload.items);
      this.images.discover(payload);
    }

    return { body, type, status: response.status, hasItems };
  }

  private async request(url: string, options: RequestInit) {
    try {
      const response = await this.transfer(url, options);
      if (
        ![502, 503, 504].includes(response.status) ||
        response.headers.has("retry-after")
      ) {
        return response;
      }

      await response.body?.cancel();
    } catch (error) {
      if (options.signal?.aborted || !(error instanceof TypeError)) {
        throw error;
      }
    }

    await Bun.sleep(150);
    return this.transfer(url, options);
  }
}
