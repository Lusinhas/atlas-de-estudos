import { expect, test } from "bun:test";
import { type Group, historyDirection, movement } from "../../src/shell/slides/order";

const reader: Group = {
  surface: "reader",
  paths: ["teoria", "exemplos", "exercicios", "rapida"],
  location: ({ search }) => new URLSearchParams(search).get("modo") ?? "teoria",
};
const sections: Group = {
  surface: "route",
  paths: ["/", "/aulas", "/questoes"],
  location: ({ pathname }) => pathname,
};

test("the same sibling order directs clicks, history and the lock screen", () => {
  const a = { pathname: "/aulas", search: "" };
  const b = { ...a, search: "?modo=rapida" };
  const q = { pathname: "/questoes", search: "" };

  expect(movement(a, b, [reader])).toEqual({ surface: "reader", direction: 1 });
  expect(movement(b, a, [reader])).toEqual({ surface: "reader", direction: -1 });
  expect(movement(q, a, [sections])).toEqual({ surface: "route", direction: -1 });
  expect(movement(a, a, [sections])).toBeUndefined();
});

test("pagination reveals the next page only when other filters remain equal", () => {
  const a = { pathname: "/questoes", search: "?busca=ondas" };
  const b = { ...a, search: "?pagina=2&busca=ondas" };

  expect(movement(a, b, [])).toEqual({ surface: "route", direction: 1 });
  expect(movement(b, { ...a, search: "?busca=forças" }, [])).toBeUndefined();
});

test("opening strategies, reading a strategy and returning follow their link hierarchy", () => {
  const training = { pathname: "/treinos", search: "" };
  const catalog = { pathname: "/treinos/estrategias", search: "" };
  const reading = { pathname: "/treinos/estrategias/ler-o-comando", search: "" };
  const search = { pathname: "/busca", search: "?busca=ler" };

  for (const [from, to] of [
    [training, catalog],
    [catalog, reading],
    [search, reading],
  ] as const) {
    expect(movement(from, to, [])).toEqual({ surface: "route", direction: 1 });
    expect(movement(to, from, [])).toEqual({ surface: "route", direction: -1 });
  }

  expect(movement(catalog, { ...catalog, search: "?busca=uma" }, [])).toBeUndefined();
});

test("unrelated internal pages retain their traversal direction across history", () => {
  const first = { pathname: "/aulas/matematica/fracoes", search: "" };
  const distant = { pathname: "/aulas/matematica/juros", search: "" };

  expect(movement(first, distant, [], historyDirection(7, 8, false))?.direction).toBe(
    1,
  );
  expect(movement(distant, first, [], historyDirection(8, 7, true))?.direction).toBe(
    -1,
  );
  expect(movement(first, distant, [], historyDirection(7, 8, true))?.direction).toBe(1);
  expect(movement(first, { ...first, search: "?busca=termo" }, [])).toBeUndefined();
  expect(movement(first, { ...first }, [])).toBeUndefined();
});

test("selecting an editorial record is a page change while changing its search is local", () => {
  const list = { pathname: "/admin/questoes", search: "" };
  const detail = { ...list, search: "?id=a" };

  expect(movement(list, detail, [])?.direction).toBe(1);
  expect(movement(detail, list, [])?.direction).toBe(-1);
  expect(movement(list, { ...list, search: "?busca=x" }, [])).toBeUndefined();
});
