import type { TrainingTrackDetailDto } from "@atlas/core";
import type { LoaderFunctionArgs, MetaFunction } from "react-router";

import { metadata, retrieve, route } from "@/application/data";

export { default } from "./screen";

export function loader({ params, request }: LoaderFunctionArgs) {
  return retrieve<TrainingTrackDetailDto>(
    route("treinos", params.slug ?? ""),
    undefined,
    request,
  );
}

export const meta: MetaFunction<typeof loader> = ({ loaderData }) =>
  metadata(loaderData?.track.title ?? "Treino");
