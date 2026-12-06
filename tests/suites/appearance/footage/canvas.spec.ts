import { expect, type Page, test } from "@playwright/test";
import { PNG } from "pngjs";
import { observeAction } from "~/appearance/movement";
import { compareFrames } from ".";
import { samplePair } from "./frames";

test("reconhece um único pixel de canvas que volta ao estado inicial", async ({
  browser,
}, info) => {
  const pages = await Promise.all(
    [0, 1].map(() => browser.newPage({ viewport: { width: 180, height: 100 } })),
  );
  try {
    const [reference, candidate] = await Promise.all(
      pages.map((page, side) => capture(page, side)),
    );
    const result = await compareFrames(
      reference,
      candidate,
      info.outputPath("quadros"),
    );
    const first = result.frames[0];
    const middle = result.frames.find((frame) => frame.time === 80);
    const last = result.frames.at(-1);

    expect(first.count).toBe(0);
    expect(middle).toMatchObject({
      count: 1,
      peak: 1,
      bounds: { x: 12, y: 10, width: 1, height: 1 },
    });
    expect(last?.count).toBe(0);
    expect(result.issues).toHaveLength(1);
    const map = PNG.sync.read(
      Buffer.from(await Bun.file(result.map ?? "").arrayBuffer()),
    );
    expect(map.data[(map.width * 10 + 12) * 4 + 3]).toBe(255);
    expect(JSON.stringify(result)).not.toContain("base64");
  } finally {
    await Promise.all(pages.map((page) => page.close()));
  }
});

async function capture(page: Page, difference: number) {
  await page.setContent(
    `<style>*{margin:0}</style><canvas width="50" height="50"></canvas>`,
  );
  return observeAction(
    page,
    () =>
      page.evaluate((channel) => {
        const canvas = document.querySelector("canvas");
        const painter = canvas?.getContext("2d");
        if (!painter) {
          throw new Error("Canvas indisponível.");
        }

        painter.fillStyle = "white";
        painter.fillRect(0, 0, 50, 50);
        setTimeout(() => {
          painter.fillStyle = `rgb(${255 - channel}, 255, 255)`;
          painter.fillRect(12, 10, 1, 1);
        }, 60);
        setTimeout(() => {
          painter.fillStyle = "white";
          painter.fillRect(12, 10, 1, 1);
        }, 110);
      }, difference),
    false,
    true,
  );
}

test("registra ausência de par quando só um quadro teve exposição tardia", () => {
  const pixel = PNG.sync.write(new PNG({ width: 1, height: 1 }));
  const controlled = {
    baseline: pixel,
    frames: new Map([
      [80, pixel],
      [120, pixel],
    ]),
    exposure: new Map(),
  };
  const live = {
    ...controlled,
    exposure: new Map([
      [80, { from: 80, to: 90 }],
      [120, { from: 120, to: 155 }],
    ]),
  };

  const result = samplePair(controlled, live, [80, 120, 160]);
  expect(result.frames.map(({ time }) => time)).toEqual([80]);
  expect(result.unpaired).toEqual([
    {
      time: 120,
      side: "exposições em relógio real",
      exposure: [
        { from: 120, to: 120 },
        { from: 120, to: 155 },
      ],
    },
    { time: 160, side: "ambas" },
  ]);
});
