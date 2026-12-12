import { expect, test } from "@playwright/test";

test.use({
  trace: "off",
  video: "off",
  screenshot: "off",
  reducedMotion: "no-preference",
});

test("a documentação da API entra e sai com a transição das outras páginas", async ({
  page,
}) => {
  const duplicates: string[] = [];
  page.on("console", (message) => {
    if (message.text().includes("view-transition-name")) {
      duplicates.push(message.text());
    }
  });
  const reveals = () =>
    page.evaluate(() => JSON.parse(sessionStorage.getItem("test:reveals") ?? "[]"));

  await page.addInitScript(recordReveal);
  await page.goto("/aulas");
  await expect.poll(reveals).toEqual([["/aulas", false]]);

  await page.locator('#secoes a[href="/api/docs"]').evaluate(follow);
  await expect(page).toHaveURL(/\/api\/docs$/);
  await expect.poll(reveals).toEqual([
    ["/aulas", false],
    ["/api/docs", true],
  ]);
  await page.locator('#secoes a[href="/aulas"]').evaluate(follow);
  await expect(page).toHaveURL(/\/aulas$/);
  await expect.poll(reveals).toEqual([
    ["/aulas", false],
    ["/api/docs", true],
    ["/aulas", true],
  ]);
  expect(duplicates).toEqual([]);
});

function follow(link: HTMLElement) {
  link.click();
}

function recordReveal() {
  addEventListener(
    "pagereveal",
    (event) => {
      const reveals = JSON.parse(sessionStorage.getItem("test:reveals") ?? "[]");
      const { viewTransition } = event as PageRevealEvent;
      reveals.push([location.pathname, Boolean(viewTransition)]);
      sessionStorage.setItem("test:reveals", JSON.stringify(reveals));
    },
    { once: true },
  );
}
