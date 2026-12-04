import type { Page as PdfPage } from "mupdf";
import type { Box, Page } from "../../model";
import { raster } from "../images";
import { png } from "../images/encode";
import { tableLines } from "../tables";
import { executable, read } from "./engine";

export async function recognize(
  page: Page,
  source: PdfPage,
  languages: string,
  key = false,
) {
  const binary = executable();
  const rgb = raster(source, source.getBounds(), 3100, key ? 3.6 : 3);
  const { data, width, height } = rgb;
  const options = key ? ["--psm", "11", "--dpi", "300", "tsv"] : ["tsv"];
  const tsv = await read(binary, await png(data, width, height), languages, options);

  const lines = new Map<string, { text: string; box: Box; block: number }>();

  for (const row of tsv.split("\n").slice(1)) {
    const [level, , block, paragraph, line, , left, top, w, h, , ...words] =
      row.split("\t");
    const value = words.join(" ").trim();

    if (level !== "5" || !value) {
      continue;
    }

    const key = [block, paragraph, line].join("/");
    const box: Box = [
      (Number(left) / width) * page.width,
      (Number(top) / height) * page.height,
      ((Number(left) + Number(w)) / width) * page.width,
      ((Number(top) + Number(h)) / height) * page.height,
    ];
    const prior = lines.get(key);

    if (prior) {
      prior.text += ` ${value}`;
      prior.box = [
        Math.min(prior.box[0], box[0]),
        Math.min(prior.box[1], box[1]),
        Math.max(prior.box[2], box[2]),
        Math.max(prior.box[3], box[3]),
      ];
    } else {
      lines.set(key, { text: value, box, block: Number(block) });
    }
  }

  page.ocr = true;
  page.lines = [...lines.values()].map((line) => ({
    ...line,
    page: page.number,
    column: 0,
    rich: line.text,
  }));

  if (key) {
    page.lines = await tableLines(page, rgb, languages, binary);
  }
}
