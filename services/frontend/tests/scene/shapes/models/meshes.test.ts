import { expect, test } from "bun:test";
import { span, stride } from "~/ui/scene/geometry";
import { finish, tone } from "~/ui/scene/palette";
import { shapes, vertices } from "./fixture";

test("as normais e os contornos são unitários e seguem a face", () => {
  for (const { surface } of shapes) {
    const points = vertices(surface);

    for (let index = 0; index < points.length; index += 3) {
      const [a, b, c] = points.slice(index, index + 3);
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const cross = [
        u[1] * v[2] - u[2] * v[1],
        u[2] * v[0] - u[0] * v[2],
        u[0] * v[1] - u[1] * v[0],
      ];

      expect(Math.abs(Math.hypot(a[3], a[4], a[5]) - 1)).toBeLessThan(1e-4);
      expect(Math.abs(Math.hypot(a[7], a[8], a[9]) - 1)).toBeLessThan(1e-4);
      expect(cross[0] * a[3] + cross[1] * a[4] + cross[2] * a[5]).toBeGreaterThan(0);
    }
  }
});

test("cada objeto cabe no orçamento de triângulos e tem traços de tinta", () => {
  for (const { model, surface, lines } of shapes) {
    const triangles = surface.length / stride / 3;
    const strokes = lines.length / span;

    expect({
      model,
      fits: triangles >= 60 && triangles <= 4000,
      inked: strokes >= 12,
    }).toEqual({
      model,
      fits: true,
      inked: true,
    });
  }
});

test("os materiais usam papel, aguada, tinta e no máximo um destaque", () => {
  const slots = new Set<number>(Object.values(tone));

  for (const { surface } of shapes) {
    const used = new Set(vertices(surface).map((vertex) => vertex[6]));

    for (const material of used) {
      const flags = material - (material % 16);

      expect(slots.has(material % 16)).toBe(true);
      expect(flags & ~(finish.flat | finish.minor)).toBe(0);
    }
  }
});
