import type { Lens } from "~/ui/scene/camera";

export type Style = {
  pen: number;
  trace: number;
  density: number;
  crossing: number;
  least: number;
  glyph: number;
};

type Box = Pick<HTMLCanvasElement, "clientWidth" | "clientHeight" | "width" | "height">;

export function style(canvas: Box, lens: Lens, glyph = false): Style {
  const ratio = canvas.height / Math.max(1, canvas.clientHeight);
  const side = Math.min(canvas.clientWidth, canvas.clientHeight);
  const small = side <= 64;
  const unit = (lens.reach * canvas.height) / 2;
  const spacing = (small ? 3.4 : 4.6) * ratio;

  return {
    pen: nib(side, glyph) * ratio,
    trace: glyph ? 0.7 : 0.8,
    density: unit / spacing,
    crossing: small || glyph ? 0 : 1,
    least: gate(small, glyph),
    glyph: glyph ? 1 : 0,
  };
}

function nib(side: number, glyph: boolean) {
  if (glyph) {
    return Math.min(1.5, Math.max(1, side / 20));
  }

  return side <= 64 ? 1.5 : 1.35;
}

function gate(small: boolean, glyph: boolean) {
  if (glyph) {
    return 0.99;
  }

  return small ? 0.9 : 0;
}
