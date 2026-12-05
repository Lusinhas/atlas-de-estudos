import type { CourseOutlineDto, LessonDetailDto } from "@atlas/core";
import { type LoaderFunctionArgs, type MetaFunction, redirect } from "react-router";

import {
  lessonPath,
  metadata,
  readingPath,
  retrieve,
  route,
  strategyCourse,
} from "@/application/data";

export { default } from "./screen";
export { readCourse as clientLoader, readCourse as loader };

async function readCourse({ params, request }: LoaderFunctionArgs) {
  const slug = params.course ?? "";

  if (slug === strategyCourse) {
    const url = new URL(request.url);

    throw redirect(readingPath(slug) + url.search + url.hash, 308);
  }

  try {
    return await retrieve<CourseOutlineDto>(route("cursos", slug), undefined, request);
  } catch (error) {
    if (!(error instanceof Response) || error.status !== 404) {
      throw error;
    }
  }

  const legacy = await retrieve<LessonDetailDto>(
    route("aulas", slug),
    undefined,
    request,
  );
  const url = new URL(request.url);

  throw redirect(lessonPath(legacy.lesson) + url.search + url.hash);
}

export const meta: MetaFunction<typeof readCourse> = ({ loaderData }) =>
  metadata(loaderData?.course.title ?? "Curso");
