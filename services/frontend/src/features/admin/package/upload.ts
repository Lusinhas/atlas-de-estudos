import { request } from "~/features/editor/session";
import { convert, unpack } from "./archive";

export interface Volume {
  imported?: Record<string, number>;
  createdAreas?: string[];
}

export class ImportBatch {
  private volumes: File[] = [];
  private cursor = 0;

  get completed() {
    return this.cursor;
  }

  get total() {
    return this.volumes.length;
  }

  async prepare(files: File[]) {
    const volumes: File[] = [];

    for (const file of files) {
      if (file.size > 24 * 1024 * 1024) {
        throw new Error("O volume excede o limite de 24 MiB.");
      }

      if (!file.name.toLowerCase().endsWith(".zip")) {
        volumes.push(file);
        continue;
      }

      const members = await unpack(new Uint8Array(await file.arrayBuffer()));

      if (members.has("manifest.json")) {
        const bytes = await convert(members);

        volumes.push(
          new File([new Uint8Array(bytes)], file.name.replace(/\.zip$/i, ".tar.gz")),
        );
      } else {
        for (const [name, bytes] of members) {
          if (!/\.(?:tar\.gz|tgz)$/i.test(name)) {
            throw new Error("O ZIP precisa conter volumes TAR.GZ ou manifest.json.");
          }

          volumes.push(new File([new Uint8Array(bytes)], name));
        }
      }
    }

    if (!volumes.length) {
      throw new Error("Nenhum volume disponível para importação.");
    }

    this.volumes = volumes;
    this.cursor = 0;
  }

  async resume<T>(write: (file: File) => Promise<T>, progress: (result: T) => void) {
    while (this.cursor < this.total) {
      const volume = this.volumes[this.cursor];
      const result = await write(volume).catch((error: unknown) => {
        throw refused(volume, error);
      });

      this.cursor++;
      progress(result);
    }
  }
}

function refused(volume: File, error: unknown) {
  const reason = error instanceof Error ? error.message : String(error);

  return new Error(`${volume.name}: ${reason}`, { cause: error });
}

export async function sendVolume(file: File, token: string): Promise<Volume> {
  const form = new FormData();

  form.set("file", file);

  return request("import", "POST", token, form);
}
