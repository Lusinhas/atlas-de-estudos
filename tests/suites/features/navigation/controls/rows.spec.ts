import { expect, test } from "@playwright/test";

test("as linhas de conexão alinham título e campos e empilham o conteúdo no celular", async ({
  page,
}) => {
  await page.goto("/sincronizar");
  await page.evaluate(() => document.fonts.ready);

  const forms = page.locator(".nb-connect form");
  await expect(forms).toHaveCount(2);
  const [create, join] = await forms.evaluateAll((rows) =>
    rows.map((row) => {
      const title = row.querySelector("h3");
      const field = row.querySelector("label");
      const action = row.querySelector("button");
      if (!title || !field || !action) {
        throw new Error("Cada linha de conexão precisa de título, campo e ação.");
      }

      const bounds = row.getBoundingClientRect();
      const style = getComputedStyle(row);
      const border = Number.parseFloat(style.borderTopWidth);
      return {
        left: bounds.left,
        width: bounds.width,
        bottom: bounds.bottom,
        top: bounds.top,
        start: Number.parseFloat(style.paddingTop) + border,
        end: Number.parseFloat(style.paddingBottom),
        leading: title.getBoundingClientRect().top - bounds.top,
        trailing: bounds.bottom - action.getBoundingClientRect().bottom,
        title: title.getBoundingClientRect().left,
        field: field.getBoundingClientRect().left,
      };
    }),
  );
  expect(create.leading).toBeCloseTo(create.start, 0);
  expect(join.leading).toBeCloseTo(join.start, 0);
  expect(join.trailing).toBeCloseTo(join.end, 0);
  expect(join.left).toBeCloseTo(create.left, 0);
  expect(join.width).toBeCloseTo(create.width, 0);
  expect(join.top).toBeCloseTo(create.bottom, 0);

  if (page.viewportSize()?.width === 390) {
    expect(create.field).toBeCloseTo(create.title, 0);
    expect(create.trailing).toBeCloseTo(create.end, 0);
  } else {
    expect(create.field).toBeGreaterThan(create.title);
    expect(join.field).toBeCloseTo(create.field, 0);
    expect(create.trailing).toBeGreaterThan(join.trailing);
  }
});
