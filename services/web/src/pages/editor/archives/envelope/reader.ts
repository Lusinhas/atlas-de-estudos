export function malformed(): never {
  throw new TypeError("O ZIP está incompleto ou contém registros incompatíveis.");
}

export async function read(
  file: File,
  offset: number,
  length: number,
  signal: AbortSignal,
) {
  signal.throwIfAborted();

  if (offset < 0 || length < 0 || offset + length > file.size) {
    malformed();
  }

  const buffer = await file.slice(offset, offset + length).arrayBuffer();
  signal.throwIfAborted();

  if (buffer.byteLength !== length) {
    malformed();
  }

  return new DataView(buffer);
}

export function nameAt(view: DataView, offset: number, length: number) {
  const bytes = new Uint8Array(view.buffer, view.byteOffset + offset, length);

  return new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes);
}

export async function footer(file: File, signal: AbortSignal) {
  if (file.size < 22) {
    malformed();
  }

  const start = file.size - 22;
  const end = await read(file, start, 22, signal);

  if (end.getUint32(0, true) === 0x06054b50 && end.getUint16(20, true) === 0) {
    return { offset: start, end };
  }

  const size = Math.min(file.size, 65535 + 22);
  const tail = await read(file, file.size - size, size, signal);

  for (let at = size - 22; at >= 0; at--) {
    if (
      tail.getUint32(at, true) === 0x06054b50 &&
      at + 22 + tail.getUint16(at + 20, true) === size
    ) {
      return { offset: file.size - size + at, end: new DataView(tail.buffer, at, 22) };
    }
  }

  return malformed();
}
