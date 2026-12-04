import type { Row } from "../../content/schema";
import { blockMedia } from "../../transcripts/catalog/assets";
import type { Division } from "../catalog";

export function requireMedia(assets: Row[], catalog: Division[]) {
  if (!catalog.length) {
    return;
  }

  const keys = new Set(assets.map((a) => a.key));
  const ids = new Set(assets.map((a) => a.id));

  for (const entry of catalog) {
    const links = blockMedia(...entry.parts.map((part) => part.content));
    const missing = [
      ...[...links.keys].filter((key) => !keys.has(key)),
      ...[...links.ids].filter((id) => !ids.has(id)),
    ];

    if (missing.length) {
      throw new Error("Ativo ausente na divisão de aula: " + missing.join(", "));
    }
  }
}
