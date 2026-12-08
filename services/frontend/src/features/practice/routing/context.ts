import type { Listing, PracticeApi } from "~/features/practice/transport";
import type { Neighbor, Sequence } from "~/features/questions/reader";
import { parameters } from "./query";

type Item = { id: string };
type Reader = (page: number) => Promise<Listing<Item>>;

interface Located {
  position: number;
  total: number;
  previous?: Neighbor;
  next?: Neighbor;
}

const bankSize = 18;
const bookletSize = 100;
const bookletPages = 5;

export async function sequence(api: PracticeApi, url: URL, id: string) {
  const list = url.searchParams.get("lista");
  const booklet = url.searchParams.get("caderno") ?? url.searchParams.get("examId");

  if (list !== null) {
    const page = Number(new URLSearchParams(list).get("pagina")) || 1;
    const found = await locate(bankReader(api, url, list), page, id).catch(() => null);

    return { kind: "lista", scope: list, ...found } satisfies Sequence;
  }

  if (booklet) {
    const found = await scan(bookletReader(api, booklet), id).catch(() => null);

    return { kind: "caderno", scope: booklet, ...found } satisfies Sequence;
  }
}

function bankReader(api: PracticeApi, url: URL, list: string): Reader {
  return (page) => {
    const target = new URL(`/questoes?${list}`, url);
    target.searchParams.set("pagina", String(page));

    return api.read(`questions?${parameters(target, bankSize)}`);
  };
}

function bookletReader(api: PracticeApi, exam: string): Reader {
  return async (page) => {
    const query = new URLSearchParams({
      pageSize: String(bookletSize),
      page: String(page),
    });
    const path = `exams/${encodeURIComponent(exam)}?${query}`;

    return (await api.read<{ questions: Listing<Item> }>(path)).questions;
  };
}

async function scan(read: Reader, id: string) {
  for (let page = 1; page <= bookletPages; page++) {
    const listing = await read(page);
    const found = await place(read, listing, page, id);

    if (found || page * listing.pageSize >= listing.total) {
      return found;
    }
  }
}

async function locate(read: Reader, page: number, id: string) {
  return place(read, await read(page), page, id);
}

async function place(read: Reader, current: Listing<Item>, page: number, id: string) {
  const index = current.items.findIndex((item) => item.id === id);

  if (index < 0) {
    return undefined;
  }

  const located: Located = {
    position: (page - 1) * current.pageSize + index + 1,
    total: current.total,
    previous: await before(read, current, page, index),
    next: await after(read, current, page, index),
  };

  return located;
}

async function before(read: Reader, list: Listing<Item>, page: number, index: number) {
  if (index > 0) {
    return { id: list.items[index - 1].id, page };
  }

  return page > 1 ? edge(read, page - 1, -1) : undefined;
}

async function after(read: Reader, list: Listing<Item>, page: number, index: number) {
  if (index < list.items.length - 1) {
    return { id: list.items[index + 1].id, page };
  }

  return page * list.pageSize < list.total ? edge(read, page + 1, 0) : undefined;
}

async function edge(read: Reader, page: number, at: number) {
  const item = (await read(page)).items.at(at);

  return item ? { id: item.id, page } : undefined;
}
