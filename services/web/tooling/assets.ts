import { readFile } from "node:fs/promises";
import { extname, isAbsolute, join } from "node:path";

const shell = "caderno/sem-rede/leitor.html";
const worker = "estudo-offline.js";
const prefix = "caderno/sem-rede/assets/";
const types: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ttf": "font/ttf",
};

export function offlinePath(name: string) {
  return name === shell || name === worker || name.startsWith(prefix);
}

export function mediaType(name: string) {
  return types[extname(name)] ?? "application/octet-stream";
}

export async function readAssets(directory: string, stdout: string) {
  const { files, inputs } = JSON.parse(stdout);

  if (!Array.isArray(files) || !Array.isArray(inputs)) {
    throw new Error("Manifesto do leitor sem rede inválido.");
  }

  const paths = new Set<string>();
  for (const name of files) {
    if (
      typeof name !== "string" ||
      !offlinePath(name) ||
      paths.has(name) ||
      !name.split("/").every((part) => /^[\w-][\w.-]*$/.test(part))
    ) {
      throw new Error("Caminho inválido no manifesto do leitor sem rede.");
    }

    paths.add(name);
  }

  if (
    !paths.has(shell) ||
    !paths.has(worker) ||
    !inputs.every((input) => typeof input === "string" && isAbsolute(input))
  ) {
    throw new Error("Manifesto do leitor sem rede incompleto.");
  }

  const contents = new Map<string, Buffer>();
  for (const file of paths) {
    contents.set(file, await readFile(join(directory, file)));
  }

  return { files: contents, inputs: new Set<string>(inputs) };
}
