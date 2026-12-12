import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

const backend = "services/backend";
const workspace = join(backend, "crates");

export function crates() {
  return readdirSync(workspace, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => join(workspace, entry.name));
}

export function present(path: string) {
  return existsSync(path);
}

export function backendRoots() {
  return ["src", "tests"]
    .map((folder) => join(backend, folder))
    .filter((path) => existsSync(path))
    .map((path) => `Mova ${path}/ para a crate responsável em ${workspace}/.`);
}
