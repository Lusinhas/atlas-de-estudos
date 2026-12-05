import type { EssayModelDetailDto } from "@atlas/core";
import type { LoaderFunctionArgs, MetaFunction } from "react-router";

import { metadata, retrieve, route } from "@/application/data";

export { default } from "./screen";

export function loader({ params, request }: LoaderFunctionArgs) {
  return retrieve<EssayModelDetailDto>(
    route("modelos", params.slug ?? ""),
    undefined,
    request,
  );
}

export const meta: MetaFunction<typeof loader> = ({ loaderData }) =>
  metadata(loaderData?.title ?? "Modelo de redação");
