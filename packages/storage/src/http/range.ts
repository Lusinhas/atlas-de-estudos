export interface ByteRange {
  offset: number;
  length: number;
}

type Representation = Pick<R2Object, "size" | "httpEtag" | "uploaded">;

export function byteRange(
  headers: Headers,
  object: Representation,
): ByteRange | null | undefined {
  const value = headers.get("range") ?? "";
  const match = /^bytes=(\d*)-(\d*)$/i.exec(value);

  if (!match || !applies(headers.get("if-range"), object)) {
    return undefined;
  }

  const [, first, last] = match;

  if (!first && !last) {
    return undefined;
  }

  const offset = first ? Number(first) : Math.max(0, object.size - Number(last));
  const end = first && last ? Math.min(Number(last), object.size - 1) : object.size - 1;
  const length = end - offset + 1;

  return length > 0 ? { offset, length } : null;
}

function applies(value: string | null, object: Representation): boolean {
  return (
    value === null ||
    value === object.httpEtag ||
    value === object.uploaded.toUTCString()
  );
}
