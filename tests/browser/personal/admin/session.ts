import type { Page } from "@playwright/test";

export async function editorialSession(page: Page) {
  await page.route("**/api/admin/me", async (route) => {
    const url = new URL(route.request().url());
    await page
      .context()
      .addCookies([
        { name: "atlas_admin_csrf", value: "csrf-editor", url: url.origin },
      ]);
    await route.fulfill({
      json: {
        admin: { id: "editor", username: "editor-local" },
        expiresAt: "2099-01-01T00:00:00Z",
      },
    });
  });
}
