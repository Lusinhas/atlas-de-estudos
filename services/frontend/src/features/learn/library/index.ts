import type { LessonListDto } from "@atlas/core";
import { type LoaderFunctionArgs, redirect } from "react-router";

import { listing, metadata, readingPath, retrieve } from "@/application/data";

import { isDirectory } from "@/application/data/navigation/directory";

export { directoryRevalidation as shouldRevalidate } from "@/application/data/navigation/directory";
export { default } from "./screen";

export function loader({ request }: LoaderFunctionArgs) {
  const params = new URL(request.url).searchParams;
  const course = params.get("curso")?.trim();
  const filtered = ["area", "tipos", "busca", "pagina"].some((key) =>
    params.get(key)?.trim(),
  );

  if (course && params.getAll("curso").length === 1 && !filtered) {
    throw redirect(readingPath(course));
  }

  return retrieve<LessonListDto>(
    "/aulas",
    isDirectory(params)
      ? new URLSearchParams({ porPagina: "1" })
      : listing(request, ["busca", "area", "curso", "tipos"]),
    request,
  );
}

export const meta = () =>
  metadata("Biblioteca de aulas", "Explore aulas organizadas por área e disciplina.");
