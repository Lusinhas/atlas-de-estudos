import type { Neighbor, Question, Sequence } from "~/features/questions/reader";
import type { CrumbStep } from "~/ui/page";
import { examTitle } from "~/ui/practice";

export interface Route {
  trail: CrumbStep[];
  back: { href: string; label: string };
  previous?: string;
  next?: string;
  nextLabel: string;
  position?: string;
  place?: string;
}

const bookletPage = 30;

export function questionRoute(q: Question, url: URL): Route {
  const order = q.sequence ?? implied(url);
  const title = `Questão ${q.code ?? q.number}`;

  if (order?.kind === "caderno") {
    return bookletRoute(q, order, title);
  }

  return order ? listRoute(q, order, title) : plainRoute(q, title);
}

export function rowAnchor(id: string) {
  return `q-${id}`;
}

export function listLink(id: string, scope: string, page = 1) {
  const list = new URLSearchParams(scope);

  if (page > 1) {
    list.set("pagina", String(page));
  } else {
    list.delete("pagina");
  }

  const query = list.toString();

  if (!query) {
    return `/questoes/${id}`;
  }

  return `/questoes/${id}?${new URLSearchParams({ lista: query })}`;
}

function implied(url: URL): Sequence | undefined {
  const list = url.searchParams.get("lista");
  const booklet = url.searchParams.get("caderno") ?? url.searchParams.get("examId");

  if (booklet) {
    return { kind: "caderno", scope: booklet };
  }

  return list === null ? undefined : { kind: "lista", scope: list };
}

function listRoute(q: Question, order: Sequence, title: string): Route {
  const query = order.scope ? `?${order.scope}` : "";
  const back = `/questoes${query}#${rowAnchor(q.id)}`;
  const link = (item?: Neighbor) => item && listLink(item.id, order.scope, item.page);
  const filtered = !!order.scope;

  return {
    trail: [{ label: "Banco de questões", href: back }, { label: title }],
    back: { href: back, label: filtered ? "Voltar à lista" : "Voltar ao banco" },
    previous: link(order.previous),
    next: link(order.next),
    nextLabel: "Próxima questão",
    position: place(order, filtered ? "na lista" : "no banco"),
    place: spot(order),
  };
}

function bookletRoute(q: Question, order: Sequence, title: string): Route {
  const back = bookletLink(q, order);
  const context = `?${new URLSearchParams({ caderno: order.scope })}`;
  const link = (id?: string | null) => (id ? `/questoes/${id}${context}` : undefined);

  return {
    trail: [
      { label: "Arquivo de provas", href: "/provas" },
      { label: examTitle(q.exam), href: back },
      { label: title },
    ],
    back: { href: back, label: "Voltar ao caderno" },
    previous: link(order.previous?.id),
    next: link(order.next?.id ?? q.nextQuestionId),
    nextLabel: "Próxima do caderno",
    position: place(order, "no caderno"),
    place: spot(order),
  };
}

function plainRoute(q: Question, title: string): Route {
  return {
    trail: [{ label: "Banco de questões", href: "/questoes" }, { label: title }],
    back: { href: "/questoes", label: "Voltar ao banco" },
    next: q.nextQuestionId ? `/questoes/${q.nextQuestionId}` : undefined,
    nextLabel: "Próxima questão",
  };
}

function bookletLink(q: Question, order: Sequence) {
  const query = new URLSearchParams({ caderno: order.scope });
  const page = Math.ceil((order.position ?? 1) / bookletPage);
  const path = `/provas/${encodeURIComponent(q.exam.institution.slug ?? "")}`;

  if (page > 1) {
    query.set("pagina", String(page));
  }

  return `${path}/${q.exam.year}?${query}#${rowAnchor(q.id)}`;
}

function spot({ position, total }: Sequence) {
  return position && total ? `${position} de ${total}` : undefined;
}

function place({ position, total }: Sequence, where: string) {
  return position && total ? `Questão ${position} de ${total} ${where}` : undefined;
}
