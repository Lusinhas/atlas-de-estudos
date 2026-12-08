import { expect } from "@playwright/test";
import { enterTeam } from "~/features/entry/team/session";
import { test } from "~/platform/hosting/site";

test.use({ trace: "off", video: "off", screenshot: "off" });

test("a área de importação recebe o arquivo, mostra nome e tamanho e permite trocar", async ({
  page,
  site,
}) => {
  await enterTeam(page, site);
  await page.goto(`${site.origin}/admin/transferir`);
  const zone = page.locator(".editor-drop");
  const input = zone.locator('input[type="file"]');
  const submit = page.getByRole("button", { name: "Importar acervo" });

  await expect(zone).toContainText("Arraste o arquivo do acervo até aqui");
  await expect(zone).toContainText("TAR.GZ, TGZ ou ZIP");
  await expect(zone).toContainText("Escolher arquivo");
  await expect(submit).toBeDisabled();

  const transfer = await page.evaluateHandle(() => new DataTransfer());
  await input.dispatchEvent("dragenter", { dataTransfer: transfer });
  await expect(zone).toHaveAttribute("data-over");
  await expect(zone).toContainText("Solte para enviar");
  await input.dispatchEvent("dragleave", { dataTransfer: transfer });
  await expect(zone).not.toHaveAttribute("data-over");

  await input.setInputFiles({
    name: "acervo-1.tar.gz",
    mimeType: "application/gzip",
    buffer: Buffer.alloc(2048),
  });
  await expect(zone).toContainText("acervo-1.tar.gz");
  await expect(zone).toContainText("2 kB");
  await expect(zone).toContainText("Trocar arquivo");
  await expect(submit).toBeEnabled();
});

test("Preparar exportação tem o mesmo recuo dos dois lados", async ({ page, site }) => {
  await enterTeam(page, site);
  await page.goto(`${site.origin}/admin/transferir`);
  const button = page.getByRole("button", { name: "Preparar exportação" });
  const sides = await button.evaluate((node) => {
    const box = node.getBoundingClientRect();
    const icon = node.querySelector("svg")?.getBoundingClientRect();
    const label = node
      .querySelector(".swap > :not([data-hidden])")
      ?.getBoundingClientRect();

    return [(icon?.left ?? 0) - box.left, box.right - (label?.right ?? 0)];
  });

  expect(Math.abs(sides[0] - sides[1])).toBeLessThanOrEqual(1);
});
