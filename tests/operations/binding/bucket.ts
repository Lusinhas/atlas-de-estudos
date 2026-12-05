import { createHash } from "node:crypto";

export interface State {
  files: Record<string, string>;
  denied?: string;
  listError?: string;
  disposeError?: string;
  unconfirmed?: string;
  writeError?: string;
  puts: string[];
  lists: string[];
}

export class FixtureBucket {
  constructor(private readonly state: State) {}

  async list({ prefix }: { prefix: string }) {
    if (this.state.listError) {
      throw new Error(this.state.listError);
    }

    this.state.lists.push(prefix);
    const objects = Object.entries(this.state.files)
      .filter(([key]) => key.startsWith(prefix))
      .map(([key, value]) => ({ key, size: Buffer.byteLength(value) }));

    return { objects, truncated: false };
  }

  async head(key: string) {
    if (key === this.state.denied) {
      throw new Error("Acesso negado pelo bucket.");
    }

    const value = this.state.files[key];

    return value === undefined ? null : { size: Buffer.byteLength(value) };
  }

  async get(key: string) {
    const object = await this.head(key);

    if (!object) {
      return null;
    }

    const response = new Response(this.state.files[key]);

    return {
      ...object,
      body: response.body,
      arrayBuffer: () => response.arrayBuffer(),
    };
  }

  async put(key: string, value: Uint8Array | ArrayBuffer) {
    const data = new Uint8Array(value);
    this.state.puts.push(key);

    const digest = createHash("sha256").update(data).digest("hex").slice(0, 24);
    const logical = `media/${digest}.webp`;

    if (logical === this.state.writeError) {
      throw new Error("Resultado da escrita desconhecido.");
    }

    if (key !== this.state.unconfirmed && logical !== this.state.unconfirmed) {
      this.state.files[key] = new TextDecoder().decode(data);
    }

    return { size: data.byteLength };
  }
}
