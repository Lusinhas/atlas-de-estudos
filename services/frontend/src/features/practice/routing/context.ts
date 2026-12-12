import type { PracticeApi } from "~/features/practice/transport";
import type { Neighbor, Sequence } from "~/features/questions/reader";
import { parameters } from "./query";

interface Located {
  position: number;
  total: number;
  previous: Neighbor | null;
  next: Neighbor | null;
}

const bankSize = 18;
const bookletSize = "100";

export async function sequence(api: PracticeApi, url: URL, id: string) {
  const list = url.searchParams.get("lista");
  const booklet = url.searchParams.get("caderno") ?? url.searchParams.get("examId");

  if (list !== null) {
    const query = parameters(new URL(`/questoes?${list}`, url), bankSize);
    const found = await locate(api, id, query);

    return { kind: "lista", scope: list, ...found } satisfies Sequence;
  }

  if (booklet) {
    const query = new URLSearchParams({ examId: booklet, pageSize: bookletSize });
    const found = await locate(api, id, query);

    return { kind: "caderno", scope: booklet, ...found } satisfies Sequence;
  }

  return bank(api, url, id);
}

async function bank(api: PracticeApi, url: URL, id: string) {
  const query = parameters(new URL("/questoes", url), bankSize);
  const found = await locate(api, id, query);

  return found.position
    ? ({ kind: "lista", scope: "", ...found } satisfies Sequence)
    : undefined;
}

async function locate(api: PracticeApi, id: string, query: URLSearchParams) {
  const path = `questions/${encodeURIComponent(id)}/sequence?${query}`;
  const found = await api.read<Located>(path).catch(() => null);

  if (!found) {
    return {};
  }

  return {
    position: found.position,
    total: found.total,
    previous: found.previous ?? undefined,
    next: found.next ?? undefined,
  };
}
