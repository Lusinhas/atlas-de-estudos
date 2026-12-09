import { dirname } from "node:path";

import type { Component } from "./text";

interface CargoPackage {
  id: string;
  name: string;
  version: string;
  license: string | null;
  license_file: string | null;
  manifest_path: string;
}

interface CargoNode {
  id: string;
  deps: { pkg: string; dep_kinds: { kind: string | null }[] }[];
}

interface CargoMetadata {
  packages: CargoPackage[];
  workspace_members: string[];
  resolve: { nodes: CargoNode[] };
}

export async function run(cwd: string, args: string[]) {
  const result = Bun.spawn(args, { cwd, stdout: "pipe", stderr: "inherit" });
  const output = await new Response(result.stdout).text();

  if (await result.exited) {
    throw new Error(`Falha ao executar ${args.join(" ")}.`);
  }

  return output.trim();
}

export async function cargo(cwd: string): Promise<Component[]> {
  const raw = await run(cwd, [
    "cargo",
    "metadata",
    "--locked",
    "--filter-platform",
    "wasm32-unknown-unknown",
    "--format-version",
    "1",
  ]);
  const metadata = JSON.parse(raw) as CargoMetadata;
  const { packages, resolve } = metadata;
  const selected = normalDependencies(metadata.workspace_members, resolve.nodes);

  return packages
    .filter((item) => selected.has(item.id))
    .map((item) => ({
      name: item.name,
      version: item.version,
      license: item.license,
      directory: dirname(item.manifest_path),
      declared: item.license_file,
    }));
}

function normalDependencies(members: string[], nodes: CargoNode[]) {
  const graph = new Map(nodes.map((node) => [node.id, node.deps]));
  const selected = new Set<string>(members);

  for (const current of selected) {
    for (const dependency of graph.get(current) ?? []) {
      if (dependency.dep_kinds.some(({ kind }) => kind === null)) {
        selected.add(dependency.pkg);
      }
    }
  }

  for (const member of members) {
    selected.delete(member);
  }

  return selected;
}
