import type { QuestionDetailDto } from "@atlas/core";
import type { LoaderFunctionArgs, MetaFunction } from "react-router";

import { metadata, retrieve, route } from "@/application/data";

export { default } from "./screen";

export async function loader({ params, request }: LoaderFunctionArgs) {
  const selected = new URL(request.url).searchParams.get("caderno");
  const query = selected ? new URLSearchParams({ caderno: selected }) : undefined;
  const detail = await retrieve<QuestionDetailDto & { hints?: string[] }>(
    route("questoes", params.id ?? ""),
    query,
    request,
  );

  return { ...detail, selectedBooklet: detail.exam.id === selected ? selected : null };
}

export const meta: MetaFunction<typeof loader> = ({ loaderData: data }) =>
  metadata(
    data
      ? "Questão " +
          data.number +
          " · " +
          data.exam.institution.shortName +
          " " +
          data.exam.year
      : "Questão",
  );
