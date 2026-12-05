import type { EssayDetailDto } from "@atlas/core";
import { type LoaderFunctionArgs, type MetaFunction, redirect } from "react-router";

import { metadata, retrieve, route } from "@/application/data";

export { default } from "./screen";

export async function loader(args: LoaderFunctionArgs) {
  const detail = await readPrompt(args);

  if (args.params.slug !== detail.essay.id) {
    const url = new URL(args.request.url);
    const path = route("redacoes", detail.essay.id);

    throw redirect(path + url.search + url.hash, 308);
  }

  return detail;
}

export function clientLoader(args: LoaderFunctionArgs) {
  return readPrompt(args);
}

function readPrompt({ params, request }: LoaderFunctionArgs) {
  return retrieve<EssayDetailDto>(
    route("redacoes", params.slug ?? ""),
    undefined,
    request,
  );
}

export const meta: MetaFunction<typeof loader> = ({ loaderData }) =>
  metadata(loaderData?.essay.title ?? "Proposta de redação");
