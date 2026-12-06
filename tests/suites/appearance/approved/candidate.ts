import type { Surface } from "~/appearance/raster/measure";
import { tileReader } from "~/appearance/raster/tile";

export function staticCandidate(): typeof tileReader {
  let dimensions: string | undefined;
  const tiles = new Map<string, Surface>();

  return (page, size, animations) => {
    const read = tileReader(page, size, animations);
    if (animations === "allow" || size.width * size.height * 4 > 64 * 1024 * 1024) {
      return read;
    }

    const identity = JSON.stringify([page.url(), size.width, size.height]);
    if (dimensions !== undefined && dimensions !== identity) {
      throw new Error("A candidata mudou de endereço ou dimensão entre as capturas.");
    }

    dimensions = identity;
    return async (x, y) => {
      const key = `${x}/${y}`;
      let value = tiles.get(key);
      if (!value) {
        value = await read(x, y);
        tiles.set(key, value);
      }

      return value;
    };
  };
}
