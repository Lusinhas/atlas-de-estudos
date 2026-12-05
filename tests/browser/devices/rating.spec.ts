import { expect, test } from "../../inputs/browser";

const question = "/questoes/12aea904-5ed3-40e0-9d6d-73d7e6e7b91d";

for (const width of [1280, 320]) {
  test(`autoavaliação conserva os rótulos em uma linha a ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(question);
    const group = page.getByRole("group", { name: "Autoavaliação" });
    const later = group.getByRole("radio", { name: "Avaliar depois", exact: true });
    const correct = group.getByRole("radio", { name: "Acertei", exact: true });

    await expect(later).toBeChecked();
    await expect(group.locator(".ratingRail")).toHaveAttribute("data-painted", "");
    await page.evaluate(() => document.fonts.ready);

    for (const zoom of [1, 0.9, 0.8, 0.75]) {
      await page.evaluate((scale) => {
        document.documentElement.style.zoom = String(scale);
      }, zoom);
      await later.focus();
      await page.keyboard.press("ArrowRight");
      await expect(correct).toBeChecked();
      await page.keyboard.press("ArrowLeft");
      await expect(later).toBeChecked();

      const layout = await group.locator(".ratingRail").evaluate(measure);
      expect(layout.labels, `zoom ${zoom}`).toHaveLength(4);
      expect(layout.labels.every(Boolean), `zoom ${zoom}`).toBe(true);

      if (width === 320) {
        expect(layout.rows).toBeGreaterThan(1);
      } else {
        expect(layout.rows).toBe(1);
      }
    }
  });
}

function measure(rail: Element) {
  const bounds = rail.getBoundingClientRect();
  const rows = new Set<number>();
  const labels = Array.from(rail.querySelectorAll(".ratingFace"), (face) => {
    const box = face.getBoundingClientRect();
    const overlay = face.querySelector(".railFace");
    const slot = face.closest("label");

    const insideRail = box.left >= bounds.left - 1 && box.right <= bounds.right + 1;

    if (!slot || !overlay || !insideRail) {
      return false;
    }

    rows.add(slot.getBoundingClientRect().top);

    return [face, overlay].every((layer) => {
      const node = layer.firstChild;

      if (!node || node.nodeType !== Node.TEXT_NODE) {
        return false;
      }

      const range = document.createRange();
      range.selectNodeContents(node);
      const [line, extra] = range.getClientRects();

      return (
        !!line &&
        !extra &&
        line.width > 0 &&
        line.left >= box.left - 1 &&
        line.right <= box.right + 1
      );
    });
  });

  return { labels, rows: rows.size };
}
