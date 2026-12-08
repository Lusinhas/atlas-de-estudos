import { expect, type Page } from "@playwright/test";
import { editor } from "~/platform/fixtures";

interface Site {
  origin: string;
  password: string;
}

export async function enterTeam(page: Page, site: Site) {
  const session = await page.request.post(`${site.origin}/api/admin/login`, {
    headers: { Origin: site.origin },
    data: { username: editor, password: site.password },
  });

  expect(session.ok()).toBe(true);
}

export async function holdLogin(page: Page) {
  const path = "/api/admin/login";
  let count = 0;
  let open = () => {};
  const held = new Promise<void>((resolve) => {
    open = resolve;
  });

  page.on("request", (request) => {
    count += Number(new URL(request.url()).pathname === path);
  });
  await page.route(
    `**${path}`,
    async (route) => {
      await held;
      await route.continue();
    },
    { times: 1 },
  );

  return {
    count: () => count,
    release() {
      const response = page.waitForResponse(
        (res) => new URL(res.url()).pathname === path,
      );
      open();

      return response;
    },
  };
}
