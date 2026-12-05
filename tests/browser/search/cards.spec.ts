import { expect, test } from "../../inputs/browser";

test("os cartões da prova se alinham com enunciados de tamanhos diferentes", async ({
  page,
}, info) => {
  await page.goto("/busca?busca=unesp+2027");
  const questions = page.locator("section").filter({
    has: page.getByRole("heading", { name: "Questões", exact: true }),
  });
  const cards = questions.getByRole("link");
  await expect(cards).toHaveCount(3);
  await page.evaluate(() => document.fonts.ready);
  const boxes = await cards.evaluateAll((links) =>
    links.map((link) => {
      const { left, top, height, right } = link.getBoundingClientRect();
      const meta = link.querySelector("small");
      const title = link.querySelector("h3");

      if (!meta || !title) {
        throw new Error("O cartão da questão está sem identificação ou enunciado.");
      }

      const style = getComputedStyle(link);
      const inset =
        parseFloat(style.paddingTop) +
        parseFloat(style.paddingBottom) +
        parseFloat(style.borderTopWidth) +
        parseFloat(style.borderBottomWidth);
      const content =
        title.getBoundingClientRect().bottom - meta.getBoundingClientRect().top;

      return { left, top, height, right, natural: content + inset };
    }),
  );

  if (info.project.name === "mobile") {
    expect(new Set(boxes.map((box) => box.left)).size).toBe(1);
    expect(boxes[1]?.top).toBeGreaterThan(boxes[0]?.top ?? 0);
    expect(Math.max(...boxes.map((box) => box.right))).toBeLessThanOrEqual(
      page.viewportSize()?.width ?? 0,
    );
  } else {
    expect(boxes[0]?.height).toBe(boxes[1]?.height);
    expect(boxes[0]?.top).toBe(boxes[1]?.top);
    expect(boxes[2]?.top).toBeGreaterThan(boxes[1]?.top ?? 0);
  }

  for (const box of boxes) {
    const row = boxes.filter((other) => other.top === box.top);
    const natural = Math.max(...row.map((other) => other.natural));
    expect(Math.abs(box.height - natural)).toBeLessThan(2);
  }
});
