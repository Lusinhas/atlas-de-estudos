import type { ExamSummaryDto } from "@atlas/core";
import type { LoaderFunctionArgs } from "react-router";

import { institutions, listing, metadata, retrieve } from "@/application/data";

export { default } from "./screen";

export type ExamList = {
  items: ExamSummaryDto[];
  page: number;
  pageSize: number;
  total: number;
};

export async function loader({ request }: LoaderFunctionArgs) {
  const query = listing(request, ["busca", "instituicoes", "anos"]);
  const [exams, boards] = await Promise.all([
    retrieve<ExamList>("/provas", query, request),
    institutions(request),
  ]);

  return { exams, institutions: boards };
}

export const meta = () => metadata("Arquivo de provas");
