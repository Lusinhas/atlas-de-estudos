import { expect, type Locator } from "@playwright/test";

export async function hydrated(target: Locator) {
  await expect
    .poll(
      () =>
        target.evaluate((element) =>
          Object.keys(element).some((key) => key.startsWith("__reactProps$")),
        ),
      { message: "A página não terminou de hidratar o controle." },
    )
    .toBe(true);
}
