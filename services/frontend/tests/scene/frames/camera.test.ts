import { expect, test } from "bun:test";
import { camera } from "~/ui/scene/camera";
import { contact } from "~/ui/scene/floor";
import { stride } from "~/ui/scene/geometry";
import { build } from "~/ui/scene/models";
import { type Framing, Orbit, rig } from "~/ui/scene/motion";
import { models } from "~/ui/scene/presets";
import { framed, screen } from "./screen";

const band: Framing = { preset: "band", still: false, orbit: true, floor: false };
const hero: Framing = { preset: "hero", still: false, orbit: false, floor: true };
const icon: Framing = { preset: "band", still: true, orbit: false, floor: true };
const glyph: Framing = { ...icon, floor: false, variant: "glyph" };

test("os ícones e os traços parados ocupam a caixa com a mesma margem", async () => {
  for (const [framing, reach] of [
    [icon, 0.79],
    [glyph, 0.83],
  ] as const) {
    for (const model of models) {
      const fitted = await framed(model, framing, reach);

      expect(fitted).toEqual({ model, inside: true, filled: true, centered: true });
    }
  }
});

test("a abertura não corta a pilha em nenhum ponto da volta", async () => {
  const shape = await build("stack");
  const setup = rig(hero);
  const view = camera(setup, 560 / 440, shape, contact(shape.surface, true)).view;
  const orbit = new Orbit(setup);

  for (let time = 0; time < 36; time += 0.75) {
    orbit.update(time);
    expect(screen(view, orbit.matrices[0], shape.surface).outer).toBeLessThan(0.9);
  }
});

test("a faixa mantém o objeto e as órbitas no quadro", () => {
  const setup = rig(band);
  const { view } = camera(setup, 1);
  const orbit = new Orbit(setup);
  const unit = Float32Array.from({ length: stride * 6 }, (_, index) => {
    const axis = Math.floor(index / stride);

    return index % stride === axis % 3 ? (axis < 3 ? 1 : -1) : 0;
  });

  for (let time = 0; time < 60; time += 0.5) {
    orbit.update(time);

    for (let index = 0; index < orbit.count; index++) {
      expect(screen(view, orbit.matrices[index], unit).outer).toBeLessThan(0.98);
    }
  }
});
