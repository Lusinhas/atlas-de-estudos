import { expect, type Locator, type Page } from "@playwright/test";
import { enterTeam } from "~/features/entry/session";
import { test } from "~/platform/hosting/site";

test.use({ trace: "off", video: "off", screenshot: "off" });

const inverted = { background: true, ink: true, blend: "normal" };

test("a seleção das áreas desliza antes da troca de página e não se repete", async ({
  page,
  site,
}) => {
  await enterTeam(page, site);
  await page.goto(`${site.origin}/admin/aulas`);
  const areas = page.getByRole("navigation", { name: "Áreas administrativas" });
  const rail = areas.locator("[data-painted]");
  const target = areas.getByRole("link", { name: "Questões" });
  await expect(rail).toHaveCount(1);
  await target.evaluate(recordDeparture);

  await target.click();
  await expect(target).toHaveAttribute("aria-current", "page");
  await expect(rail).toHaveCount(1);
  await expect(rail).not.toHaveAttribute("data-moving");
  await expect(target).toHaveCSS("--tab-clip", /^inset\(0px 0px 0px 0px /);
  expect(await departure(page)).toEqual({
    moving: true,
    clip: expect.stringMatching(/^inset\(0px 0px 0px 0px /),
  });
  expect(await inversion(target.locator(".editor-nav-mark"))).toEqual(inverted);
});

test("com movimento reduzido, a seleção das áreas muda sem deslizar", async ({
  page,
  site,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await enterTeam(page, site);
  await page.goto(`${site.origin}/admin/aulas`, { waitUntil: "networkidle" });
  const areas = page.getByRole("navigation", { name: "Áreas administrativas" });
  const target = areas.getByRole("link", { name: "Questões" });
  await target.evaluate(recordDeparture);

  await target.click();
  await expect(target).toHaveAttribute("aria-current", "page");
  await page.waitForLoadState("networkidle");
  await expect(areas.locator("[data-painted], [data-moving]")).toHaveCount(0);
  expect(await departure(page)).toEqual({ moving: false, clip: "" });
  const mark = target.locator(".editor-nav-mark");
  await expect(areas.locator(".editor-nav-mark:visible")).toHaveCount(1);
  await expect(mark).toHaveCSS("clip-path", "none");
  expect(await inversion(mark)).toEqual(inverted);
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

async function departure(page: Page) {
  const stored = await page.evaluate(() => sessionStorage.getItem("test:departure"));
  return JSON.parse(stored ?? "null");
}

function inversion(mark: Locator) {
  return mark.evaluate((node) => {
    const probe = document.createElement("span");
    probe.style.background = "var(--select)";
    probe.style.color = "var(--select-ink)";
    node.append(probe);
    const expected = getComputedStyle(probe);
    const actual = getComputedStyle(node);
    const result = {
      background: actual.backgroundColor === expected.backgroundColor,
      ink: actual.color === expected.color,
      blend: actual.mixBlendMode,
    };
    probe.remove();

    return result;
  });
}
