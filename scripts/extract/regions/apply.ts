import type { Illustration } from "../graphics";
import { sections } from "../graphics/slots";
import type { Box, Extracted, Page } from "../model";
import type { ReviewedRegions } from "./schema";

export function applyRegions(
  images: Illustration[],
  review: ReviewedRegions | undefined,
  hash: string,
  pages: Page[],
  items: Extracted[],
): Illustration[] {
  if (!review) {
    return images;
  }

  if (review.sha256 !== hash) {
    throw new Error("Os recortes conferidos pertencem a outro PDF.");
  }

  const known = new Set(
    items.flatMap((q) => sections(q).map((s) => `${q.label}/${s.name}`)),
  );
  const pageMap = new Map(pages.map((p) => [p.number, p]));
  const unique = new Map<string, Illustration>();

  for (const { page, box, owners } of review.regions) {
    const sheet = pageMap.get(page);

    if (!sheet || box[2] > sheet.width || box[3] > sheet.height) {
      throw new Error(`Recorte fora da página selecionada: ${page}.`);
    }

    for (const owner of owners) {
      if (!known.has(owner)) {
        throw new Error(
          `A seção indicada para o recorte não foi encontrada: ${owner}.`,
        );
      }
    }

    const key = [page, ...box].join("/");
    const previous = unique.get(key);
    unique.set(key, {
      page,
      box,
      owners: [...new Set([...(previous?.owners ?? []), ...owners])],
    });
  }

  const regions = [...unique.values()];

  return [...images.flatMap((image) => remaining(image, regions)), ...regions];
}

function remaining(image: Illustration, regions: Illustration[]) {
  const covering = regions.filter(
    (region) => region.page === image.page && contains(region.box, image.box),
  );

  if (!covering.length) {
    return [image];
  }

  const replaced = new Set(covering.flatMap((region) => region.owners));
  const owners = image.owners.filter((owner) => !replaced.has(owner));

  return owners.length ? [{ ...image, owners }] : [];
}

function contains([x, y, right, bottom]: Box, other: Box) {
  return x <= other[0] && y <= other[1] && right >= other[2] && bottom >= other[3];
}
