import { expect, test } from "bun:test";
import type { ShouldRevalidateFunctionArgs } from "react-router";

import {
  directoryRevalidation,
  isDirectory,
  readingShellRevalidation,
} from "../../src/data/navigation/directory";

function revalidate(
  from: string,
  to: string,
  method?: "GET" | "POST",
  decide = directoryRevalidation,
) {
  const origin = "https://atlas.test";
  const args: ShouldRevalidateFunctionArgs = {
    currentParams: {},
    nextParams: {},
    currentUrl: new URL(from, origin),
    nextUrl: new URL(to, origin),
    formMethod: method,
    defaultShouldRevalidate: true,
  };

  return decide(args);
}

test("reading navigation reuses the shell while forms and explicit retries revalidate", () => {
  const from = "/aulas?area=matematica";
  const course = "/aulas/matematica";

  expect(revalidate(from, course, undefined, readingShellRevalidation)).toBe(false);
  expect(revalidate(course, course, undefined, readingShellRevalidation)).toBe(true);
  expect(revalidate(from, course, "POST", readingShellRevalidation)).toBe(true);
  expect(revalidate("/admin", course, undefined, readingShellRevalidation)).toBe(true);
  expect(revalidate(course, "/admin", undefined, readingShellRevalidation)).toBe(true);
});

test("single area navigation can reuse the entire directory in both directions", () => {
  expect(revalidate("/aulas", "/aulas?area=natureza")).toBe(false);
  expect(revalidate("/aulas?area=natureza", "/aulas?area=humanas")).toBe(false);
  expect(revalidate("/aulas?area=natureza", "/aulas", "GET")).toBe(false);
  expect(isDirectory(new URLSearchParams("area=linguagens&busca=&curso="))).toBe(true);
});

test("changing search, paging, courses or submitting changes still loads data", () => {
  for (const query of ["busca=texto", "pagina=2", "curso=fisica", "tipos=base"]) {
    expect(revalidate("/aulas?area=natureza", `/aulas?${query}`)).toBe(true);
    expect(revalidate(`/aulas?${query}`, "/aulas?area=natureza")).toBe(true);
  }

  expect(revalidate("/aulas", "/aulas?area=natureza", "POST")).toBe(true);
  expect(revalidate("/aulas", "/aulas")).toBe(true);
  expect(revalidate("/aulas", "/treinos")).toBe(true);
});
