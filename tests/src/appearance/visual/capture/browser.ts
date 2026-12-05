import type { LaunchOptions } from "@playwright/test";

export const chromiumOptions: LaunchOptions = {
  args: ["--disable-lcd-text"],
  executablePath: Bun.env.ATLAS_CHROMIUM || undefined,
};
