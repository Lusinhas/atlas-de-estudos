import { expect, test } from "@playwright/test";
import { surface } from "~/appearance/parity/checks/surface";
import { compareAutoLayout } from ".";

test("sinaliza um risco ausente mesmo com as mesmas caixas e texto", async ({
  context,
  page,
}, info) => {
  const other = await context.newPage();
  const article = "<main><h2>Notas</h2><button>Concluir</button></main>";
  const css =
    "main{width:320px;position:relative}h2,button{margin:0;width:240px;height:40px}button{margin-top:24px}";
  const line =
    "main::after{content:'';position:absolute;top:52px;left:0;width:240px;border-top:1px solid #25395c}";
  await Promise.all([
    surface(page, "referencia", article, css + line),
    surface(other, "candidata", article, css),
  ]);
  const prefix = info.outputPath("layout");
  const missing = await compareAutoLayout(page, other, prefix);
  expect(missing.layout.pairedGaps).toBe(1);
  expect(missing.pixels?.ratio).toBeLessThan(0.01);
  expect(missing.issues).toEqual([expect.stringContaining("faixa divisória")]);

  await other.addStyleTag({ content: `${line}button{margin-top:28px}` });
  const moved = await compareAutoLayout(page, other, prefix);
  expect(moved.issues).toContainEqual(expect.stringContaining("24.00 → 28.00 px"));
});
