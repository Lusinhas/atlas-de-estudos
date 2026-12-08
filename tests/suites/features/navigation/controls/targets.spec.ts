import { expect, type Locator, type Page } from "@playwright/test";
import { enterTeam } from "~/features/entry/team/session";
import { test } from "~/platform/hosting/site";

test.use({ trace: "off", video: "off", screenshot: "off" });

test("as políticas de acesso reúnem a caixa e o texto em um alvo completo", async ({
  page,
  site,
  hasTouch,
}) => {
  await enterTeam(page, site);
  await page.goto(`${site.origin}/admin/politicas`);
  const policies = page.getByRole("region", { name: "Acesso à plataforma" });
  const boxes = policies.getByRole("switch");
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
  await expect(policies.getByRole("switch", { name })).toBeChecked();
});

test("as chaves e as caixas marcadas usam o cinza de seleção, sem azul", async ({
  page,
  site,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await enterTeam(page, site);
  await page.goto(`${site.origin}/admin/politicas`);
  const tones = await selection(page);
  const switches = page
    .getByRole("region", { name: "Acesso à plataforma" })
    .getByRole("switch");

  expect(await marked(switches.first(), "color")).toEqual(tones);

  await page.goto(`${site.origin}/?acesso=entrar`);
  const remember = page.getByRole("checkbox", { name: "Lembrar de mim" });
  const box = await marked(remember, "backgroundImage");

  expect(box.slice(0, 2)).toEqual(tones.slice(0, 2));
  expect(box[2]).toContain("svg");
});

test("no celular, a caixa da escolha múltipla dos filtros fica no cinza de seleção", async ({
  page,
  site,
  hasTouch,
}) => {
  test.skip(!hasTouch, "A caixa aparece na folha de filtros do celular.");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(`${site.origin}/questoes?instituicoes=banca-local`);
  await page.getByRole("button", { name: /^Filtros/ }).click();
  const icon = page.locator(
    ".filters-choice[data-multiple]:has(> input:checked) > .icon",
  );
  const colors = await icon.first().evaluate((mark) => {
    const style = getComputedStyle(mark);

    return [style.backgroundColor, style.borderTopColor, style.color];
  });

  expect(colors).toEqual(await selection(page));
});

function selection(page: Page) {
  return page.evaluate(() =>
    ["--choice", "--choice-line", "--choice-ink"].map((token) => {
      const probe = document.createElement("i");
      probe.style.color = `var(${token})`;
      document.body.append(probe);
      const color = getComputedStyle(probe).color;
      probe.remove();

      return color;
    }),
  );
}

function marked(input: Locator, third: "color" | "backgroundImage") {
  return input.evaluate((box: HTMLInputElement, property) => {
    box.checked = true;
    const style = getComputedStyle(box);

    return [style.backgroundColor, style.borderTopColor, style[property]];
  }, third);
}
