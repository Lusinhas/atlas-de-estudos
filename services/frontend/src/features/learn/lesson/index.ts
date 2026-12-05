import type { LessonDetailDto } from "@atlas/core";
import type {
  LoaderFunctionArgs,
  MetaFunction,
  ShouldRevalidateFunction,
} from "react-router";
import { redirect } from "react-router";
import {
  metadata,
  readingPath,
  retrieve,
  route,
  strategyCourse,
} from "@/application/data";
import { withExercises } from "../reader/workshop/catalog";

export { default } from "./screen";

export function loader({ params, request }: LoaderFunctionArgs) {
  if (params.course === strategyCourse) {
    const url = new URL(request.url);
    const href = readingPath(params.course, params.lesson);

    throw redirect(href + url.search + url.hash, 308);
  }

  return retrieve<LessonDetailDto>(
    route("aulas", params.course ?? "", params.lesson ?? ""),
    undefined,
    request,
  ).then(withExercises);
}

export const meta: MetaFunction<typeof loader> = ({ loaderData }) =>
  metadata(
    loaderData?.lesson.title ?? "Aula",
    loaderData?.lesson.subtitle ?? undefined,
  );

export const shouldRevalidate: ShouldRevalidateFunction = ({
  currentUrl,
  nextUrl,
  formMethod,
  defaultShouldRevalidate,
}) => {
  if (
    !formMethod &&
    currentUrl.pathname === nextUrl.pathname &&
    currentUrl.search !== nextUrl.search
  ) {
    return false;
  }

  return defaultShouldRevalidate;
};
