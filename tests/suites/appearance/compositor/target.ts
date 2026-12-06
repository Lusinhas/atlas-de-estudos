import type { BrowserContext, Page } from "@playwright/test";
import { installController } from "./controller";

const controlled = new WeakSet<Page>();

export const controlledTemporal =
  Bun.env.ATLAS_TEMPORAL_CONTROLLED === undefined
    ? process.platform === "linux" && !Bun.env.ATLAS_CHROMIUM
    : Bun.env.ATLAS_TEMPORAL_CONTROLLED === "1";

export async function newControlledPage(context: BrowserContext) {
  const browser = context.browser();
  if (!browser) {
    throw new Error("O Chromium desta sessão não permite controlar o compositor.");
  }

  await context.addInitScript(installController);
  const initial = await context.newPage();
  const tools = await context.newCDPSession(initial);
  const control = await browser.newBrowserCDPSession();
  try {
    const { targetInfo } = await tools.send("Target.getTargetInfo");
    const [page] = await Promise.all([
      context.waitForEvent("page"),
      control.send("Target.createTarget", {
        url: "about:blank",
        browserContextId: targetInfo.browserContextId,
        enableBeginFrameControl: true,
      }),
    ]);
    controlled.add(page);
    await page.evaluate(installController);
    return page;
  } finally {
    await control.detach();
    await tools.detach();
    await initial.close();
  }
}

export function controlsFrames(page: Page) {
  return controlled.has(page);
}
