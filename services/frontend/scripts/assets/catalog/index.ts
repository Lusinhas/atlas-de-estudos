import { fonts } from "./fonts";
import { icons } from "./icons";

export interface Asset {
  path: string;
  url: string;
  hash: string;
  variant?: string;
  work?: string;
  description?: string;
}

export async function catalog(): Promise<Asset[]> {
  const file = Bun.file(new URL("./stickers.tsv", import.meta.url));
  const rows = (await file.text()).trimEnd().split("\n");

  return [...rows.map(sticker), ...fonts, ...icons];
}

function sticker(row: string): Asset {
  const [path, work, description, hash, variant] = row.split("\t");
  if (path.endsWith(".webp") && !/^[a-f0-9]{64}$/.test(variant ?? "")) {
    throw new Error(`Falta o SHA-256 da variante WebP no catálogo de ${path}.`);
  }

  const id = work.split("_").at(-1);
  const folder = Math.floor(Number(id) / 1000);
  const url = `https://cdn-icons-png.flaticon.com/512/${folder}/${id}.png`;

  return { path: `art/${path}`, url, hash, variant, work, description };
}
