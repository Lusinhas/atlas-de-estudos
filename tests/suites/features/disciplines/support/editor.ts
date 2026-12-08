import { expect, type Locator, type Page } from "@playwright/test";
import { editor } from "~/platform/fixtures";

interface Site {
  origin: string;
  password: string;
}

export const pixel = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64",
);

export async function enter(page: Page, site: Site) {
  const session = await page.request.post(`${site.origin}/api/admin/login`, {
    headers: { Origin: site.origin },
    data: { username: editor, password: site.password },
  });

  expect(session.ok()).toBe(true);
}

export async function open(page: Page, site: Site, path: string) {
  await page.goto(`${site.origin}${path}`, { waitUntil: "networkidle" });
}

export async function create(page: Page, site: Site, resource: string, data: object) {
  const session = await page.request.get(`${site.origin}/api/admin/me`);
  const { csrfToken } = await session.json();
  const response = await page.request.post(`${site.origin}/api/admin/${resource}`, {
    headers: { Origin: site.origin, "X-CSRF-Token": csrfToken },
    data,
  });

  expect(response.status()).toBe(201);

  return String((await response.json()).id);
}

export function radio(page: Page, name: string) {
  return page.getByRole("radio", { name, exact: true });
}

export function tile(page: Page, name: string) {
  return page.locator(".icon-option").filter({ has: radio(page, name) });
}

export function removal(page: Page) {
  return page.locator('button[aria-haspopup="dialog"]', {
    hasText: "Excluir registro",
  });
}

export async function recordId(page: Page, collection: string) {
  const draft = `/admin/${collection}/novo`;
  await page.waitForURL(
    ({ pathname }) =>
      pathname.startsWith(`/admin/${collection}/`) && pathname !== draft,
  );

  return decodeURIComponent(new URL(page.url()).pathname.split("/").at(-1) ?? "");
}

export async function expectStill(scope: Locator, model: string) {
  const emblem = scope.locator(`.emblem[data-emblem="${model}"]`);

  await expect(emblem).toBeVisible();
  await emblem.scrollIntoViewIfNeeded();
  await expect(emblem.locator("canvas")).toHaveAttribute("data-ready", "");
}
