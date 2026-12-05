import { type BrowserContext, expect } from "@playwright/test";

type Device = { id: string; name: string; platform: string };
type Wire = {
  collection: string;
  recordId: string;
  version: number;
  ciphertext: string;
};

export function testVault() {
  let vaultId = "";
  const devices: Device[] = [];
  const records: Wire[] = [];

  return async function handle(context: BrowserContext) {
    await context.route(
      (url) =>
        url.pathname.startsWith("/api/vaults") || url.pathname.startsWith("/api/sync"),
      async (route) => {
        const request = route.request();
        const url = new URL(request.url());
        const body = request.postDataJSON() as {
          vaultId?: string;
          device?: Device;
          records?: Wire[];
        } | null;
        if (url.pathname === "/api/vaults" && body?.device && body.vaultId) {
          vaultId = body.vaultId;
          devices.push(body.device);
          await route.fulfill({
            status: 201,
            json: { vaultId, created: true, deletedAt: null },
          });
          return;
        }

        expect(url.searchParams.get("vaultId")).toBe(vaultId);
        expect(request.headers().authorization).toMatch(/^Bearer [\w-]{43}$/);

        switch (url.pathname) {
          case "/api/vaults/me":
            await route.fulfill({
              json: { vaultId, devices, lastSyncAt: null, deletedAt: null },
            });
            break;
          case "/api/vaults/devices":
            expect(body?.vaultId).toBe(vaultId);
            if (body?.device) {
              devices.push(body.device);
            }
            await route.fulfill({ json: { device: body?.device } });
            break;
          case "/api/sync/push": {
            expect(request.postData()).not.toContain("Anotação cifrada");
            expect(body?.records?.[0]?.ciphertext).toMatch(/^[\w-]+$/);
            records.push(...(body?.records ?? []));
            const applied = records.map(({ collection, recordId, version }) => ({
              collection,
              recordId,
              version,
            }));
            await route.fulfill({
              json: { vaultId, applied, unchanged: [], conflicts: [] },
            });
            break;
          }
          case "/api/sync/pull":
            expect(request.method()).toBe("GET");
            await route.fulfill({
              json: { vaultId, nextCursor: null, hasMore: false, records },
            });
            break;
          default:
            await route.abort();
        }
      },
    );
  };
}
