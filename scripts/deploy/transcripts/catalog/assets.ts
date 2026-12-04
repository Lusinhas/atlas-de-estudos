import type { Reading } from "./types";

interface Links {
  keys: Set<string>;
  ids: Set<string>;
}

export function mediaLinks(review: Reading): Links {
  const target = review.original ?? review.before;
  const links = blockMedia(target, review.solution?.original);

  for (const choice of target.choices ?? []) {
    if (choice.asset) {
      links.ids.add(choice.asset);
    }
  }

  return links;
}

export function blockMedia(...values: unknown[]): Links {
  const links: Links = { keys: new Set<string>(), ids: new Set<string>() };

  for (const value of values) {
    inspect(value, links);
  }

  return links;
}

function inspect(value: unknown, links: Links) {
  if (!value || typeof value !== "object") {
    return;
  }

  const entry = value as Record<string, unknown>;

  if (entry.type === "figure") {
    const reference = entry.asset as { key?: string; assetId?: string };

    if (!reference.key && !reference.assetId) {
      throw new Error("Figura conferida sem chave nem identificador.");
    }

    if (reference.key) {
      links.keys.add(reference.key);
    }

    if (reference.assetId) {
      links.ids.add(reference.assetId);
    }

    return;
  }

  for (const part of Object.values(entry)) {
    inspect(part, links);
  }
}
