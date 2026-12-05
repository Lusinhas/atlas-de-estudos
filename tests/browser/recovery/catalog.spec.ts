import { expect, test } from "../../inputs/browser";

import { courseApi, courseTitle, enterCourse, library } from "./index";

test("a leitura do curso se recupera após uma interrupção", async ({
  page,
}) => {
  const methods: string[] = [];
  await page.route(courseApi, (route) => {
    methods.push(route.request().method());

    return methods.length === 1 ? route.abort("connectionreset") : route.continue();
  });
  await enterCourse(page);

  await expect(courseTitle(page)).toBeVisible();
  expect(methods).toEqual(["GET", "GET"]);
});

test("tentar novamente conserva o endereço e o histórico", async ({
  page,
}) => {
  let available = false;
  const methods: string[] = [];
  const redundant: string[] = [];
  await page.route(/\/aulas\/territorio\.data(?:\?|$)/, (route) => {
    if (available) {
      return route.continue();
    }

    redundant.push(route.request().url());

    return route.abort();
  });
  await page.route(courseApi, (route) => {
    methods.push(route.request().method());

    return available ? route.continue() : route.fulfill({ status: 503 });
  });
  await enterCourse(page);
  const retry = page.getByRole("button", { name: "Tentar novamente" });
  await expect(retry).toBeVisible();
  expect(methods).toEqual(["GET", "GET"]);
  expect(redundant).toEqual([]);
  const url = page.url();
  const history = await page.evaluate(() => window.history.length);

  available = true;
  await retry.click();
  await expect(courseTitle(page)).toBeVisible();
  await expect(page).toHaveURL(url);
  expect(await page.evaluate(() => window.history.length)).toBe(history);
  expect(methods).toEqual(["GET", "GET", "GET"]);

  await page.goBack();
  await expect(page).toHaveURL(new URL(library, url).href);
});
