import type { ShouldRevalidateFunction } from "react-router";

export function isDirectory(params: URLSearchParams) {
  return (
    !["busca", "curso", "tipos", "pagina"].some((key) =>
      params.getAll(key).some((value) => value.trim()),
    ) && params.getAll("area").length <= 1
  );
}

export const directoryRevalidation: ShouldRevalidateFunction = ({
  currentUrl,
  nextUrl,
  formMethod,
  defaultShouldRevalidate,
}) => {
  const library =
    currentUrl.pathname === nextUrl.pathname && /^\/aulas\/?$/u.test(nextUrl.pathname);

  if (
    library &&
    (!formMethod || formMethod.toUpperCase() === "GET") &&
    currentUrl.search !== nextUrl.search &&
    isDirectory(currentUrl.searchParams) &&
    isDirectory(nextUrl.searchParams)
  ) {
    return false;
  }

  return defaultShouldRevalidate;
};

export const readingShellRevalidation: ShouldRevalidateFunction = (args) => {
  const { currentUrl, nextUrl, formMethod } = args;
  const reading = /^\/aulas(?:\/|$)/u;

  if (
    (!formMethod || formMethod.toUpperCase() === "GET") &&
    currentUrl.href !== nextUrl.href &&
    reading.test(currentUrl.pathname) &&
    reading.test(nextUrl.pathname)
  ) {
    return false;
  }

  return directoryRevalidation(args);
};
