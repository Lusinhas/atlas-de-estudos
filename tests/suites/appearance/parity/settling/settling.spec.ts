import { expect, test } from "@playwright/test";
import { stableSurface } from "./index";

test("o estado e os controles vêm da mesma apresentação após a hidratação", async ({
  page,
}) => {
  await page.route("http://localhost/", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: "<main><h1>Conta</h1></main>",
    }),
  );
  await page.goto("http://localhost/");

  let passes = 0;
  const settled = await stableSurface(page, async () => {
    const controls = await page.getByRole("button").allTextContents();

    if (passes++ === 0) {
      await page.locator("main").evaluate((main) => {
        const link = document.createElement("button");
        link.textContent = "Abrir";
        main.append(link);
      });
    }

    return controls;
  });

  expect(settled.controls).toEqual(["Abrir"]);
  expect(passes).toBe(2);
});
