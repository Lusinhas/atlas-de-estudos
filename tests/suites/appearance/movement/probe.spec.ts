import { expect, type Page, test } from "@playwright/test";
import { compareMotion, observeAction } from ".";

test("mede o movimento de um painel irmão em vez de comparar só o estado final", async ({
  page,
}) => {
  const motion = (time: number, curve = "linear", offset = 48) =>
    trace(page, time, curve, offset);
  const original = await motion(320);

  expect(original.tracks.find((t) => t.property === "x")?.duration).toBe(320);
  expect(compareMotion(original, await motion(320))).toEqual([]);
  for (const changed of [
    await motion(0),
    await motion(200),
    await motion(320, "ease-in"),
    await motion(320, "linear", -48),
  ]) {
    expect(compareMotion(original, changed).length).toBeGreaterThan(0);
  }
});

async function trace(page: Page, duration: number, easing: string, offset: number) {
  await page.setContent("<button>Abrir</button><aside>Painel</aside>");
  await page.evaluate(
    ({ duration, easing, offset }) => {
      document.querySelector("button")?.addEventListener("click", () => {
        document
          .querySelector("aside")
          ?.animate(
            [
              { transform: `translateX(${offset}px)` },
              { transform: "translateX(0px)" },
            ],
            { duration, easing, fill: "both" },
          );
      });
    },
    { duration, easing, offset },
  );

  return observeAction(page, () => page.getByRole("button").click({ force: true }));
}

test("mede um painel inserido e movido por requestAnimationFrame", async ({ page }) => {
  await page.setContent("<button>Abrir</button>");
  await page.evaluate(() => {
    document.querySelector("button")?.addEventListener("click", () => {
      const overlay = document.createElement("aside");
      document.body.append(overlay);
      const start = performance.now();

      function move(now: number) {
        const progress = Math.min(1, (now - start) / 240);
        overlay.style.transform = `translateY(${(1 - progress) * 32}px)`;
        if (progress < 1) {
          requestAnimationFrame(move);
        }
      }

      move(start);
    });
  });

  const trace = await observeAction(page, () => page.getByRole("button").click());
  const track = trace.tracks.find(
    (item) => item.target === "aside" && item.property === "y",
  );
  expect(track?.samples.at(-1)).toBeCloseTo(-32, 1);
  expect(track?.samples[3]).toBeLessThan(-5);
  expect(compareMotion(trace, { times: trace.times, tracks: [] })).not.toEqual([]);
});

test("mede no compositor a expansão do conteúdo nativo de details", async ({
  page,
}) => {
  await page.setContent(`
    <style>
      details::details-content {
        display: grid;
        grid-template-rows: 0fr;
        opacity: 0;
        transition: grid-template-rows .3s linear, opacity .3s linear,
          content-visibility .3s allow-discrete;
      }
      details[open]::details-content { grid-template-rows: 1fr; opacity: 1 }
      details div { min-height: 0; overflow: hidden }
    </style>
    <details><summary>Ler</summary><div><p>Painel</p></div></details>`);
  const action = () => page.locator("summary").click();
  for (const sign of [1, -1]) {
    const trace = await observeAction(page, action);
    const opacity = trace.tracks.find(
      (item) => item.property === "opacity" && item.target.includes("details-content"),
    );
    expect(opacity?.duration).toBe(300);
    expect((opacity?.samples.at(-1) ?? 0) * sign).toBeCloseTo(1, 1);
    expect((opacity?.samples[3] ?? 0) * sign).toBeCloseTo(80 / 300, 1);
  }
});

test("mede o efeito visível de variáveis CSS em um descendente", async ({ page }) => {
  await page.setContent(`
    <style>aside span { display: inline-block; transform: translateX(var(--offset, 0px)) }</style>
    <button>Abrir</button><aside><span>Painel</span></aside>`);
  await page.evaluate(() => {
    document.querySelector("button")?.addEventListener("click", () => {
      const panel = document.querySelector("aside");
      const start = performance.now();
      function draw(now: number) {
        const offset = Math.min(40, (now - start) / 5);
        panel?.style.setProperty("--offset", `${offset}px`);
        panel?.style.setProperty("--unused", `${offset * 30}px`);
        if (offset < 40) {
          requestAnimationFrame(draw);
        }
      }

      draw(start);
    });
  });

  const trace = await observeAction(page, () => page.getByRole("button").click());
  expect(trace.tracks.map((track) => track.property)).toEqual(["x"]);
  expect(trace.tracks[0].target).toBe("span");
  expect(trace.tracks[0].samples.at(-1)).toBe(40);
});

test("mede a propriedade que consome a variável em uma caixa interna", async ({
  page,
}) => {
  await page.setContent(`
    <style>
      @property --alpha { syntax: "<number>"; inherits: true; initial-value: 0 }
      aside { width: 100px } span { display: block; width: 50%; opacity: var(--alpha) }
    </style>
    <button>Abrir</button><aside><span>Painel</span></aside>`);
  await page.evaluate(() => {
    document.querySelector("button")?.addEventListener("click", () =>
      document.querySelector("aside")?.animate(
        [
          { width: "100px", "--alpha": 0 },
          { width: "200px", "--alpha": 1 },
        ],
        { duration: 300, fill: "both" },
      ),
    );
  });

  const trace = await observeAction(page, () => page.getByRole("button").click());
  expect(trace.tracks.map(({ target, property }) => [target, property]).sort()).toEqual(
    [
      ["aside", "width"],
      ["span", "opacity"],
    ],
  );
});
