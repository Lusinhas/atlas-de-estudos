import type { Box } from "../../model";
import { read } from "../reading/engine";
import type { Bitmap } from "./bitmap";
import { characters, sheet } from "./sheet";

export async function recognizeCells(
  binary: string,
  lang: string,
  image: Bitmap,
  boxes: Box[],
  numeric: boolean,
) {
  const mask = numeric ? "0123456789" : "ABCDEFGHIJKLMNOPQRSTUVWXYZ*";
  const first = await recognize(10, mask);
  const second = await recognize(7);
  const third = first.some((a, i) => a !== second[i]) ? await recognize(8, mask) : [];
  const pattern = numeric ? /^\d{1,3}$/u : /^(?:[A-H]|\*)$/u;

  return first.map((one, i) => {
    const two = second[i];
    const three = third[i];
    const value = one === two || one === three ? one : two === three ? two : "";

    return value && pattern.test(value) ? value : "";
  });

  async function recognize(columns: number, whitelist?: string) {
    const layout = sheet(image, boxes, columns);

    if (!layout) {
      return boxes.map(() => "");
    }

    const { bytes, positions, height } = layout;
    const settings = ["--psm", "6", "--dpi", "300", "-c", "load_system_dawg=0"];

    if (whitelist) {
      settings.push("-c", `tessedit_char_whitelist=${whitelist}`);
    }

    const output = await read(binary, bytes, lang, [...settings, "makebox"]);

    return characters(output, positions, height);
  }
}
