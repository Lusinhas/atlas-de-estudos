import { fonts } from "./fonts";
import { icons } from "./icons";

export interface Asset {
  path: string;
  url: string;
  hash: string;
}

export function catalog(): Asset[] {
  return [...fonts, ...icons];
}
