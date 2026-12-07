import { expect, type Locator, type Page, test } from "@playwright/test";

for (const motion of ["no-preference", "reduce"] as const) {
  test(`a aba aberta da oficina usa a marca da navegação (${motion})`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: motion });
    await page.goto("/redacoes");
    const strip = page.getByRole("navigation", { name: "Áreas da oficina de redação" });
    const tab = strip.getByRole("link", { name: /Propostas/ });
    await expect(strip).toHaveAttribute("data-tab-strip");
    if (motion === "no-preference") {
      await expect(strip).toHaveAttribute("data-painted");
    }

    const current = await token(page, "--nav-current");
    await expect(tab).toHaveCSS("color", await token(page, "--text"));
    expect(await mark(tab)).toBe(`${current} normal -1`);
    expect(await dominant(page, tab)).toBe(current);
  });
}

function token(page: Page, name: string) {
  return page.evaluate((property) => {
    const probe = document.createElement("i");
    probe.style.color = `var(${property})`;
    document.body.append(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    return color;
  }, name);
}

function mark(tab: Locator) {
  return tab.evaluate((node) => {
    const style = getComputedStyle(node, "::before");
    return [style.backgroundColor, style.mixBlendMode, style.zIndex].join(" ");
  });
}

async function dominant(page: Page, target: Locator) {
  const image = await target.screenshot({ animations: "disabled" });

  return page.evaluate(
    async (bytes) => {
      const bitmap = await createImageBitmap(new Blob([new Uint8Array(bytes)]));
      const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
      const context = canvas.getContext("2d");
      context?.drawImage(bitmap, 0, 0);
      const data = context?.getImageData(0, 0, bitmap.width, bitmap.height).data ?? [];
      const counts = new Map<string, number>();
      for (let index = 0; index < data.length; index += 4) {
        const color = `rgb(${data[index]}, ${data[index + 1]}, ${data[index + 2]})`;
        counts.set(color, (counts.get(color) ?? 0) + 1);
      }

      return [...counts].sort((left, right) => right[1] - left[1])[0]?.[0];
    },
    [...image],
  );
}
