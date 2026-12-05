import type { EssayModelListDto } from "@atlas/core";
import type { LoaderFunctionArgs } from "react-router";

import { listing, metadata, retrieve } from "@/application/data";
import { writingLibrary } from "../desk";

export { default } from "./screen";

export async function loader({ request }: LoaderFunctionArgs) {
  const [models, library] = await Promise.all([
    retrieve<EssayModelListDto>("/modelos", listing(request, ["busca"]), request),
    writingLibrary(request),
  ]);

  return { models, counts: library.counts };
}

export const meta = () => metadata("Modelos de redação");
