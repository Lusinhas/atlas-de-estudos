import type { EssayRepertoireListDto } from "@atlas/core";
import type { LoaderFunctionArgs } from "react-router";

import { listing, metadata, retrieve } from "@/application/data";
import { writingLibrary } from "../desk";

export { default } from "./screen";

export async function loader({ request }: LoaderFunctionArgs) {
  const [references, library] = await Promise.all([
    retrieve<EssayRepertoireListDto>(
      "/repertorios",
      listing(request, ["busca"]),
      request,
    ),
    writingLibrary(request),
  ]);

  return { references, counts: library.counts };
}

export const meta = () => metadata("Repertórios de redação");
