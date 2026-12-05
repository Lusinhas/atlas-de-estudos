type Outputs = Bun.BuildMetafile["outputs"];

const app = "./app.js";

export function browserModules(meta?: Bun.BuildMetafile) {
  if (!meta) {
    throw new Error("O build do navegador não retornou o grafo de módulos.");
  }

  const pages: Record<string, string[]> = { shell: dependencies(meta.outputs, [app]) };
  let reader: string[] = [];

  for (const { kind, path } of meta.outputs[app].imports) {
    if (kind !== "dynamic-import") {
      continue;
    }

    const domain = meta.outputs[path]?.entryPoint?.match(
      /^src\/features\/([^/]+)\//,
    )?.[1];

    if (domain) {
      pages[domain] = dependencies(meta.outputs, [app, path]);

      if (domain === "notebook") {
        reader = dependencies(meta.outputs, [app, path], true);
      }
    }
  }

  if (!reader.length) {
    throw new Error("O build não encontrou os módulos do leitor sem rede.");
  }

  return { pages, reader };
}

function dependencies(outputs: Outputs, roots: string[], optional = false) {
  const found = new Set<string>();

  function visit(file: string) {
    if (found.has(file)) {
      return;
    }

    found.add(file);

    for (const link of outputs[file].imports) {
      const included =
        link.kind === "import-statement" ||
        (optional && file !== app && link.kind === "dynamic-import");

      if (included && link.path.endsWith(".js") && Object.hasOwn(outputs, link.path)) {
        visit(link.path);
      }
    }
  }

  for (const file of roots) {
    visit(file);
  }

  return [...found].map((file) => file.slice(1));
}
