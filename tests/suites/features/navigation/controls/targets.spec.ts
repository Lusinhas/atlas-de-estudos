import { expect } from "@playwright/test";
import { enterTeam } from "~/features/entry/team/session";
import { test } from "~/platform/hosting/site";

test.use({ trace: "off", video: "off", screenshot: "off" });

test("as políticas de acesso reúnem a caixa e o texto em um alvo completo", async ({
  page,
  site,
  hasTouch,
}) => {
  await enterTeam(page, site);
  await page.goto(`${site.origin}/admin/estudantes`);
  const policies = page.getByRole("region", { name: "Acesso à plataforma" });
  const boxes = policies.getByRole("checkbox");
  await expect(boxes).toHaveCount(3);
  const minimum = (page.viewportSize()?.width ?? 1440) <= 720 ? 44 : 40;

  for (const box of await boxes.all()) {
    const target = await box.evaluate((input: HTMLInputElement) => {
      const label = input.labels?.[0];
      return {
        wraps: Boolean(label?.contains(input)),
        height: label?.getBoundingClientRect().height ?? 0,
      };
    });
    expect(target.wraps).toBe(true);
    expect(target.height).toBeGreaterThanOrEqual(minimum);
  }

  const name = "Permitir que estudantes criem contas";
  const text = policies.getByText(name, { exact: true });
  await (hasTouch ? text.tap() : text.click());
  await expect(policies.getByRole("checkbox", { name })).toBeChecked();
});
