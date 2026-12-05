export type Api = (path: string, init?: RequestInit) => Promise<Response>;

export class PracticeApi {
  constructor(private readonly send: Api) {}

  async read<T>(path: string, init?: RequestInit): Promise<T> {
    const response = await this.send(`/api/${path}`, init);

    if (!response.ok) {
      const payload = (await response.json().catch(() => null)) as {
        error?: { message?: string };
      } | null;
      const message = payload?.error?.message ?? "Conteúdo indisponível.";
      throw Object.assign(new Error(message), { status: response.status });
    }

    return (await response.json()) as T;
  }
}
