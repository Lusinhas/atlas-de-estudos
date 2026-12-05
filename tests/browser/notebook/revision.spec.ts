import { expect, test } from "../../inputs/browser";

test("consultar uma revisão mantém as medidas da ação em todos os estados", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/caderno/revisao");
  const action = page.getByRole("button", { name: "Consultar revisões de hoje" });
  await expect(action).toBeEnabled();
  const measurements = await action.evaluateHandle((button) => {
    if (!(button instanceof HTMLButtonElement)) {
      throw new Error("A consulta deve ser acionada por um botão.");
    }

    const dimensions = () => [button.offsetWidth, button.offsetHeight].join("x");
    const sizes = new Set([dimensions()]);
    const observer = new MutationObserver(() => sizes.add(dimensions()));
    observer.observe(button, {
      attributes: true,
      subtree: true,
      characterData: true,
      childList: true,
    });

    return { observer, sizes };
  });

  await action.click();
  await expect(page.getByText("Nenhuma revisão vence hoje.")).toBeVisible();
  await expect(action).toBeEnabled();
  const result = page.getByText("Nenhuma revisão vence hoje.", { exact: true });
  const previous = await result.elementHandle();
  await action.click();
  await expect.poll(() => previous?.evaluate((node) => node.isConnected)).toBe(false);
  await expect(result).toBeVisible();
  await expect(result).not.toHaveCSS("animation-name", "none");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(result).toHaveCSS("animation-name", "none");

  const sizes = await measurements.evaluate((result) => {
    result.observer.disconnect();

    return [...result.sizes];
  });
  expect(sizes).toHaveLength(1);
});
