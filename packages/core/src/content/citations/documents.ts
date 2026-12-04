import { regexes } from "zod/v4/core";

const reserved = /\.(?:localhost|local|internal|test|invalid)$/iu;

export function sourceDocument(
  question: string | null,
  exam: string | null,
  page: number | null,
): string | null {
  const item = publicUrl(question);
  const booklet = publicUrl(exam);

  if (
    item &&
    booklet &&
    item.href !== booklet.href &&
    documentKind(item) === "website" &&
    documentKind(booklet) === "website"
  ) {
    return null;
  }

  const original =
    item && (!booklet || documentKind(item) !== "website") ? item : booklet;

  if (!original) {
    return null;
  }

  if (documentKind(original) === "pdf") {
    const same = !question?.trim() || original === item || item?.href === original.href;
    const fragment = new URLSearchParams(original.hash.slice(1));

    if (same && page !== null && Number.isSafeInteger(page) && page > 0) {
      fragment.set("page", String(page));
      original.hash = fragment.toString();
    } else if (
      original === booklet &&
      original.href !== item?.href &&
      fragment.has("page")
    ) {
      fragment.delete("page");
      original.hash = fragment.toString();
    }
  }

  return original.href;
}

export function documentKind(url: URL): "archive" | "pdf" | "website" {
  const names = [url.pathname, ...url.searchParams.values()];

  if (names.some((name) => /\.(?:zip|rar|7z)$/iu.test(name))) {
    return "archive";
  }

  const stream =
    (url.hostname === "documento.vunesp.com.br" &&
      url.pathname.startsWith("/documento/stream/")) ||
    (url.hostname === "www.cops.uel.br" && url.pathname.endsWith("/download.php")) ||
    (url.hostname === "www.portalselecao.ufu.br" &&
      url.pathname.startsWith("/servicos/arquivo_administrativo/download/"));

  return stream || names.some((name) => /\.pdf$/iu.test(name)) ? "pdf" : "website";
}

function publicUrl(value: string | null) {
  if (!value || !URL.canParse(value)) {
    return null;
  }

  const url = new URL(value);
  const domain = regexes.domain.test(url.hostname);

  return ["https:", "http:"].includes(url.protocol) &&
    domain &&
    !reserved.test(url.hostname) &&
    !url.username &&
    !url.password
    ? url
    : null;
}
