interface Package {
  version: string;
  dependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
  optionalDependencies?: Record<string, string>;
}

export interface Identity {
  name: string;
  version: string;
}

export function components(inventory: string, packages: Record<string, Package>) {
  const names = new Set(
    inventory
      .trim()
      .split(/\r?\n/)
      .map((line) => line.split(":", 1)[0]),
  );
  names.delete("<self>");

  const pending = new Set([""]);
  for (const polyfill of ["events", "process", "stream-browserify"]) {
    const path = resolveDependency(packages, "", polyfill);

    if (!path) {
      throw new Error(`Polyfill do Swagger ausente no lockfile: ${polyfill}.`);
    }

    pending.add(path);
  }

  const found = new Map<string, Identity>();
  for (const path of pending) {
    const item = packages[path];
    const name = path.split("node_modules/").at(-1) ?? "";

    if (names.has(name)) {
      found.set(`${name}@${item.version}`, { name, version: item.version });
    }

    const dependencies = {
      ...item.dependencies,
      ...item.optionalDependencies,
      ...item.peerDependencies,
    };
    for (const dependency of Object.keys(dependencies)) {
      const target = resolveDependency(packages, path, dependency);

      if (target) {
        pending.add(target);
      }
    }
  }

  const resolved = new Set([...found.values()].map(({ name }) => name));
  const missing = [...names].filter((name) => !resolved.has(name));
  if (!names.size || missing.length) {
    throw new Error(
      `Inventário do Swagger incompatível com o lockfile: ${missing.join(", ")}.`,
    );
  }

  return [...found.values()].sort(
    (left, right) =>
      compare(left.name, right.name) || compare(left.version, right.version),
  );
}

function resolveDependency(
  packages: Record<string, Package>,
  path: string,
  name: string,
) {
  let parent = path;
  for (;;) {
    const current = `${parent ? `${parent}/` : ""}node_modules/${name}`;

    if (Object.hasOwn(packages, current)) {
      return current;
    }

    if (!parent) {
      return;
    }

    parent = parent.slice(0, Math.max(0, parent.lastIndexOf("/node_modules/")));
  }
}

function compare(left: string, right: string) {
  return left < right ? -1 : Number(left > right);
}
