import { expect, type Page, test } from "@playwright/test";
import { notebookSite } from "~/features/notebook/account/site";
import { title } from "~/features/notebook/seeds/records";
import { pushed } from "~/features/notebook/seeds/sync";
import { admit, student } from "~/platform/accounts";

const message =
  "Este aparelho ficou muito tempo sem sincronizar. O caderno será recarregado da conta.";

test.describe.configure({ timeout: 90_000 });

test("um cursor vencido recarrega o caderno da conta e avisa uma vez", async ({
  page,
  context,
}) => {
  const site = await notebookSite();

  try {
    const { token } = await student(site);
    await admit(context, site, token);
    await pushed(page, site);
    await page.goto("about:blank");
    const pulls = await expire(page);

    await page.goto(`${site.origin}/caderno`);
    await expect(page.getByRole("status").filter({ hasText: message })).toBeVisible();
    await expect
      .poll(() => pulls.some((url) => !url.searchParams.has("cursor")))
      .toBe(true);

    const records = page.getByRole("region", { name: "Seus registros" });
    await expect(records.getByRole("article").filter({ hasText: title })).toHaveCount(
      1,
    );
  } finally {
    await site.close();
  }
});

async function expire(page: Page) {
  const pulls: URL[] = [];
  let answered = false;

  await page.route("**/api/notebook/changes**", async (route) => {
    const url = new URL(route.request().url());

    if (route.request().method() !== "GET") {
      return route.continue();
    }

    pulls.push(url);

    if (answered || !url.searchParams.has("cursor")) {
      return route.continue();
    }

    answered = true;
    await route.fulfill({
      status: 409,
      json: { error: { code: "CURSOR_EXPIRED", message } },
    });
  });

  return pulls;
}
