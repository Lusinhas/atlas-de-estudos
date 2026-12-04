import type { ContentBlock } from "@atlas/core";
import type { Illustration } from "../graphics";
import type { Line } from "../model";
import type { Picture } from "../pdf";
import { ordered, precedes } from "../regions/order";
import { breaks, heading, joinLine, sameParagraph } from "./prose";

export interface Art extends Illustration {
  image?: Picture;
}

export function blocks(lines: Line[], art: Art[]): ContentBlock[] {
  const output: ContentBlock[] = [];
  const newlines = breaks(lines);
  const visible = art.filter((entry) => entry.image);
  const pending = ordered(visible, lines);
  let index = 0;
  let previous: Line | undefined;

  for (const line of lines) {
    if (visible.some((entry) => contains(entry, line))) {
      continue;
    }

    let next = pending[index];

    while (next && precedes(next, line)) {
      output.push(figure(next.entry));
      next = pending[++index];
    }

    const last = output.at(-1);
    const text = line.rich.trim();

    if (text && heading(line)) {
      output.push({ type: "heading", level: 3, text });
    } else if (text && last?.type === "paragraph" && sameParagraph(previous, line)) {
      last.text = newlines.has(line)
        ? `${last.text}\n${text}`
        : joinLine(last.text, text);
    } else if (text) {
      output.push({ type: "paragraph", role: "body", text });
    }

    previous = line;
  }

  return [...output, ...pending.slice(index).map(({ entry }) => figure(entry))];
}

function contains(art: Art, line: Line) {
  const [x, y, r, b] = art.box;
  const [left, top, right, bottom] = line.box;

  return art.page === line.page && left >= x && top >= y && right <= r && bottom <= b;
}

function figure(art: Art): ContentBlock {
  if (!art.image) {
    throw new Error("Figura sem arquivo.");
  }

  return {
    type: "figure",
    layout: "wide",
    asset: {
      key: `media/${art.image.filename}`,
      alt: `Figura da prova, página ${art.page}`,
    },
  };
}
