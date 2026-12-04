const conditions = [
  "if-match",
  "if-unmodified-since",
  "if-none-match",
  "if-modified-since",
];

type Validator = Pick<R2Object, "httpEtag" | "uploaded">;

export function needsMetadata(request: Request): boolean {
  const headers = request.headers;

  return (
    request.method === "HEAD" ||
    headers.has("range") ||
    conditions.some((name) => headers.has(name))
  );
}

export function conditionalStatus(headers: Headers, object: Validator): number {
  const match = headers.get("if-match");
  const none = headers.get("if-none-match");
  const modified = Math.floor(object.uploaded.getTime() / 1000) * 1000;
  const before = Date.parse(headers.get("if-unmodified-since") ?? "");
  const after = Date.parse(headers.get("if-modified-since") ?? "");

  if (match !== null ? !matchesTag(match, object.httpEtag, false) : modified > before) {
    return 412;
  }

  if (none !== null ? matchesTag(none, object.httpEtag, true) : modified <= after) {
    return 304;
  }

  return 200;
}

function matchesTag(value: string, tag: string, weak: boolean): boolean {
  if (value.trim() === "*") {
    return true;
  }

  const entries = value.matchAll(/(?:^|,)[ \t]*(W\/)?("[^"]*")[ \t]*(?=,|$)/g);

  for (const [, prefix, candidate] of entries) {
    if (candidate === tag && (weak || !prefix)) {
      return true;
    }
  }

  return false;
}
