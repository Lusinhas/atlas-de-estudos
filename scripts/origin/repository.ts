import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

export type Document = { path: string; body: string };

function git(args: string[], input?: Buffer) {
  return execFileSync("git", args, { input, maxBuffer: 128 * 1024 * 1024 });
}

function authored(path: string) {
  return /\.(?:[cm]?[jt]sx?|rs|css|sql|html)$/.test(path);
}

export function projectFiles(...roots: string[]) {
  return git([
    "ls-files",
    "--cached",
    "--others",
    "--exclude-standard",
    "-z",
    "--",
    ...roots,
  ])
    .toString()
    .split("\0")
    .filter((path) => path && existsSync(path));
}

export function currentSources(files = projectFiles()): Document[] {
  return files.filter(authored).flatMap((path) => {
    try {
      return [{ path, body: readFileSync(path, "utf8") }];
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") {
        return [];
      }

      throw error;
    }
  });
}

export function priorSources(reference: string): Document[] {
  const tree = git(["ls-tree", "-r", "-z", reference]).toString().split("\0");
  const files = tree.flatMap((line) => {
    const [entry, path] = line.split("\t");
    return path && authored(path) ? [{ path, oid: entry.split(" ")[2] }] : [];
  });

  if (!files.length) {
    throw new Error(`Sem fontes de referência em ${reference}.`);
  }

  const input = Buffer.from(`${files.map(({ oid }) => oid).join("\n")}\n`);
  const output = git(["cat-file", "--batch"], input);
  let offset = 0;

  return files.map(({ path }) => {
    const end = output.indexOf(10, offset);
    const size = Number(output.toString("ascii", offset, end).split(" ")[2]);
    const body = output.toString("utf8", end + 1, end + 1 + size);
    offset = end + size + 2;

    return { path, body };
  });
}
