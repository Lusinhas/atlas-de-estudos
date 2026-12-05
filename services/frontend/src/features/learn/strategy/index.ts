import type { MetaFunction } from "react-router";
import { metadata } from "@/application/data";

import type { loader } from "./detail";

export { shouldRevalidate } from "../lesson";
export { default } from "../lesson/screen";
export { loader } from "./detail";

export const meta: MetaFunction<typeof loader> = ({ loaderData }) =>
  metadata(
    loaderData?.lesson.title ?? "Estratégia de prova",
    loaderData?.lesson.subtitle ?? undefined,
  );
