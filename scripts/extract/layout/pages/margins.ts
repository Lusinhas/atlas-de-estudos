import { type Line, ordinalHeading, type Page } from "../../model";

const draft =
  /^(?:(?:[áa]rea|espaço|p[áa]gina) (?:de |para )?)?(?:rascunho|em branco)[.!]?$/iu;
const number = /^[-–—]?\s*(\d{1,4})\s*[-–—]?$/u;
const protectedText =
  /^(?:quest[ãa]o|texto|instruç|leia|observe|analise|\(?[a-e][).])/iu;

export class PageMargins {
  private readonly counts = new Map<string, number>();

  constructor(pages: Page[]) {
    for (const page of pages) {
      const keys = new Set(page.lines.map((line) => signature(line, page)));

      for (const key of keys) {
        if (key) {
          this.counts.set(key, (this.counts.get(key) ?? 0) + 1);
        }
      }
    }
  }

  content(page: Page) {
    const lines = page.lines.filter((line) => {
      const key = signature(line, page);

      return line.text.trim() && (!key || (this.counts.get(key) ?? 0) < 2);
    });

    if (lines.some((line) => draft.test(line.text.trim()))) {
      const substantive = lines.some(
        (line) => !draft.test(line.text.trim()) && /\p{L}{2,}/u.test(line.text),
      );

      if (!substantive) {
        return [];
      }
    }

    return lines;
  }
}

function signature(line: Line, page: Page) {
  const [x, y, right, bottom] = line.box;
  const lower = y > page.height * 0.94;
  const upper = bottom < page.height * 0.055;
  const text = line.text.trim();

  if ((!lower && !upper) || protectedText.test(text) || ordinalHeading.test(text)) {
    return null;
  }

  const column = Math.round(((x + right) / (2 * page.width)) * 12);
  const band = Math.round(((y + bottom) / (2 * page.height)) * 100);
  const match = number.exec(text);

  if (match) {
    return lower || bottom < page.height * 0.03
      ? `folio/${column}/${band}/${Number(match[1]) - page.number}`
      : null;
  }

  return `${column}/${band}/${text.replace(/\s+/gu, " ").toLocaleLowerCase("pt-BR")}`;
}
