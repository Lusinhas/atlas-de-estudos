import { strategyPath } from "../../../application/data/navigation/reading";

interface Place {
  pathname: string;
  search: string;
}

type Surface = "route" | "reader";

export interface Group {
  surface: Surface;
  paths: string[];
  location(place: Place): string;
}

export function movement(from: Place, to: Place, groups: Group[], direction = 1) {
  for (const group of groups) {
    const left = group.paths.indexOf(group.location(from));
    const right = group.paths.indexOf(group.location(to));

    if (left >= 0 && right >= 0 && left !== right) {
      return { surface: group.surface, direction: right > left ? 1 : -1 };
    }
  }

  if (from.pathname !== to.pathname) {
    const left = from.pathname.replace(/\/$/u, "");
    const right = to.pathname.replace(/\/$/u, "");

    if (left === right) {
      return;
    }

    return hierarchy(left, right) ?? { surface: "route" as const, direction };
  }

  const before = new URLSearchParams(from.search);
  const after = new URLSearchParams(to.search);
  const key = /^\/admin(?:\/[^/]+)?\/?$/u.test(from.pathname)
    ? "id"
    : /^\/provas\/[^/]+\/[^/]+\/?$/u.test(from.pathname)
      ? "caderno"
      : null;

  if (key && before.get(key) !== after.get(key)) {
    const advance = !before.has(key) ? 1 : !after.has(key) ? -1 : direction;

    return { surface: "route" as const, direction: advance };
  }

  const first = Number(before.get("pagina") ?? 1);
  const next = Number(after.get("pagina") ?? 1);

  before.delete("pagina");
  after.delete("pagina");
  before.sort();
  after.sort();

  if (
    before.toString() === after.toString() &&
    first !== next &&
    Number.isInteger(next) &&
    Number.isInteger(first)
  ) {
    return { surface: "route" as const, direction: next > first ? 1 : -1 };
  }
}

function hierarchy(parent: string, child: string) {
  if (child.startsWith(`${parent}/`)) {
    return { surface: "route" as const, direction: 1 };
  }

  if (parent.startsWith(`${child}/`)) {
    return { surface: "route" as const, direction: -1 };
  }

  const strategies = (path: string) =>
    path === strategyPath || path.startsWith(`${strategyPath}/`);

  if (strategies(parent) !== strategies(child)) {
    return { surface: "route" as const, direction: strategies(child) ? 1 : -1 };
  }
}

export function historyDirection(
  previous: number | undefined,
  current: number | undefined,
  pop: boolean,
) {
  if (!pop) {
    return 1;
  }

  return previous !== undefined && current !== undefined && current > previous ? 1 : -1;
}
