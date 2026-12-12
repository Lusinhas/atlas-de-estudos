import { parse } from "~/ui/session";

export type Api = (path: string, init?: RequestInit) => Promise<Response>;

export class PracticeApi {
  constructor(private readonly send: Api) {}

  async read<T>(path: string, init?: RequestInit): Promise<T> {
    const response = await this.send(`/api/${path}`, init);

    return parse(response, "Conteúdo indisponível.");
  }
}
