import type { EssayListDto } from "@atlas/core";
import { type LoaderFunctionArgs, redirect } from "react-router";

import { institutions, listing, metadata, retrieve } from "@/application/data";
import { writingLibrary } from "../desk";

export { default } from "./screen";

export async function loader({ request }: LoaderFunctionArgs) {
  const previous = new URL(request.url).searchParams.get("repertorio");

  if (previous !== null) {
    const search = new URLSearchParams({ busca: previous.trim() });

    throw redirect(`/redacoes/repertorios${previous.trim() ? `?${search}` : ""}`);
  }

  const [prompts, library, boards] = await Promise.all([
    retrieve<EssayListDto>(
      "/redacoes",
      listing(request, ["busca", "instituicoes", "anos"]),
      request,
    ),
    writingLibrary(request),
    institutions(request),
  ]);

  return { prompts, counts: library.counts, institutions: boards };
}

export const meta = () => metadata("Oficina de redação");
