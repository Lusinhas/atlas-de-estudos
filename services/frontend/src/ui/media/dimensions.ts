import { createContext } from "react";

export interface ImageMetadata {
  key: string;
  width?: number | null;
  height?: number | null;
}

type Size = { width: number; height: number };

export const ImageDimensions = createContext<ReadonlyMap<string, Size>>(new Map());

export function imageDimensions(assets: readonly ImageMetadata[] = []) {
  const sizes = new Map<string, Size>();

  for (const { key, width, height } of assets) {
    if (validDimension(width) && validDimension(height)) {
      sizes.set(key, { width, height });
    }
  }

  return sizes;
}

function validDimension(size: number | null | undefined): size is number {
  return typeof size === "number" && Number.isSafeInteger(size) && size > 0;
}
