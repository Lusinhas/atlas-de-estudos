import type { QuestionListDto } from "@atlas/core";
import type { LoaderFunctionArgs } from "react-router";

import { listing, metadata, retrieve } from "@/application/data";

export { default } from "./screen";

export function loader({ request }: LoaderFunctionArgs) {
  const query = listing(request, [
    "busca",
    "instituicoes",
    "anos",
    "areas",
    "assuntos",
    "tipos",
    "dificuldades",
    "fases",
    "comResolucao",
    "ordem",
  ]);

  return retrieve<QuestionListDto>("/questoes", query, request);
}

export const meta = () =>
  metadata(
    "Banco de questões",
    "Resolva questões de vestibulares e acompanhe suas respostas.",
  );
