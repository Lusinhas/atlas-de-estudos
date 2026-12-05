import type { ExamDetailDto } from "@atlas/core";
import type { LoaderFunctionArgs, MetaFunction } from "react-router";

import { listing, metadata, retrieve, route } from "@/application/data";

import { bookletMap } from "../concordance/registry";
import type { ExamList } from "../exams";

export { default } from "./screen";

export async function loader({ params, request }: LoaderFunctionArgs) {
  const url = new URL(request.url);
  const institution = params.institution ?? "";
  const year = params.year ?? "";
  let id = url.searchParams.get("caderno");

  if (!id) {
    const edition = await retrieve<ExamList>(
      "/provas",
      new URLSearchParams({ instituicoes: institution, anos: year, porPagina: "1" }),
      request,
    );
    id = edition.items[0]?.id ?? null;
  }

  if (!id) {
    throw new Response("Caderno não encontrado.", { status: 404 });
  }

  const detail = await retrieve<ExamDetailDto>(
    route("provas", id),
    listing(request, [], { porPagina: "30" }),
    request,
  );

  if (
    detail.exam.institution.slug !== institution ||
    String(detail.exam.year) !== year
  ) {
    throw new Response("Edição não encontrada.", { status: 404 });
  }

  return { ...detail, concordance: await bookletMap(detail) };
}

export const meta: MetaFunction<typeof loader> = ({ loaderData }) =>
  metadata(loaderData?.exam.title ?? "Caderno de prova");
