import mupdf, { type Page } from "mupdf";
import type { Box } from "../../model";

export function raster(page: Page, region: Box, max = 1800, zoom = 2.5) {
  const bounds = page.getBounds();
  const box: Box = [
    Math.max(bounds[0], region[0]),
    Math.max(bounds[1], region[1]),
    Math.min(bounds[2], region[2]),
    Math.min(bounds[3], region[3]),
  ];
  const scale = Math.min(zoom, max / Math.max(box[2] - box[0], box[3] - box[1]));
  const ctm = mupdf.Matrix.scale(scale, scale);
  const pixelBox: Box = [
    Math.floor(box[0] * scale),
    Math.floor(box[1] * scale),
    Math.ceil(box[2] * scale),
    Math.ceil(box[3] * scale),
  ];
  const pixmap = new mupdf.Pixmap(mupdf.ColorSpace.DeviceRGB, pixelBox, false);

  try {
    pixmap.clear(255);
    const device = new mupdf.DrawDevice(mupdf.Matrix.identity, pixmap);

    try {
      page.runPageContents(device, ctm);
      device.close();
    } finally {
      device.destroy();
    }

    return {
      data: new Uint8Array(pixmap.getPixels()),
      width: pixmap.getWidth(),
      height: pixmap.getHeight(),
    };
  } finally {
    pixmap.destroy();
  }
}
