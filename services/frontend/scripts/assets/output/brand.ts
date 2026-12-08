import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
import { Mark } from "~/ui/common/mark";

const sizes = [180, 192, 512];

export function favicon() {
  return renderToStaticMarkup(createElement(Mark));
}

export async function brandIcons() {
  const source = Buffer.from(favicon());

  await Promise.all(
    sizes.map(async (size) => {
      const image = await sharp(source, { density: (72 * size) / 32 })
        .resize(size, size)
        .png({ compressionLevel: 9 })
        .toBuffer();

      await Bun.write(`dist/brand/${size}.png`, image);
    }),
  );
}
