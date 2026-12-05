import { join } from "node:path";
import type { Book, Graphic } from "../archive";
import { href } from "../output/html";
import type { Geometry } from "./cache";
import { edges } from "./edges";

export function sheet(
  book: Book,
  number: number,
  graphics: Graphic[],
  geometry: Geometry,
  picture: string,
  pdf: string,
  directory: string,
) {
  const [x, y, r, b] = geometry.bounds;
  const size = `${x} ${y} ${r - x} ${b - y}`;
  const pin = `<image href="${href(directory, picture)}" x="${x}" y="${y}" width="${r - x}" height="${b - y}"/>`;
  const rectangles: string[] = [];
  const crops: string[] = [];
  const warnings = [];

  for (const [i, graphic] of graphics.entries()) {
    const [l, t, right, bottom] = graphic.box;
    const label = graphic.owners.join(", ") || "sem questão atribuída";
    const warning = edges(graphic, geometry);
    const risky = warning.cut.length || warning.nearby.length || !graphic.owners.length;
    const color = risky ? "#aa421e" : "#155a85";

    rectangles.push(
      `<rect x="${l}" y="${t}" width="${right - l}" height="${bottom - t}" fill="none" stroke="${color}" stroke-width="1.8"><title>${Bun.escapeHTML(label)}</title></rect><text x="${l + 1}" y="${t + 8}" font-size="8" fill="${color}">${i + 1}</text>`,
    );

    if (risky) {
      warnings.push({
        page: number,
        box: graphic.box,
        owners: graphic.owners,
        ...warning,
      });
    }

    const path = graphic.image && join(book.directory, "media", graphic.image.filename);
    const image = path
      ? `<a href="${href(directory, path)}"><img loading="lazy" alt="Recorte ${i + 1}" src="${href(directory, path)}"></a>`
      : "";
    crops.push(
      `<figure>${image}<figcaption>${i + 1}. ${Bun.escapeHTML(label)}</figcaption></figure>`,
    );
  }

  const link = `<a href="${href(directory, pdf)}#page=${number}">Abrir página ${number} do original</a>`;
  const svg = `<svg role="img" aria-label="Página ${number} com os limites dos recortes" viewBox="${size}">${pin}${rectangles.join("")}</svg>`;
  const notes = warnings.flatMap((w) => [...w.cut, ...w.nearby]);
  const extra = notes.length
    ? `<p>Texto sobre a borda ou próximo dela: ${[...new Set(notes)].map((note) => Bun.escapeHTML(note)).join(" · ")}</p>`
    : "";

  return {
    html: `<section id="p${number}"><h2>Página ${number}</h2>${link}<div class="sheet">${svg}</div><div class="crops">${crops.join("")}</div>${extra}</section>`,
    warnings,
  };
}
