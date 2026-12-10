import { expect } from "@playwright/test";
import { openAccount, settled } from "~/features/navigation/motion/account";
import { admit, student } from "~/platform/accounts";
import { test } from "~/platform/hosting/site";

test.use({
  accessRequired: true,
  trace: "off",
  video: "off",
  screenshot: "off",
  reducedMotion: "no-preference",
});

test("o menu da conta se recolhe com a animação antes de a página trocar", async ({
  page,
  context,
  site,
}) => {
  const { token } = await student(site);
  await admit(context, site, token);
  await page.goto(`${site.origin}/aulas`);
  const menu = await openAccount(page);
  await settled(menu);
  await menu.evaluate(recordClosing);

  await menu.getByRole("link", { name: "Minha conta" }).click();
  await expect(page).toHaveURL(/\/conta$/);
  const stored = await page.evaluate(() => [
    sessionStorage.getItem("test:closing"),
    sessionStorage.getItem("test:swap"),
  ]);

  expect(stored.map((item) => JSON.parse(item ?? "null"))).toEqual([
    { path: "/aulas", running: true },
    { open: false, running: 0 },
  ]);
});

function recordClosing(menu: HTMLElement) {
  menu.addEventListener(
    "toggle",
    () => {
      const running = menu.getAnimations({ subtree: true }).length > 0;
      const closing = { path: location.pathname, running };
      sessionStorage.setItem("test:closing", JSON.stringify(closing));
    },
    { once: true },
  );
  addEventListener(
    "pageswap",
    () => {
      const open = menu.matches(":popover-open");
      const running = menu.getAnimations({ subtree: true }).length;
      sessionStorage.setItem("test:swap", JSON.stringify({ open, running }));
    },
    { once: true },
  );
}
