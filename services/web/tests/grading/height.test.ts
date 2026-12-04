import { expect, mock, test } from "bun:test";

import { PanelHeight } from "../../src/ui/motion/height";

function measuredPanel(height = 280) {
  const sizes = { natural: height, visible: height };
  const dataset: Record<string, string> = {};
  const player = { playState: "running", cancel: mock(), onfinish: () => undefined };
  const animate = mock((_frames: Keyframe[]) => player);
  const content = { getBoundingClientRect: () => ({ height: sizes.natural }) };
  const frame = {
    getBoundingClientRect: () => ({ height: sizes.visible }),
    offsetHeight: height,
    clientHeight: height,
    animate,
    dataset,
  };

  const panel = new PanelHeight(
    frame as unknown as HTMLElement,
    content as unknown as HTMLElement,
    320,
  );

  return { panel, sizes, player, dataset, animate };
}

test("answer feedback grows from the rendered size and can reverse in flight", () => {
  const { panel, sizes, player, dataset, animate } = measuredPanel();

  sizes.natural = 360;
  panel.resize(true);
  expect(animate.mock.calls[0]?.[0]).toEqual([
    { height: "280px" },
    { height: "360px" },
  ]);
  expect(dataset.resizing).toBe("");

  sizes.visible = 327;
  sizes.natural = 280;
  panel.resize(true);
  expect(animate.mock.calls[1]?.[0]).toEqual([
    { height: "327px" },
    { height: "280px" },
  ]);

  player.onfinish();
  expect(dataset.resizing).toBeUndefined();
});

test("restoration and reduced motion update the intrinsic size immediately", () => {
  const { panel, sizes, dataset, animate } = measuredPanel();

  sizes.natural = 415;
  panel.resize(false);
  expect(animate).not.toHaveBeenCalled();

  sizes.natural = 305;
  panel.resize(true);
  expect(animate.mock.calls[0]?.[0][0]).toEqual({ height: "415px" });

  panel.stop();
  sizes.natural = 455;
  panel.resize(false);
  expect(animate).toHaveBeenCalledTimes(1);
  expect(dataset.resizing).toBeUndefined();
});

test("import feedback retargets its height between empty, progress and a long error", () => {
  const { panel, sizes, animate } = measuredPanel(0);
  const transitions = [
    [0, 54],
    [22, 168],
    [97, 54],
    [69, 0],
  ] as const;

  for (const [visible, natural] of transitions) {
    sizes.visible = visible;
    sizes.natural = natural;

    panel.resize(true);

    expect(animate.mock.calls.at(-1)?.[0]).toEqual([
      { height: `${visible}px` },
      { height: `${natural}px` },
    ]);
  }

  panel.resize(true);
  expect(animate).toHaveBeenCalledTimes(transitions.length);
});
