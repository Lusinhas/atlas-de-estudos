import { expect, type Locator } from "@playwright/test";
import { test } from "~/platform/hosting/site";
import { enrollment } from "./fields";

test.use({
  trace: "off",
  video: "off",
  screenshot: "off",
  reducedMotion: "no-preference",
});

test("no celular, a folha do cadastro fica parada quando a regra aparece", async ({
  page,
  site,
}, { project }) => {
  test.skip(project.name !== "celular", "A folha presa ao pé existe só no celular.");
  await page.emulateMedia({ reducedMotion: "reduce" });
  const dialog = await enrollment(page, site);
  const password = dialog.getByLabel("Senha", { exact: true });
  const create = dialog.getByRole("button", { name: "Criar conta" });
  const email = `${crypto.randomUUID()}@example.test`;

  await dialog.getByRole("textbox", { name: "E-mail", exact: true }).fill(email);
  await password.tap();
  const before = await place(dialog, password);
  await password.pressSequentially("a");
  await expect(dialog.locator(".secret-rule")).toBeVisible();

  expect(await place(dialog, password)).toEqual(before);
  await expect(create).toBeInViewport({ ratio: 1 });

  await password.fill("aaaaaaaaaaaaaaaa");
  await create.click();
  await expect(dialog.locator(".action-error")).toBeInViewport({ ratio: 1 });
});

test("num celular de 320 por 640, a folha do cadastro já mostra a regra sob a senha", async ({
  page,
  site,
}, { project }) => {
  test.skip(project.name !== "celular", "A folha presa ao pé existe só no celular.");
  await page.setViewportSize({ width: 320, height: 640 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const dialog = await enrollment(page, site);
  const password = dialog.getByLabel("Senha", { exact: true });
  const create = dialog.getByRole("button", { name: "Criar conta" });

  const rule = dialog.locator(".secret-rule");
  await expect(rule).toBeVisible();
  expect((await top(create)) - (await bottom(rule))).toBeLessThanOrEqual(32);

  await password.tap();
  const before = await place(dialog, password);
  await password.pressSequentially("a");
  await expect(rule).toBeVisible();

  expect(await place(dialog, password)).toEqual(before);
  const box = await create.boundingBox();
  expect((box?.y ?? 0) + (box?.height ?? 0)).toBeLessThanOrEqual(640 - 16);
  const overflow = await dialog.evaluate(
    (node) => node.scrollHeight - node.clientHeight,
  );
  expect(overflow).toBeLessThanOrEqual(1);
});

test("no celular, a folha do cadastro não se move quando a senha recebe o foco", async ({
  page,
  site,
}, { project }) => {
  test.skip(project.name !== "celular", "A folha presa ao pé existe só no celular.");
  await page.setViewportSize({ width: 320, height: 640 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const dialog = await enrollment(page, site);
  const password = dialog.getByLabel("Senha", { exact: true });
  const create = dialog.getByRole("button", { name: "Criar conta" });
  const before = [...(await place(dialog, password)), await top(create)];

  await password.tap();
  expect([...(await place(dialog, password)), await top(create)]).toEqual(before);

  await password.pressSequentially("a");
  await expect(dialog.locator(".secret-rule")).toBeVisible();
  expect([...(await place(dialog, password)), await top(create)]).toEqual(before);
});

test("a regra aparece sem transição com movimento reduzido ou pausado", async ({
  page,
  site,
}) => {
  const dialog = await enrollment(page, site);
  const reveal = dialog.locator(".secret-reveal");

  expect(await motion(reveal)).toBe(true);

  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(await motion(reveal)).toBe(false);
  await dialog.getByLabel("Senha", { exact: true }).pressSequentially("a");
  await expect(dialog.locator(".secret-rule")).toBeVisible();

  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.evaluate(() => {
    document.documentElement.dataset.motion = "paused";
  });
  expect(await motion(reveal)).toBe(false);
});

async function place(dialog: Locator, field: Locator) {
  const [sheet, input] = await Promise.all([dialog.boundingBox(), field.boundingBox()]);

  return [Math.round(sheet?.y ?? 0), Math.round(input?.y ?? 0)];
}

async function top(element: Locator) {
  return Math.round((await element.boundingBox())?.y ?? 0);
}

async function bottom(element: Locator) {
  const box = await element.boundingBox();

  return Math.round((box?.y ?? 0) + (box?.height ?? 0));
}

async function motion(reveal: Locator) {
  const durations = await reveal.evaluate(
    (node) => getComputedStyle(node).transitionDuration,
  );

  return durations.split(",").some((value) => parseFloat(value) > 0);
}
