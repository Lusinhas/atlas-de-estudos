import { expect, type Locator } from "@playwright/test";
import { lesson } from "~/platform/fixtures";
import { test } from "~/platform/hosting/site";

const address = "/aulas/matematica/unidades";
const body = [
  "Quando o açúcar some de vista, ele continua no copo.",
  "",
  "- **Elementos:** símbolos diferentes nas fórmulas.",
  "- **Componentes:** substâncias da amostra, cada uma contada uma vez.",
  "- **Fases:** tipos de região uniforme separados por fronteiras.",
  "",
  "E lembre o **critério de pureza**: olhar não basta.",
].join("\n");
const content = [
  { type: "paragraph", text: "Um centímetro representa dez metros." },
  { type: "callout", title: "Para lembrar", text: body },
  { type: "callout", title: "Retomada: Misturas", text: body },
];

test("as listas dos lembretes ficam dentro da caixa, recuadas do texto", async ({
  page,
  site,
}) => {
  const db = await site.host.getD1Database("DB", "atlas-backend");
  await db
    .prepare("UPDATE lessons SET content = ? WHERE id = ?")
    .bind(JSON.stringify(content), lesson)
    .run();

  await page.goto(`${site.origin}${address}`);
  const boxes = page.locator(".st-material-note, .st-material-recap");

  await expect(boxes).toHaveCount(2);
  await expectInside(boxes.first());
  await expectInside(boxes.last());
});

async function expectInside(box: Locator) {
  const edge = await box.evaluate((node) => node.getBoundingClientRect().left);
  const [opening, first, last, closing] = await Promise.all(
    [
      box.locator("p").first(),
      box.locator("li").first(),
      box.locator("li").last(),
      box.locator("p").last(),
    ].map(measure),
  );

  expect(opening.left - edge).toBeGreaterThanOrEqual(12);
  expect(first.left - opening.left).toBeGreaterThanOrEqual(16);
  expect(Math.round(closing.left)).toBe(Math.round(opening.left));
  expect(Math.round(first.right)).toBe(Math.round(opening.right));

  const above = first.top - opening.bottom;
  const below = closing.top - last.bottom;
  expect(above).toBeGreaterThan(4);
  expect(Math.abs(above - below)).toBeLessThanOrEqual(1);
}

function measure(part: Locator) {
  return part.evaluate((node) => {
    const area = node.getBoundingClientRect();
    const style = getComputedStyle(node);
    const side = (name: string) =>
      parseFloat(style.getPropertyValue(`padding-${name}`)) +
      parseFloat(style.getPropertyValue(`border-${name}-width`));

    return {
      left: area.left + side("left"),
      right: area.right - side("right"),
      top: area.top + side("top"),
      bottom: area.bottom - side("bottom"),
    };
  });
}
