import { parseHttpDate } from "./dates";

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
  const failed =
    match !== null
      ? !matchesTag(match, object.httpEtag, false)
      : modified > parseHttpDate(headers.get("if-unmodified-since"));

  if (failed) {
    return 412;
  }

  const cached =
    none !== null
      ? matchesTag(none, object.httpEtag, true)
      : modified <= parseHttpDate(headers.get("if-modified-since"));

  if (cached) {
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
