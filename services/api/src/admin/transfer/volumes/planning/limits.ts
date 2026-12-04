import { budget, utf8 } from "../../archive";
import type { CollectionName } from "../catalog";

export const maximum = budget - 64 * 1024;
export const target = 2 * 1024 * 1024;

export function capacity(name: CollectionName) {
  return name === "assets" ? 20 : 250;
}

export function padded(size: number) {
  return 512 + Math.ceil(size / 512) * 512;
}

export function manifest(section: CollectionName, number: number, revision: string) {
  return JSON.stringify({
    format: "atlas-package",
    version: 1,
    source: "atlas",
    volume: { section, number, revision },
    files: { [section]: `content/${section}.json` },
  });
}

export function tarBytes(text: string, json: number, blobs: number) {
  return 1024 + padded(utf8.encode(text).length) + padded(json) + blobs;
}
