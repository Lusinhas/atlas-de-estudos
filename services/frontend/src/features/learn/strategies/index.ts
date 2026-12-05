import type { LessonListDto } from "@atlas/core";
import type { LoaderFunctionArgs } from "react-router";

import { listing, metadata, retrieve, strategyCourse } from "@/application/data";

export { default } from "./screen";

export async function loader({ request }: LoaderFunctionArgs) {
  const data = await retrieve<LessonListDto>(
    "/estrategias",
    listing(request, [], { porPagina: "100" }),
    request,
  );
  const course = data.facets.courses.find((item) => item.slug === strategyCourse);

  if (!course) {
    throw new Response("Estratégias indisponíveis.", { status: 404 });
  }

  return { course, data };
}

export const meta = () => metadata("Estratégias de prova");
