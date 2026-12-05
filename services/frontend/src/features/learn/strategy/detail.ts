import type { LessonDetailDto } from "@atlas/core";
import type { LoaderFunctionArgs } from "react-router";
import { retrieve, route } from "@/application/data";
import { withExercises } from "../reader/workshop/catalog";

export function loader({ params, request }: LoaderFunctionArgs) {
  return retrieve<LessonDetailDto>(
    route("estrategias", params.lesson ?? ""),
    undefined,
    request,
  ).then(withExercises);
}
