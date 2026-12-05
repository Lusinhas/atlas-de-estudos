import { readdirSync } from "node:fs";
import { join } from "node:path";

const layers = {
  "services/backend/src": ["features", "platform"],
  "services/frontend/src": ["application", "features", "ui"],
};

export function layersOf(root: string) {
  return Object.entries(layers).flatMap(([path, allowed]) => {
    const entries = readdirSync(join(root, path), { withFileTypes: true });
    return entries
      .filter((entry) => entry.isDirectory() && !allowed.includes(entry.name))
      .map((entry) => `${path}/${entry.name} — escolha a camada da responsabilidade`);
  });
}
