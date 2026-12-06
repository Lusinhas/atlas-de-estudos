type Transport = (url: URL, init: RequestInit) => Promise<Response>;
type Result = {
  success?: unknown;
  result?: unknown;
  result_info?: { total_pages?: number; total_count?: number };
};
type Webhook = { name: string; url?: string };

export class CloudflareAlerts {
  private readonly endpoint: URL;

  constructor(
    account: string,
    private readonly token: string,
    private readonly transfer: Transport = fetch,
  ) {
    if (!/^[a-f0-9]{32}$/i.test(account)) {
      throw new Error("Identificador de conta inválido.");
    }

    this.endpoint = new URL(
      `/client/v4/accounts/${account}/alerting/v3/destinations/webhooks`,
      "https://api.cloudflare.com",
    );
  }

  async list() {
    const { result, result_info } = await this.call();
    if (
      !Array.isArray(result) ||
      !result.every(webhook) ||
      (result_info?.total_pages ?? 1) > 1 ||
      (result_info?.total_count ?? result.length) !== result.length
    ) {
      throw new Error("A Cloudflare não devolveu a lista completa de destinos.");
    }

    return result;
  }

  async create(name: string, url: string, secret?: string) {
    const { result } = await this.call(JSON.stringify({ name, url, secret }));
    if (
      !result ||
      typeof result !== "object" ||
      !("id" in result) ||
      typeof result.id !== "string" ||
      !result.id
    ) {
      throw new Error(
        "A resposta de criação é inconclusiva. Consulte Alerts > Destinations antes de repetir.",
      );
    }
  }

  private async call(body?: string): Promise<Result> {
    const failure = "Falha ao consultar a API de alertas da Cloudflare.";
    let response: Response;
    try {
      response = await this.transfer(this.endpoint, {
        method: body ? "POST" : "GET",
        redirect: "error",
        credentials: "omit",
        signal: AbortSignal.timeout(15_000),
        headers: {
          Authorization: `Bearer ${this.token}`,
          ...(body && { "Content-Type": "application/json" }),
        },
        body,
      });
    } catch {
      throw new Error(failure);
    }

    if (!response.ok) {
      throw new Error(`${failure} HTTP ${response.status}.`);
    }

    const data: Result | null = await response.json().catch(() => null);
    if (data?.success !== true) {
      throw new Error(failure);
    }

    return data;
  }
}

function webhook(value: unknown): value is Webhook {
  return (
    !!value &&
    typeof value === "object" &&
    "name" in value &&
    typeof value.name === "string" &&
    (!("url" in value) || typeof value.url === "string")
  );
}
