import { invalid } from "../../../runtime";
import { decode, type Entries, entry, size, utf8 } from "./entries";

const block = 512;

export function untar(data: Uint8Array<ArrayBuffer>) {
  const files: Entries = new Map();
  let pos = 0;

  while (pos + block <= data.length) {
    const header = data.subarray(pos, pos + block);

    if (header.every((n) => n === 0)) {
      break;
    }

    const field = (start: number, end: number) =>
      (decode.decode(header.subarray(start, end)).split("\0")[0] ?? "").trim();
    const name = [field(345, 500), field(0, 100)].filter(Boolean).join("/");
    const count = Number.parseInt(field(124, 136), 8);
    const sum = header.reduce((a, b, i) => a + (i >= 148 && i < 156 ? 32 : b), 0);

    if (
      !Number.isSafeInteger(count) ||
      count < 0 ||
      sum !== parseInt(field(148, 156), 8) ||
      pos + block + count > data.length
    ) {
      invalid("Cabeçalho TAR inválido.");
    }

    const kind = field(156, 157);

    if (kind === "0" || kind === "") {
      entry(files, name, data.subarray(pos + block, pos + block + count));
    } else if (kind !== "5") {
      invalid("Tipo de entrada TAR inválido.");
    }

    pos += block + Math.ceil(count / block) * block;
  }

  return files;
}

export function tar(files: Entries) {
  const parts: BlobPart[] = [];
  let sum = 0;

  for (const [path, data] of files) {
    const pad = (block - (data.length % block)) % block;
    sum += block + data.length + pad;
    size(sum);

    parts.push(header(path, data.length), data, new Uint8Array(pad));
  }

  parts.push(new Uint8Array(1024));

  return new Blob(parts).stream().pipeThrough(new CompressionStream("gzip"));
}

function header(path: string, length: number) {
  const out = new Uint8Array(block);
  const put = (pos: number, text: string) => out.set(utf8.encode(text), pos);

  if (utf8.encode(path).length > 100) {
    invalid("Nome de arquivo muito longo para o pacote.");
  }

  put(0, path);
  put(100, "0000644\0");
  put(108, "0000000\0");
  put(116, "0000000\0");
  put(124, `${length.toString(8).padStart(11, "0")}\0`);
  put(136, "00000000000\0");
  put(148, "        ");
  put(156, "0");
  put(257, "ustar\0");
  put(263, "00");
  put(
    148,
    `${out
      .reduce((a, b) => a + b, 0)
      .toString(8)
      .padStart(6, "0")}\0 `,
  );

  return out;
}
