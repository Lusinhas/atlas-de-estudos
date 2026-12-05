import { createRequire } from "node:module";
import { dirname, join } from "node:path";

import type { Component } from "./text";

interface Manifest {
  name: string;
  version: string;
  license?: string;
  dependencies?: Record<string, string>;
}

interface Lock {
  packages: Record<string, [string, ...unknown[]]>;
}

export async function npm(root: string): Promise<Component[]> {
  const lock = Bun.JSONC.parse(await Bun.file(join(root, "bun.lock")).text()) as Lock;
  const versions = new Set(Object.values(lock.packages).map(([identity]) => identity));
  const initial = join(root, "package.json");
  const queue = new Set([initial]);
  const installed = new Map<string, Component>();

  for (const path of queue) {
    const manifest = (await Bun.file(path).json()) as Manifest;

    for (const name of Object.keys(manifest.dependencies ?? {})) {
      queue.add(await lookup(path, name));
    }

    if (path !== initial) {
      const identity = `${manifest.name}@${manifest.version}`;

      if (!versions.has(identity)) {
        throw new Error(
          `${identity} não consta em bun.lock. Execute make install-bun.`,
        );
      }

      installed.set(identity, {
        name: manifest.name,
        version: manifest.version,
        license: manifest.license ?? null,
        directory: dirname(path),
      });
    }
  }

  return [...installed.values()];
}

async function lookup(parent: string, name: string) {
  const require = createRequire(parent);
  let directory = dirname(require.resolve(name));

  while (directory !== dirname(directory)) {
    const path = join(directory, "package.json");
    const file = Bun.file(path);

    if ((await file.exists()) && ((await file.json()) as Manifest).name === name) {
      return path;
    }

    directory = dirname(directory);
  }

  throw new Error(`Pacote ${name} não encontrado. Execute make install-bun.`);
}
