import type { Row } from "~/features/editor/session/state";
import { isModel, labels, type Model } from "~/ui/scene";

export type Selection = Model | "image" | "none";

export interface Preview {
  id: string;
  url: string;
  alt: string;
}

export const missingImage = "Envie a imagem do ícone ou escolha outra opção.";

export function initialSelection(record?: Row): Selection {
  if (isModel(record?.iconPreset)) {
    return record.iconPreset;
  }

  return record?.iconAssetId ? "image" : "none";
}

export function initialPreview(record?: Row): Preview | undefined {
  const asset = record?.iconAsset as Row | null | undefined;

  if (!asset?.id || asset.id !== record?.iconAssetId) {
    return undefined;
  }

  return {
    id: String(asset.id),
    url: String(asset.url ?? ""),
    alt: String(asset.alt ?? ""),
  };
}

export function readSelection(form: FormData): Selection {
  const value = form.get("icon");

  return isModel(value) || value === "image" ? value : "none";
}

export function iconValues(form: FormData, original?: Row): Row {
  const next = target(readSelection(form), String(form.get("iconAssetId") ?? ""));
  const preset = original?.iconPreset ?? null;
  const image = original?.iconAssetId ?? null;

  if (next.iconPreset === preset && next.iconAssetId === image) {
    return {};
  }

  return next;
}

export function keptPreview(form: FormData, changes: Row): Row {
  const id = changes.iconAssetId;

  if (typeof id !== "string" || !id) {
    return {};
  }

  const url = String(form.get("iconAssetUrl") ?? "");
  const alt = String(form.get("iconAssetAlt") ?? "");

  return { iconAsset: { id, url, alt } };
}

export function iconSummary(record?: Row) {
  const selection = initialSelection(record);

  if (selection === "image") {
    return "Imagem própria";
  }

  return selection === "none" ? "Sem ícone" : labels[selection];
}

function target(selection: Selection, asset: string) {
  if (selection !== "image") {
    const preset = selection === "none" ? null : selection;

    return { iconPreset: preset, iconAssetId: null };
  }

  if (!asset) {
    throw new Error(missingImage);
  }

  return { iconPreset: null, iconAssetId: asset };
}
