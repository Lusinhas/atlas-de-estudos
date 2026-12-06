import { expect, type Page, test } from "@playwright/test";
import { compareMotion, observeAction } from "~/appearance/movement";

test("mede a sequência encadeada por finished e distingue início tardio", async ({
  page,
}) => {
  const sequence = await capture(page);
  const opacity = sequence.tracks.find((track) => track.property === "opacity");
  expect(opacity?.duration).toBe(180);
  expect(opacity?.samples[sequence.times.indexOf(100)]).toBe(0);
  expect(opacity?.samples.at(-1)).toBeCloseTo(1, 2);
  expect(compareMotion(sequence, await capture(page, 100))).toEqual([]);
  expect(compareMotion(sequence, await capture(page, "event"))).toEqual([]);
  expect(compareMotion(sequence, await capture(page, 150))).not.toEqual([]);
});

async function capture(page: Page, delay?: number | "event") {
  await page.setContent(
    '<button>Abrir</button><aside>Saída</aside><p style="opacity:0">Entrada</p>',
  );
  await page.evaluate((delay) => {
    document.querySelector("button")?.addEventListener("click", () => {
      const first = document
        .querySelector("aside")
        ?.animate([{ transform: "translateX(0)" }, { transform: "translateX(40px)" }], {
          duration: 100,
          fill: "forwards",
        });
      const fade = () =>
        document.querySelector("p")?.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 180,
          delay: typeof delay === "number" ? delay : 0,
          fill: "both",
        });
      if (delay === undefined) {
        void first?.finished.then(fade);
      } else if (delay === "event") {
        first?.addEventListener("finish", fade, { once: true });
      } else {
        fade();
      }
    });
  }, delay);

  return observeAction(page, () => page.getByRole("button").click());
}

test("preserva a primeira opacidade de uma caixa ainda recolhida", async ({ page }) => {
  await page.setContent(`
    <style>
      @property --alpha { syntax: "<number>"; inherits: true; initial-value: 0 }
      span { opacity: var(--alpha) }
    </style>
    <button>Abrir</button><aside><span hidden>Painel</span></aside>`);
  await page.evaluate(() => {
    document.querySelector("button")?.addEventListener("click", () => {
      document.querySelector("aside")?.animate([{ "--alpha": 0 }, { "--alpha": 1 }], {
        duration: 330,
        fill: "forwards",
      });
      requestAnimationFrame(() =>
        document.querySelector("span")?.removeAttribute("hidden"),
      );
    });
  });

  const trace = await observeAction(page, () => page.getByRole("button").click());
  const opacity = trace.tracks.find((track) => track.property === "opacity");
  expect(opacity?.samples[trace.times.indexOf(24)]).toBeCloseTo(24 / 330, 2);
  expect(opacity?.samples.at(-1)).toBe(1);
});
