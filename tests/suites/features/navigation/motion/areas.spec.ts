import { expect, type Locator, type Page, test } from "@playwright/test";

test.use({
  trace: "off",
  video: "off",
  screenshot: "off",
  reducedMotion: "no-preference",
});

const painted = { background: true, ink: true, blend: "normal" };
const sections = { name: "Seções dos treinos" };
const strategies = { name: "Estratégias de prova" };
const elapsed = 60;

test("a seleção das seções desliza antes da troca de página e não se repete", async ({
  page,
}) => {
  await page.goto("/treinos");
  const strip = page.getByRole("navigation", sections);
  const target = strip.getByRole("link", strategies);
  await expect(strip).toHaveAttribute("data-painted");
  await target.evaluate(recordDeparture);

  await target.click();
  await expect(target).toHaveAttribute("aria-current", "page");
  await expect(page.locator("[data-painted]")).toHaveCount(1);
  await expect(strip).toHaveAttribute("data-painted");
  await expect(strip).not.toHaveAttribute("data-moving");
  await expect(target).toHaveCSS("--tab-clip", /^inset\(0px 0px 0px 0px /);
  expect(await departure(page)).toEqual({
    moving: true,
    clip: expect.stringMatching(/^inset\(0px 0px 0px 0px /),
  });
  expect(await inversion(target)).toEqual(painted);
});

test("a seleção interrompida pela troca de página continua de onde parou", async ({
  page,
}) => {
  await page.goto("/treinos");
  const strip = page.getByRole("navigation", sections);
  const target = strip.getByRole("link", strategies);
  await expect(strip).toHaveAttribute("data-painted");
  await page.addInitScript(recordArrival, elapsed);

  await target.click();
  await expect(target).toHaveAttribute("aria-current", "page");
  await expect(strip).toHaveAttribute("data-painted");
  const stored = await page.evaluate(() => sessionStorage.getItem("test:arrival"));
  const arrival = JSON.parse(stored ?? "null");

  expect(arrival.delay < 0).toBe(!arrival.painted);
  expect(arrival.delay).toBeGreaterThan(-260);
  expect(arrival.delay).toBeLessThanOrEqual(arrival.painted ? 0 : -elapsed);
  expect(arrival.layer).toBe(arrival.painted ? "" : "atlas-tabs");
  await expect
    .poll(() => strip.evaluate((node) => node.style.viewTransitionName))
    .toBe("");
  await expect(strip).not.toHaveAttribute("data-moving");
  await expect(target).toHaveCSS("--tab-clip", /^inset\(0px 0px 0px 0px /);
});

test("com movimento reduzido, a seleção das seções muda sem deslizar", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/treinos", { waitUntil: "networkidle" });
  const strip = page.getByRole("navigation", sections);
  const target = strip.getByRole("link", strategies);
  await target.evaluate(recordDeparture);

  await target.click();
  await expect(target).toHaveAttribute("aria-current", "page");
  await page.waitForLoadState("networkidle");
  await expect(strip).not.toHaveAttribute("data-painted");
  await expect(strip).not.toHaveAttribute("data-moving");
  expect(await departure(page)).toEqual({ moving: false, clip: "" });
  expect(await marks(strip)).toEqual([[strategies.name, "none"]]);
  expect(await inversion(target)).toEqual(painted);
});

function recordDeparture(link: HTMLElement) {
  window.navigation.addEventListener(
    "navigate",
    () => {
      const moving = Boolean(link.parentElement?.hasAttribute("data-moving"));
      const clip = link.style.getPropertyValue("--tab-clip");
      sessionStorage.setItem("test:departure", JSON.stringify({ moving, clip }));
    },
    { once: true },
  );
}

function recordArrival(age: number) {
  const key = "atlas:tab-origin";
  const stored = sessionStorage.getItem(key);

  if (stored) {
    const [[from], to, at] = JSON.parse(stored);
    sessionStorage.setItem(key, JSON.stringify([[from, age], to, at]));
  }

  new MutationObserver((_, observer) => {
    const selected = document.querySelector(
      "[data-tab-strip][data-painted] > [aria-current='page']",
    );

    if (selected) {
      observer.disconnect();
      const lag = getComputedStyle(selected, "::before").transitionDelay;
      const painted = performance.getEntriesByType("paint").length > 0;
      const layer = selected.parentElement?.style.viewTransitionName;
      const arrival = { delay: Number.parseFloat(lag) * 1000, painted, layer };
      sessionStorage.setItem("test:arrival", JSON.stringify(arrival));
    }
  }).observe(document, {
    subtree: true,
    attributes: true,
    attributeFilter: ["data-painted"],
  });
}

async function departure(page: Page) {
  const stored = await page.evaluate(() => sessionStorage.getItem("test:departure"));
  return JSON.parse(stored ?? "null");
}

function marks(areas: Locator) {
  return areas.getByRole("link").evaluateAll((links) =>
    links.flatMap((link) => {
      const mark = getComputedStyle(link, "::before");
      const drawn = !["none", "normal"].includes(mark.content);

      return drawn ? [[link.textContent, mark.clipPath]] : [];
    }),
  );
}

function inversion(link: Locator) {
  return link.evaluate((node) => {
    const probe = document.createElement("span");
    probe.style.background = "var(--nav-current)";
    probe.style.color = "var(--text)";
    node.append(probe);
    const expected = getComputedStyle(probe);
    const mark = getComputedStyle(node, "::before");
    const result = {
      background: mark.backgroundColor === expected.backgroundColor,
      ink: getComputedStyle(node).color === expected.color,
      blend: mark.mixBlendMode,
    };
    probe.remove();

    return result;
  });
}
