import { createHash } from "node:crypto";
import type { Locator } from "@playwright/test";
import { PNG } from "pngjs";
import { rasterIssue, saveRaster } from "~/appearance/raster";

const afterScroll: Record<string, string> = {
  todas: "e21cd6ce702a0a23423d828e117c9b2b65a05f08ecc60b27472b3a00bb51ca1e",
  afa: "df8d3e14a7052029f015a703a53b22493573138ca8429e4de6f283513ae3ad99",
  enem: "1d4f05d5a8d4190e2d7df812aa1b77962d0ce59a1fbac49c0ac548e795f78cd1",
};

type Evidence = { issues: string[]; repaint?: { issue: string; reason: string } };

export async function approvedBoard(
  group: Locator,
  destination: string,
  prefix: string,
): Promise<Evidence> {
  const page = group.page();
  const width = page.viewportSize()?.width;
  const device = width === 390 ? "celular" : width === 1440 ? "computador" : null;
  const filters = new URL(destination, page.url()).searchParams;
  const selected = filters.getAll("instituicoes").join(",") || "todas";
  if (!device || !/^[a-z0-9-]{1,96}$/.test(selected)) {
    return {
      issues: ["O painel não tem captura aprovada para esta largura ou seleção."],
    };
  }

  const url = new URL(
    `../../snapshots/${device}/arquivo-${selected}.png`,
    import.meta.url,
  );
  const file = Bun.file(url);
  if (!(await file.exists())) {
    return {
      issues: [`Falta a captura aprovada do filtro de instituições para ${selected}.`],
    };
  }

  await page.evaluate(() => document.fonts.ready);
  await group.scrollIntoViewIfNeeded();
  await page.mouse.move(0, 0);
  const [expected, actual] = await Promise.all([
    file.arrayBuffer(),
    group.screenshot({ animations: "disabled", caret: "hide", scale: "css" }),
  ]);
  const original = PNG.sync.read(Buffer.from(expected));
  const image = PNG.sync.read(actual);
  const raster = await saveRaster(original, image, `${prefix}-desenho-aprovado.png`);
  const issue = rasterIssue(raster, "painel de instituições aprovado");
  if (!issue) {
    return { issues: [] };
  }

  if (
    device === "computador" &&
    image.width === original.width &&
    image.height === original.height
  ) {
    const digest = createHash("sha256").update(image.data).digest("hex");
    if (digest === afterScroll[selected]) {
      return {
        issues: [],
        repaint: {
          issue,
          reason:
            "Todos os pixels coincidem com a repintura da revisão publicada após rolar a página.",
        },
      };
    }
  }

  return { issues: [issue] };
}
