import { isModel, type Model } from "~/ui/scene";

export type EmblemIcon =
  | {
      kind: "preset";
      name: Model;
    }
  | {
      kind: "image";
      key: string;
      alt: string;
    };

export const neutralIcon: EmblemIcon = { kind: "preset", name: "book" };

export function emblemIcon(...sources: unknown[]): EmblemIcon {
  for (const source of sources) {
    const icon = readIcon(source);

    if (icon) {
      return icon;
    }
  }

  return neutralIcon;
}

export function readIcon(value: unknown): EmblemIcon | undefined {
  if (!value || typeof value !== "object") {
    return undefined;
  }

  const { kind, name, key, alt } = value as Record<string, unknown>;

  if (kind === "preset" && isModel(name)) {
    return { kind, name };
  }

  if (kind === "image" && typeof key === "string" && key.trim()) {
    return { kind, key, alt: typeof alt === "string" ? alt : "" };
  }

  return undefined;
}

export function assetSource(key: string) {
  return `/api/assets/${key.split("/").map(encodeURIComponent).join("/")}`;
}
