import type { LoaderFunctionArgs } from "react-router";

import { InventoryReader } from "../inventory/read";
import { sectionOf, sections } from "../resources";
import { editorSession, hasSession } from "../resources/session";

export async function loader({ params, request, context }: LoaderFunctionArgs) {
  const query = new URL(request.url).searchParams;
  const section = sectionOf(params.section ?? query.get("secao"));
  const id = query.get("id");
  const empty = { session: null, section, id, listing: null, record: null };

  if (params.section && params.section !== sections[section][0]) {
    throw new Response("Área editorial não encontrada.", { status: 404 });
  }

  if (!hasSession(request)) {
    return empty;
  }

  const reader = new InventoryReader(request);
  const [identity, content] = await Promise.allSettled([
    editorSession(request, context),
    reader.read(section, id, query),
  ]);

  if (identity.status === "rejected") {
    throw identity.reason;
  }

  if (
    !identity.value ||
    (content.status === "rejected" && content.reason?.status === 401)
  ) {
    return empty;
  }

  if (content.status === "rejected") {
    throw content.reason;
  }

  return { session: identity.value, section, id, ...content.value };
}
