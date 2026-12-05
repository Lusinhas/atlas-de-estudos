import { expect, test } from "../../inputs/browser";

import { openExamples } from "./index";

test("o outro exemplo guiado reúne o conceito, a situação e os passos", async ({
  page,
}) => {
  await openExamples(page);
  const heading = page.getByRole("heading", { name: "Outro exemplo guiado" });

  await expect(heading).toBeVisible();
  await expect(page.getByText("Cada barra representa uma medida.")).toBeVisible();
  await expect(page.getByText("Duas cartas mostram o mesmo rio.")).toBeVisible();
  await expect(
    page.getByRole("listitem").filter({ hasText: "Meça o rio." }),
  ).toBeVisible();
});

test("as três etapas do estudo guiado trocam os dados e a explicação", async ({
  page,
}) => {
  await openExamples(page);
  const title = page.getByRole("heading", { name: "Medidas em duas cartas" });
  const ruler = page.getByRole("button", { name: "Ler a régua" });
  const measure = page.getByRole("button", { name: "Medir no mapa" });
  const compare = page.getByRole("button", { name: "Comparar distâncias" });

  await expect(title).toBeVisible();
  await expect(ruler).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText("Um metro por marca", { exact: true })).toBeVisible();
  await measure.click();
  await expect(measure).toHaveAttribute("aria-pressed", "true");
  await expect(ruler).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByText("Dois intervalos", { exact: true })).toBeVisible();
  await expect(page.getByText("Um metro por marca", { exact: true })).toBeHidden();

  await compare.focus();
  await compare.press("Space");
  await expect(compare).toHaveAttribute("aria-pressed", "true");
  await expect(measure).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByText("Trilha", { exact: true })).toBeVisible();
  await expect(
    page.getByText("Compare as medidas usando a mesma unidade."),
  ).toBeVisible();
});

test("cliques seguidos mantêm o indicador e a leitura na última etapa", async ({
  page,
}) => {
  await openExamples(page);
  const group = page.getByRole("group", { name: "Etapas do estudo guiado" });
  const measure = group.getByRole("button", { name: "Medir no mapa" });
  const compare = group.getByRole("button", { name: "Comparar distâncias" });
  const panel = page.locator(".labStage [aria-live]");

  await measure.click();
  await compare.click();

  await expect(compare).toHaveAttribute("aria-pressed", "true");
  await expect(
    panel.getByRole("heading", { name: "Comparar distâncias" }),
  ).toBeVisible();
  await expect(panel).toContainText("Compare as medidas usando a mesma unidade.");
  await expect(page.locator(".labLeaving")).toHaveCount(0);
  const transition = await compare.evaluate((button) => {
    const group = button.parentElement as HTMLElement;

    return getComputedStyle(group, "::after").transitionProperty;
  });
  expect(transition).toContain("transform");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await measure.focus();
  await measure.press("Enter");
  await expect(panel).toContainText("Dois intervalos");
  await expect(page.locator(".labLeaving")).toHaveCount(0);
  expect(
    await panel.locator(".labEntering").evaluate((node) => {
      return getComputedStyle(node).animationName;
    }),
  ).toBe("none");
});
