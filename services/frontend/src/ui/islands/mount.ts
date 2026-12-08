import { type ComponentType, createElement } from "react";
import { hydrateRoot } from "react-dom/client";

export type Islands = Record<string, () => Promise<ComponentType<never>>>;

export async function mountIslands(scope: ParentNode, islands: Islands) {
  const roots = scope.querySelectorAll<HTMLElement>(
    "[data-island]:not([data-mounted])",
  );

  await Promise.all(Array.from(roots, (root) => mount(root, islands)));
}

async function mount(root: HTMLElement, islands: Islands) {
  const load = islands[root.dataset.island ?? ""];

  if (!load) {
    return;
  }

  root.dataset.mounted = "";
  const component = (await load()) as ComponentType<object>;
  hydrateRoot(root, createElement(component, props(root)));
}

function props(root: HTMLElement): object {
  try {
    const value: unknown = JSON.parse(root.dataset.islandProps ?? "{}");

    return value && typeof value === "object" ? value : {};
  } catch {
    return {};
  }
}
