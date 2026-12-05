import type { SearchResultDto } from "@atlas/core";
import type { LoaderFunctionArgs } from "react-router";

import { metadata, retrieve } from "@/application/data";
import { searchParameters } from "./query";

export { default } from "./screen";

export async function loader({ request }: LoaderFunctionArgs) {
  const query = new URL(request.url).searchParams.get("busca")?.trim() ?? "";

  if (query.length < 2) {
    return { query, results: null };
  }

  const params = searchParameters(query);
  const results = await retrieve<SearchResultDto>("/busca", params, request);

  return { query, results };
}

export const meta = () => metadata("Busca no acervo");
