import mupdf, { type Font, type Rect, type Text } from "mupdf";

export function isBlank(font: Font, glyph: number) {
  const advance = font.advanceGlyph(glyph);

  if (!(advance >= 0.12 && advance <= 0.7)) {
    return false;
  }

  const text = new mupdf.Text();
  const stroke = new mupdf.StrokeState({
    lineCap: "Butt",
    lineJoin: "Miter",
    lineWidth: 0,
    miterLimit: 1,
  });

  try {
    text.showGlyph(font, [48, 0, 0, -48, 0, 0], glyph, 0xfffd);
    const bounds = text.getBounds(stroke, mupdf.Matrix.identity);

    return mupdf.Rect.isEmpty(bounds) || unpainted(text, bounds);
  } finally {
    stroke.destroy();
    text.destroy();
  }
}

function unpainted(text: Text, [x, y, right, bottom]: Rect) {
  const box: Rect = [Math.floor(x), Math.floor(y), Math.ceil(right), Math.ceil(bottom)];
  const width = box[2] - box[0];
  const height = box[3] - box[1];

  if (!(width > 0 && width <= 192 && height > 0 && height <= 192)) {
    return false;
  }

  const gray = mupdf.ColorSpace.DeviceGray;
  const pixmap = new mupdf.Pixmap(gray, box, false);
  const device = new mupdf.DrawDevice(mupdf.Matrix.identity, pixmap);

  try {
    pixmap.clear(255);
    device.fillText(text, mupdf.Matrix.identity, gray, [0], 1);
    device.close();

    return pixmap.getPixels().every((value) => value === 255);
  } finally {
    device.destroy();
    pixmap.destroy();
  }
}
