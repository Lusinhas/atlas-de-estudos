import { closeSync, fstatSync, readSync } from "node:fs";
import { assetPath, openFile } from "./regular";

export function openAsset(root: string, name: string, expectedBytes: number) {
  const path = assetPath(root, name);
  const { file, size } = openFile(path);

  if (size !== expectedBytes) {
    closeSync(file);
    throw new Error("Arquivo local ausente ou com tamanho divergente.");
  }

  return new AssetFile(path, size, file);
}

class AssetFile implements Disposable {
  constructor(
    readonly path: string,
    private readonly size: number,
    private file: number | undefined,
  ) {}

  read(): Buffer {
    const file = this.file;

    if (file === undefined) {
      throw new Error("Arquivo de mídia fechado.");
    }

    const body = Buffer.allocUnsafe(this.size);
    let offset = 0;

    while (offset < body.length) {
      const read = readSync(file, body, offset, body.length - offset, offset);

      if (!read) {
        break;
      }

      offset += read;
    }

    if (fstatSync(file).size !== this.size || offset !== this.size) {
      throw new Error("O tamanho do arquivo mudou durante a importação.");
    }

    return body;
  }

  [Symbol.dispose]() {
    const file = this.file;
    this.file = undefined;

    if (file !== undefined) {
      closeSync(file);
    }
  }
}
