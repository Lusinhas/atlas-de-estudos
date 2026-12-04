import { fetchRequest } from "../../src";
import { type Environment, isRow, type Row } from "../../src/runtime";

export const origin = "https://estudos.example";

export class Client {
  headers = new Headers();

  constructor(readonly env: Environment) {}

  call(path: string, method = "GET", data?: unknown) {
    const headers = new Headers(this.headers);
    let body: BodyInit | undefined;

    if (data instanceof FormData) {
      body = data;
    } else if (data !== undefined) {
      headers.set("content-type", "application/json");
      body = JSON.stringify(data);
    }

    return fetchRequest(
      new Request(`${origin}/api/${path}`, { method, headers, body }),
      this.env,
    );
  }

  async read<T>(
    schema: { parse(value: unknown): T },
    ...args: Parameters<Client["json"]>
  ) {
    return schema.parse(await this.json(...args));
  }

  async json(
    path: string,
    method = "GET",
    data?: unknown,
    expected = 200,
  ): Promise<Row> {
    const result = await this.call(path, method, data);
    const content = await result.json();

    if (result.status !== expected) {
      throw new Error(`${path} ${result.status} ${JSON.stringify(content)}`);
    }

    confirm(isRow(content), "Resposta deve ser um objeto JSON");

    return content;
  }
}

export function confirm(value: unknown, message: string): asserts value {
  if (!value) {
    throw new Error(message);
  }
}
